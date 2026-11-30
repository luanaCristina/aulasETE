/**
 * Backend da Avaliação do PI (Google Apps Script + Planilha Google).
 * Passo a passo de instalação: avaliacao-pi/README.md → "Ativar o modo compartilhado".
 *
 * Propriedades do script (Configurações do projeto → Propriedades do script):
 *   CHAVE_PROFESSOR → senha que os professores digitam para avaliar
 *   CHAVE_ADMIN     → senha da coordenação: publicar semestres e enviar e-mails
 *
 * Abas criadas automaticamente na planilha: Semestres, Avaliacoes, Envios.
 * Sem chave, qualquer pessoa vê só o que é público (semestres publicados/arquivados
 * e as notas, SEM as sugestões dos professores).
 */

var MAX_VISIVEIS = 3;

function doGet() {
  return json_({ ok: true, mensagem: 'API da Avaliação do PI funcionando. Use POST.' });
}

function doPost(e) {
  try {
    var req = JSON.parse(e.postData.contents);
    var nivel = nivelDeAcesso_(req.chave);
    switch (req.acao) {
      case 'carregar': return json_({ ok: true, dados: carregar_(nivel) });
      case 'avaliar': exigir_(nivel, 1); return json_({ ok: true, avaliacao: avaliar_(req.avaliacao) });
      case 'salvarSemestre': exigir_(nivel, 2); salvarSemestre_(req.semestre, req.idOriginal); return json_({ ok: true });
      case 'publicar': exigir_(nivel, 2); return json_({ ok: true, arquivadosAgora: publicar_(req.id) });
      case 'excluirSemestre': exigir_(nivel, 2); excluirSemestre_(req.id); return json_({ ok: true });
      case 'enviar': exigir_(nivel, 2); enviar_(req.envio); return json_({ ok: true });
      default: return json_({ ok: false, erro: 'Ação desconhecida: ' + req.acao });
    }
  } catch (err) {
    return json_({ ok: false, erro: String(err.message || err) });
  }
}

// 0 = público, 1 = professor, 2 = administração
function nivelDeAcesso_(chave) {
  var p = PropertiesService.getScriptProperties();
  if (chave && chave === p.getProperty('CHAVE_ADMIN')) return 2;
  if (chave && chave === p.getProperty('CHAVE_PROFESSOR')) return 1;
  return 0;
}
function exigir_(nivel, minimo) {
  if (nivel < minimo) throw new Error(minimo === 2 ? 'Chave de administração inválida.' : 'Chave de professor(a) inválida.');
}

// ---------------- Planilha ----------------
var CABECALHOS = {
  Semestres: ['id', 'status', 'json', 'atualizadoEm'],
  Avaliacoes: ['chave', 'semestreId', 'grupoId', 'professor', 'nota', 'json', 'atualizadoEm', 'emailProfessor'],
  Envios: ['semestreId', 'grupoId', 'para', 'assunto', 'corpo', 'enviadoEm'],
};
function aba_(nome) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(nome);
  if (!sh) {
    sh = ss.insertSheet(nome);
    sh.appendRow(CABECALHOS[nome]);
    sh.setFrozenRows(1);
  }
  return sh;
}
function linhas_(nome) {
  var v = aba_(nome).getDataRange().getValues();
  return v.slice(1);
}
function comTrava_(fn) {
  var trava = LockService.getScriptLock();
  trava.waitLock(20000);
  try { return fn(); } finally { trava.releaseLock(); }
}

function lerSemestres_() {
  return linhas_('Semestres').filter(function (l) { return l[0]; }).map(function (l) { return soPrimeiroNome_(JSON.parse(l[2])); });
}
// Privacidade: só o primeiro nome dos discentes (página pública, alunos menores de idade)
function soPrimeiroNome_(sem) {
  (sem.grupos || []).forEach(function (g) {
    g.discentes = (g.discentes || []).map(function (n) { return String(n).trim().split(/\s+/)[0]; }).filter(String);
  });
  return sem;
}
function gravarSemestres_(lista) {
  var sh = aba_('Semestres');
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 4).clearContent();
  var agora = new Date().toISOString();
  var valores = lista.map(function (s) { return [s.id, s.status, JSON.stringify(s), agora]; });
  if (valores.length) sh.getRange(2, 1, valores.length, 4).setValues(valores);
}

// ---------------- Ações ----------------
function carregar_(nivel) {
  var semestres = lerSemestres_();
  if (semestres.length === 0) semestres = [];
  if (nivel < 2) semestres = semestres.filter(function (s) { return s.status !== 'rascunho'; });
  var avaliacoes = linhas_('Avaliacoes').filter(function (l) { return l[0]; }).map(function (l) {
    var a = JSON.parse(l[5]);
    if (nivel < 1) { delete a.sugestoes; delete a.emailProfessor; } // sugestões e e-mails só para professores
    return a;
  });
  var envios = nivel >= 2 ? linhas_('Envios').map(function (l) {
    return { semestreId: l[0], grupoId: l[1], para: l[2], assunto: l[3], enviadoEm: l[5], modo: 'email' };
  }) : [];
  return { semestres: semestres, avaliacoes: avaliacoes, envios: envios };
}

function avaliar_(av) {
  return comTrava_(function () {
    var sem = lerSemestres_().filter(function (s) { return s.id === av.semestreId; })[0];
    if (!sem || sem.status !== 'publicado') throw new Error('Este semestre não está aberto para avaliação.');
    var grupo = sem.grupos.filter(function (g) { return g.id === av.grupoId; })[0];
    if (!grupo) throw new Error('Grupo não encontrado.');
    var professor = String(av.professor || '').trim().replace(/\s+/g, ' ');
    if (!professor) throw new Error('Informe o nome do professor(a).');
    var email = String(av.emailProfessor || '').trim().toLowerCase();
    if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(email)) throw new Error('Informe um e-mail válido do professor(a).');
    sem.criterios.forEach(function (c) {
      if (c.modulos.indexOf(grupo.modulo) >= 0 && [1, 2, 3, 4].indexOf(av.criterios && av.criterios[c.id]) < 0) {
        throw new Error('Escolha uma opção de 1 a 4 no item ' + c.id + ').');
      }
    });
    if (typeof av.nota !== 'number' || av.nota < 0 || av.nota > 10) throw new Error('A nota deve ser de 0 a 10.');

    var limpo = {
      semestreId: av.semestreId, grupoId: av.grupoId, professor: professor, emailProfessor: email,
      criterios: av.criterios, nota: av.nota, sugestoes: String(av.sugestoes || ''),
      atualizadoEm: new Date().toISOString(),
    };
    // Uma avaliação por professor (identificado pelo e-mail) em cada grupo
    var chave = [av.semestreId, av.grupoId, email].join('|');
    var sh = aba_('Avaliacoes');
    var valores = sh.getDataRange().getValues();
    var linha = [chave, limpo.semestreId, limpo.grupoId, professor, limpo.nota, JSON.stringify(limpo), limpo.atualizadoEm, email];
    for (var i = 1; i < valores.length; i++) {
      if (valores[i][0] === chave) { sh.getRange(i + 1, 1, 1, linha.length).setValues([linha]); return limpo; }
    }
    sh.appendRow(linha);
    return limpo;
  });
}

function salvarSemestre_(sem, idOriginal) {
  comTrava_(function () {
    var lista = lerSemestres_();
    var antigo = lista.filter(function (s) { return s.id === idOriginal; })[0];
    if (sem.id !== idOriginal && lista.some(function (s) { return s.id === sem.id; })) throw new Error('Já existe o semestre ' + sem.id + '.');
    sem.status = antigo ? antigo.status : 'rascunho';
    lista = lista.filter(function (s) { return s.id !== idOriginal; });
    lista.push(soPrimeiroNome_(sem));
    gravarSemestres_(lista);
    if (idOriginal && idOriginal !== sem.id) renomearAvaliacoes_(idOriginal, sem.id);
  });
}
function renomearAvaliacoes_(de, para) {
  var sh = aba_('Avaliacoes');
  var v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) {
    if (v[i][1] === de) {
      var a = JSON.parse(v[i][5]);
      a.semestreId = para;
      sh.getRange(i + 1, 1, 1, 6).setValues([[String(v[i][0]).replace(de + '|', para + '|'), para, v[i][2], v[i][3], v[i][4], JSON.stringify(a)]]);
    }
  }
}

function ordem_(s) { return s.ano * 10 + s.periodo; }

// Mesma regra do navegador (js/regras.js → publicar): no máximo 3 visíveis
function publicarNaLista_(lista, id, agora) {
  if (!lista.some(function (s) { return s.id === id; })) throw new Error('Semestre não encontrado.');
  lista.forEach(function (s) { if (s.id === id) { s.status = 'publicado'; s.publicadoEm = agora; } });
  var pub = lista.filter(function (s) { return s.status === 'publicado'; }).sort(function (a, b) { return ordem_(b) - ordem_(a); });
  var sobra = pub.slice(MAX_VISIVEIS).map(function (s) { return s.id; });
  lista.forEach(function (s) { if (sobra.indexOf(s.id) >= 0) { s.status = 'arquivado'; s.arquivadoEm = agora; } });
  return sobra;
}
function publicar_(id) {
  return comTrava_(function () {
    var lista = lerSemestres_();
    var sobra = publicarNaLista_(lista, id, new Date().toISOString());
    gravarSemestres_(lista);
    return sobra;
  });
}

function excluirSemestre_(id) {
  comTrava_(function () {
    var lista = lerSemestres_();
    var s = lista.filter(function (x) { return x.id === id; })[0];
    if (!s || s.status !== 'rascunho') throw new Error('Só é possível excluir rascunhos.');
    gravarSemestres_(lista.filter(function (x) { return x.id !== id; }));
  });
}

function enviar_(envio) {
  var para = String(envio.para || '').trim();
  if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(para)) throw new Error('E-mail do líder inválido.');
  if (!envio.assunto || !envio.corpo) throw new Error('Assunto e mensagem são obrigatórios.');
  MailApp.sendEmail({ to: para, subject: String(envio.assunto).slice(0, 250), body: String(envio.corpo), name: 'ETE Pernambuco — Avaliação do PI' });
  aba_('Envios').appendRow([envio.semestreId, envio.grupoId, para, envio.assunto, envio.corpo, new Date().toISOString()]);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Rode UMA vez pelo editor (▶ Executar) para criar as abas e gravar o semestre inicial. */
function configurarPlanilha() {
  ['Semestres', 'Avaliacoes', 'Envios'].forEach(aba_);
  if (lerSemestres_().length === 0) gravarSemestres_([SEMESTRE_INICIAL]);
}
