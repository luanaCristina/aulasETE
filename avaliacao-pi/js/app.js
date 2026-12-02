// ============================================================
// Tela da Avaliação do PI: abas Avaliar, Relatório, Dashboard,
// Enviar ao líder, Gerenciar semestres e Arquivados.
// ============================================================
import { armazenamento, configurado } from './armazenamento.js'
import {
    ESCALA, MAX_VISIVEIS, rotuloEscala, criteriosDoModulo, gruposDoModulo, moduloDoSemestre, validarAvaliacao,
    ranking, resumoGrupo, visiveis, arquivados, rascunhos, publicar, validarSemestre, idGrupo, idSemestre,
    mensagemLider, urlMailto, normalizarNome, ordemSemestre, primeiroNome, mesmoProfessor, normalizarEmail,
    professoresDoSemestre, mediaSelecionados, novoSemestreDeModulos, notasAv3,
} from './regras.js'

const $ = (s, el = document) => el.querySelector(s)
const $$ = (s, el = document) => [...el.querySelectorAll(s)]
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const fmt = (n, casas = 1) => (n === null || n === undefined ? '—' : n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: 2 }))
const dataBr = (iso) => (iso ? new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '')
const CHAVE_PROF = 'avaliacaoPI:professor'
const CHAVE_EMAIL = 'avaliacaoPI:emailProfessor'

const estado = {
    dados: { sessao: { papel: 'visitante' }, semestres: [], avaliacoes: [], envios: [] },
    semId: null,
    aba: 'avaliar',
    modAvaliar: null,
    filtroRelatorio: 'todos',
    filtroDashboard: 'todos',
    filtroArquivado: 'todos',
    profsSel: null, // null = todos os professores
    coordNotas: null, profsNotas: null, filtroNotas: 'todos',
    arquivadoId: '',
    editando: null, // { sem, idOriginal }
}

// ---------------- Avisos ----------------
let timerAviso
function avisar(msg, erro = false) {
    const el = $('#aviso')
    el.textContent = msg
    el.className = 'aviso-flutuante' + (erro ? ' erro' : '')
    el.hidden = false
    clearTimeout(timerAviso)
    timerAviso = setTimeout(() => { el.hidden = true }, erro ? 7000 : 4000)
}

// ---------------- Dados ----------------
async function recarregar() {
    try {
        estado.dados = await armazenamento.carregar()
    } catch (e) {
        avisar('Não foi possível carregar os dados: ' + e.message, true)
    }
    const vis = visiveis(estado.dados.semestres)
    if (!vis.some((s) => s.id === estado.semId)) estado.semId = vis[0]?.id ?? null
    desenhar()
}
const sessao = () => estado.dados.sessao ?? { papel: 'visitante' }
const ehAdmin = () => sessao().papel === 'admin'
const podeAvaliar = (sem) => ehAdmin() || (sessao().papel === 'professor' && sessao().semestreId === sem.id)
const semAtual = () => estado.dados.semestres.find((s) => s.id === estado.semId) ?? null
const semPorId = (id) => estado.dados.semestres.find((s) => s.id === id) ?? null

// ---------------- Topo e abas ----------------
function desenharTopo() {
    const vis = visiveis(estado.dados.semestres)
    $('#selSemestre').innerHTML = vis.length
        ? vis.map((s) => `<option value="${esc(s.id)}" ${s.id === estado.semId ? 'selected' : ''}>${esc(s.titulo)} (${esc(s.id)})</option>`).join('')
        : '<option value="">Nenhum semestre publicado</option>'
    const sem = semAtual()
    $('#tituloSemestre').textContent = sem ? `${sem.titulo} · ${sem.modulos.map((m) => m.turma).join(' e ')}` : 'Nenhum semestre publicado. Crie um em "Gerenciar semestres".'
    const selo = $('#seloModo')
    const ses = sessao()
    selo.className = 'selo ' + (configurado ? 'compartilhado' : 'local')
    selo.textContent = !configurado ? '● Servidor não configurado'
        : ses.papel === 'admin' ? '● Coordenação'
        : ses.papel === 'professor' ? `● Professor(a) · ${ses.semestreId}` : '● Visitante'
    $('#botaoSair').hidden = ses.papel === 'visitante'
    $('.abas [data-aba=notas]').hidden = ses.papel !== 'admin' // só a coordenação vê
    $$('.abas button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.aba === estado.aba)))
    $$('.aba').forEach((s) => { s.hidden = s.id !== 'aba-' + estado.aba })
}

function desenhar() {
    desenharTopo()
    const sem = semAtual()
    const semSemestre = '<div class="alerta">Nenhum semestre publicado. Vá em <strong>⚙️ Gerenciar semestres</strong> para criar e publicar.</div>'
    const fn = {
        avaliar: () => (sem ? telaAvaliar(sem) : semSemestre),
        relatorio: () => (sem ? telaRelatorio(sem, estado.filtroRelatorio, 'filtroRelatorio') : semSemestre),
        dashboard: () => (sem ? telaDashboard(sem, estado.filtroDashboard, 'filtroDashboard') : semSemestre),
        enviar: () => (sem ? telaEnviar(sem) : semSemestre),
        gerenciar: telaGerenciar,
        arquivados: telaArquivados,
        notas: () => (sem ? telaNotas(sem) : semSemestre),
    }[estado.aba]
    const alvo = $('#aba-' + estado.aba)
    if (!configurado) {
        alvo.innerHTML = '<div class="alerta erro"><strong>Servidor da avaliação não configurado.</strong> A coordenação precisa publicar o servidor e colocar o endereço em <code>avaliacao-pi/js/config.js</code> (veja <code>avaliacao-pi/servidor/README.md</code>).</div>'
        return
    }
    // Avaliar exige o código de acesso do semestre; Enviar e Gerenciar exigem a senha da coordenação
    const bloqueio = estado.aba === 'avaliar' && sem && !podeAvaliar(sem) ? telaCodigo(sem)
        : ['enviar', 'gerenciar', 'notas'].includes(estado.aba) && !ehAdmin() ? telaSenha() : ''
    alvo.innerHTML = bloqueio || fn()
    if (bloqueio) ligarAcesso(alvo)
    else ligar[estado.aba]?.(alvo)
}

// ================= ACESSO =================
function telaCodigo(sem) {
    const outro = sessao().papel === 'professor' ? `<p class="pequeno">Seu código atual é do semestre <strong>${esc(sessao().semestreId)}</strong>. Para avaliar <strong>${esc(sem.titulo)}</strong>, use o código deste semestre.</p>` : ''
    return `<form class="cartao destaque acesso" id="formCodigo" novalidate>
      <h3>🔑 Acesso dos professores</h3>
      <p>Para avaliar <strong>${esc(sem.titulo)}</strong>, digite o <strong>código de acesso</strong> que a coordenação enviou para você.</p>${outro}
      <div class="linha">
        <label class="campo">Código de acesso<input name="codigo" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="PI-${esc(sem.id)}-XXXX-XXXX" required></label>
        <button class="btn" type="submit" style="flex:0 0 auto">Entrar</button>
      </div>
      <p class="erros alerta erro" hidden></p>
      <p class="pequeno muted">Coordenação? Entre em <a href="#gerenciar" data-ir="gerenciar">⚙️ Gerenciar semestres</a> com a sua senha.</p>
    </form>`
}
function telaSenha() {
    return `<form class="cartao destaque acesso" id="formSenha" novalidate>
      <h3>🔒 Área da coordenação</h3>
      <p>Criar, editar e publicar avaliações, gerar os códigos de acesso e enviar resultados aos líderes exige a senha da coordenação.</p>
      <div class="linha">
        <label class="campo">Senha da coordenação<input name="senha" type="password" autocomplete="current-password" required></label>
        <button class="btn" type="submit" style="flex:0 0 auto">Entrar</button>
      </div>
      <p class="erros alerta erro" hidden></p>
    </form>`
}
function ligarAcesso(alvo) {
    $$('[data-ir]', alvo).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); irPara(a.dataset.ir) }))
    const enviar = async (form, fn, ok) => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault()
            const botao = $('button[type=submit]', form)
            botao.disabled = true
            try { const r = await fn(); await recarregar(); avisar(ok(r)) } catch (err) { mostrarErros(form, [err.message]); botao.disabled = false }
        })
    }
    const fc = $('#formCodigo', alvo)
    if (fc) enviar(fc, () => armazenamento.entrarProfessor(fc.codigo.value), (r) => { estado.semId = r.semestreId; return `Acesso liberado para avaliar o semestre ${r.semestreId}.` })
    const fs = $('#formSenha', alvo)
    if (fs) enviar(fs, () => armazenamento.entrarCoordenacao(fs.senha.value), () => 'Entrou como coordenação.')
}
function irPara(aba) {
    estado.aba = aba
    history.replaceState(null, '', '#' + aba)
    desenhar()
}

// ================= ABA: AVALIAR =================
function itensDoFormulario(sem, modulo) {
    const crit = criteriosDoModulo(sem, modulo).map((c) => ({ tipo: 'escala', ...c }))
    const letraSug = crit.some((c) => c.id === 'f') ? 'obs' : 'f'
    return [...crit, { tipo: 'texto', id: letraSug, texto: 'Sugestões e anotações do professor(a)', grupo: '' }]
        .sort((a, b) => a.id.localeCompare(b.id))
}

// Agrupa os itens pelo campo 'grupo', inserindo separadores
function agruparItens(itens) {
    const grupos = []
    let grupoAtual = null
    for (const c of itens) {
        const nome = c.grupo ?? ''
        if (nome !== grupoAtual) { grupoAtual = nome; grupos.push({ titulo: nome, itens: [] }) }
        grupos.at(-1).itens.push(c)
    }
    return grupos
}

// Monta o corpo do e-mail de confirmação para o professor
function corpoEmailProfessor(sem, g, av) {
    const crit = criteriosDoModulo(sem, g.modulo)
    const linhas = crit.map((c) => `  ${c.id}) ${c.texto}: ${['—','Insuficiente','Regular','Bom','Excelente'][av.criterios?.[c.id] ?? 0] ?? av.criterios?.[c.id]}`).join('\n')
    return `Olá, ${av.professor}!

Sua avaliação do grupo ${g.titulo} foi registrada com sucesso.

Semestre: ${sem.titulo}
Turma: ${g.turma}
Nota: ${av.nota}

Critérios:
${linhas}

Sugestões: ${av.sugestoes?.trim() || '(nenhuma)'}

Avaliado em: ${new Date().toLocaleString('pt-BR')}

— Sistema de Avaliação do PI — ETE Pernambuco`
}

function telaAvaliar(sem) {
    const mods = sem.modulos
    if (!mods.some((m) => m.numero === estado.modAvaliar)) estado.modAvaliar = mods[0]?.numero
    const mod = moduloDoSemestre(sem, estado.modAvaliar)
    const professor = localStorage.getItem(CHAVE_PROF) ?? ''
    const email = localStorage.getItem(CHAVE_EMAIL) ?? ''
    const grupos = gruposDoModulo(sem, mod.numero)
    const eu = { professor, emailProfessor: email }
    const minhas = professor || email ? estado.dados.avaliacoes.filter((a) => a.semestreId === sem.id && mesmoProfessor(a, eu)) : []
    const feitos = grupos.filter((g) => minhas.some((a) => a.grupoId === g.id)).length
    const aberto = sem.status === 'publicado'
    return `
    <div class="cartao destaque">
      <div class="linha">
        <label class="campo">Nome do professor(a) avaliador(a)
          <input id="professor" list="listaProfessores" value="${esc(professor)}" placeholder="Digite seu nome" required autocomplete="name">
          <datalist id="listaProfessores">${sem.professores.map((p) => `<option value="${esc(p)}">`).join('')}</datalist>
        </label>
        <label class="campo">E-mail do professor(a)
          <input id="emailProfessor" type="email" value="${esc(email)}" placeholder="nome@escola.pe.gov.br" required autocomplete="email">
        </label>
        <div class="pequeno muted">O nome e o e-mail ficam salvos neste navegador. O e-mail identifica o avaliador e não aparece para os alunos. Cada professor(a) tem <strong>uma</strong> avaliação por grupo: enviar de novo substitui a anterior.</div>
      </div>
    </div>
    <div class="chips" role="group" aria-label="Módulo">
      ${mods.map((m) => `<button class="chip" data-mod="${m.numero}" aria-pressed="${m.numero === mod.numero}">Módulo ${m.numero} · ${esc(m.turma)}</button>`).join('')}
    </div>
    <div class="cartao">
      <h3>Módulo ${mod.numero} — ${esc(mod.turma)}</h3>
      <p><strong>Contexto:</strong> ${esc(mod.contexto)}</p>
      ${mod.limitacoes ? `<p class="mb0"><strong>Limitações:</strong></p><ul>${mod.limitacoes.split('\n').filter(Boolean).map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}
      <p class="pequeno muted">Escala: ${ESCALA.map((e) => `${e.valor} - ${e.rotulo}`).join(' · ')}. Nota final de 0 a 10. ${professor ? `Você avaliou ${feitos} de ${grupos.length} grupos.` : ''}</p>
    </div>
    ${aberto ? '' : '<div class="alerta">Este semestre não está aberto para avaliação.</div>'}
    ${grupos.map((g) => formGrupo(sem, g, minhas.find((a) => a.grupoId === g.id), aberto)).join('') || '<p class="muted">Nenhum grupo neste módulo.</p>'}`
}

function formGrupo(sem, g, minha, aberto) {
    const itens = itensDoFormulario(sem, g.modulo)
    const grupos = agruparItens(itens)

    // Separa as linhas por grupo, inserindo uma linha de cabeçalho quando o grupo muda
    const linhas = grupos.flatMap(({ titulo, itens: gItens }) => {
        const cabecalho = titulo ? `<tr class="grupo-separador"><td colspan="${4 + ESCALA.length}"><strong>${esc(titulo)}</strong></td></tr>` : ''
        const rows = gItens.map((c) => (c.tipo === 'escala'
            ? `<tr><td class="letra">${esc(c.id)})</td><td>${esc(c.texto)}</td>
                ${ESCALA.map((e) => `<td class="op"><label data-rotulo="${e.rotulo}"><input type="radio" name="${esc(c.id)}" value="${e.valor}" required ${minha?.criterios?.[c.id] === e.valor ? 'checked' : ''} ${aberto ? '' : 'disabled'}>${e.valor}</label></td>`).join('')}</tr>`
            : `<tr><td class="letra">${esc(c.id)})</td><td colspan="${3 + ESCALA.length}"><label class="campo">${esc(c.texto)}
                <textarea name="sugestoes" rows="3" placeholder="O que está bom, o que falta, próximos passos…" ${aberto ? '' : 'disabled'}>${esc(minha?.sugestoes ?? '')}</textarea></label></td></tr>`))
        return [cabecalho, ...rows]
    }).join('')

    return `
    <details class="grupo" data-grupo="${esc(g.id)}">
      <summary><span class="titulo">${esc(g.titulo)}</span>
        ${minha ? `<span class="ok">✔ avaliado · nota ${fmt(minha.nota)}</span>` : '<span class="pendente">● pendente</span>'}</summary>
      <div class="corpo">
        <dl class="ficha">
          <dt>Título do PI</dt><dd>${esc(g.titulo)}</dd>
          <dt>Turma</dt><dd>${esc(g.turma)}</dd>
          <dt>Discentes</dt><dd><ul>${g.discentes.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></dd>
          <dt>Resumo</dt><dd>${g.resumo ? esc(g.resumo) + '<br>' : ''}${g.resumoLink ? `<a href="${esc(g.resumoLink)}" target="_blank" rel="noopener">Abrir o resumo do grupo (Google Drive)</a>` : '<span class="muted">Resumo não enviado.</span>'}</dd>
        </dl>
        <form class="form-av" novalidate>
          <div class="tabela-rolagem"><table class="grade-av">
            <thead><tr><th></th><th>Item avaliado</th>${ESCALA.map((e) => `<th class="op">${e.valor} - ${e.rotulo}</th>`).join('')}</tr></thead>
            <tbody>${linhas}</tbody>
          </table></div>
          <div class="nota-envio">
            <label class="campo">Nota (0 a 10)
              <input type="number" name="nota" min="0" max="10" step="0.1" required value="${minha ? esc(minha.nota) : ''}" ${aberto ? '' : 'disabled'}>
            </label>
            <button class="btn" type="submit" ${aberto ? '' : 'disabled'}>${minha ? 'Atualizar avaliação' : 'Enviar avaliação'}</button>
            ${minha ? `<span class="pequeno muted">Enviada em ${esc(dataBr(minha.criadoEm ?? minha.atualizadoEm))}${minha.criadoEm && minha.atualizadoEm !== minha.criadoEm ? ` · atualizada em ${esc(dataBr(minha.atualizadoEm))}` : ''}</span>` : ''}
          </div>
          <label class="checks" style="margin-top:8px">
            <input type="checkbox" name="enviarEmail" checked> Enviar e-mail de confirmação para o meu e-mail após salvar
          </label>
          <p class="erros alerta erro" hidden></p>
        </form>
      </div>
    </details>`
}

// ================= ABA: RELATÓRIO =================
function filtroModulos(sem, valor, nome) {
    return `<div class="chips nao-imprimir" role="group" aria-label="Filtro de módulo">
      <button class="chip" data-filtro="${nome}" data-valor="todos" aria-pressed="${valor === 'todos'}">Todos os módulos</button>
      ${sem.modulos.map((m) => `<button class="chip" data-filtro="${nome}" data-valor="${m.numero}" aria-pressed="${String(m.numero) === String(valor)}">Módulo ${m.numero}</button>`).join('')}
      ${nome !== 'filtroRelatorio' ? `<button class="chip" data-filtro="${nome}" data-valor="geral" aria-pressed="${valor === 'geral'}">Geral (todos juntos)</button>` : ''}
    </div>`
}

function filtroProfessores(sem) {
    const profs = professoresDoSemestre(sem, estado.dados.avaliacoes)
    if (!profs.length) return ''
    const marcado = (k) => !estado.profsSel || estado.profsSel.includes(k)
    const qtd = profs.filter((p) => marcado(p.chave)).length
    return `<div class="cartao nao-imprimir filtro-profs"><div class="linha" style="align-items:center">
      <strong style="flex:0 0 auto">Professores:</strong>
      <span class="checks" style="flex:4">${profs.map((p) => `<label title="${esc(p.email)}"><input type="checkbox" data-prof="${esc(p.chave)}" ${marcado(p.chave) ? 'checked' : ''}> ${esc(p.professor ?? p.nome)}</label>`).join('')}</span>
      <span style="flex:0 0 auto" class="acoes"><button type="button" class="btn sec mini" data-profs="todos">Todos</button><button type="button" class="btn sec mini" data-profs="nenhum">Nenhum</button></span>
    </div><p class="pequeno muted" style="margin:6px 0 0">A coluna <strong>Média selec.</strong> mostra a média das notas só dos ${qtd} professor(es) marcado(s). A classificação continua pela média de todos.</p></div>`
}
const chavesSel = () => estado.profsSel

function telaRelatorio(sem, filtro, nome) {
    const mods = filtro === 'todos' ? sem.modulos : sem.modulos.filter((m) => String(m.numero) === String(filtro))
    return `${filtroModulos(sem, filtro, nome)}${filtroProfessores(sem)}
    <div class="acoes nao-imprimir" style="justify-content:flex-start;margin-top:0;margin-bottom:14px">
      <button class="btn sec mini" data-acao="imprimir">🖨 Imprimir / PDF</button>
      <button class="btn sec mini" data-acao="csv">⬇ Baixar CSV</button>
    </div>
    ${mods.map((m) => blocoRelatorio(sem, m)).join('')}
    <p class="pequeno muted">Ordem: maior nota média; empate → maior média dos critérios (1 a 4). Gerado em ${dataBr(new Date().toISOString())}.</p>`
}

function blocoRelatorio(sem, m) {
    const r = ranking(sem, estado.dados.avaliacoes, m.numero)
    const crit = criteriosDoModulo(sem, m.numero)
    const v = r[0]?.posicao ? r.filter((x) => x.posicao === 1) : []
    return `<div class="cartao">
      <h3>Módulo ${m.numero} — ${esc(m.turma)}</h3>
      ${v.length ? `<div class="vencedor cartao destaque"><span class="trofeu">🏆</span><div>
          <div class="pequeno muted">Maior nota do módulo</div>
          <div style="font-size:1.3rem;font-weight:800">${v.map((x) => esc(x.grupo.titulo)).join(' e ')}</div>
          <div>Nota ${fmt(v[0].notaMedia)} · média dos critérios ${fmt(v[0].mediaCriterios)}</div></div></div>`
        : '<div class="alerta">Ainda não há avaliações neste módulo.</div>'}
      <div class="tabela-rolagem"><table>
        <thead><tr><th>Pos.</th><th>Título do PI</th><th>Discentes</th>${crit.map((c) => `<th class="num" title="${esc(c.texto)}">${esc(c.id)})</th>`).join('')}<th class="num">Média 1–4</th><th class="num">Nota</th><th class="num" title="Média das notas dos professores selecionados">Média selec.</th><th>Avaliações</th></tr></thead>
        <tbody>${r.map((x) => `<tr>
          <td class="pos">${x.posicao ? x.posicao + 'º' : '—'}</td>
          <td><strong>${esc(x.grupo.titulo)}</strong></td>
          <td class="pequeno">${x.grupo.discentes.map(esc).join(', ')}</td>
          ${crit.map((c) => `<td class="num">${fmt(x.mediasCriterios[c.id])}</td>`).join('')}
          <td class="num">${fmt(x.mediaCriterios)}</td>
          <td class="num"><strong>${fmt(x.notaMedia)}</strong></td>
          <td class="num">${fmt(mediaSelecionados(x, chavesSel()))}</td>
          <td class="pequeno avaliadores">${x.professores.map((p) => `${esc(p.professor)}: <strong>${fmt(p.nota)}</strong>${p.atualizadoEm ? `<br><span class="muted">${esc(dataBr(p.atualizadoEm))}</span>` : ''}`).join('<br>') || '<span class="muted">nenhuma</span>'}</td>
        </tr>`).join('')}</tbody>
      </table></div>
    </div>`
}

function csvRelatorio(sem) {
    const esc2 = (v) => (/[",;\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v ?? ''))
    const ids = [...new Set(sem.criterios.map((c) => c.id))]
    const linhas = [['semestre', 'modulo', 'turma', 'posicao', 'titulo', 'discentes', ...ids.map((i) => 'media_' + i), 'media_1a4', 'nota_media', 'media_professores_selecionados', 'qtd_avaliacoes']]
    for (const m of sem.modulos) {
        for (const x of ranking(sem, estado.dados.avaliacoes, m.numero)) {
            linhas.push([sem.id, m.numero, m.turma, x.posicao ?? '', x.grupo.titulo, x.grupo.discentes.join(' / '),
                ...ids.map((i) => x.mediasCriterios[i] ?? ''), x.mediaCriterios ?? '', x.notaMedia ?? '', mediaSelecionados(x, chavesSel()) ?? '', x.avaliacoes])
        }
    }
    return linhas.map((l) => l.map(esc2).join(',')).join('\n')
}

// ================= ABA: DASHBOARD =================
function telaDashboard(sem, filtro, nome) {
    const blocos = filtro === 'geral'
        ? [{ titulo: 'Geral — todos os módulos', lista: ranking(sem, estado.dados.avaliacoes, null), criterios: sem.criterios }]
        : (filtro === 'todos' ? sem.modulos : sem.modulos.filter((m) => String(m.numero) === String(filtro)))
            .map((m) => ({ titulo: `Módulo ${m.numero} — ${m.turma}`, lista: ranking(sem, estado.dados.avaliacoes, m.numero), criterios: criteriosDoModulo(sem, m.numero) }))
    return `${filtroModulos(sem, filtro, nome)}${filtroProfessores(sem)}
      <div class="legenda">${ESCALA.map((e) => `<span><span class="nivel nivel-${e.valor}">${e.valor}</span> ${e.rotulo}</span>`).join('')}</div>
      ${blocos.map(blocoDashboard).join('')}`
}

function blocoDashboard({ titulo, lista, criterios }) {
    const com = lista.filter((x) => x.posicao)
    const medalhas = ['🥇', '🥈', '🥉']
    const podio = com.slice(0, 3)
    return `<div class="cartao">
      <h3>${esc(titulo)}</h3>
      ${com.length ? `<div class="podio">${podio.map((x, i) => `<div class="lugar p${i + 1}">
          <div class="medalha">${medalhas[i]}</div><div class="pequeno muted">${x.posicao}º lugar</div>
          <div style="font-weight:800;font-size:1.1rem">${esc(x.grupo.titulo)}</div>
          <div class="nota-grande">${fmt(x.notaMedia)}</div><div class="pequeno muted">média 1–4: ${fmt(x.mediaCriterios)}</div></div>`).join('')}</div>`
        : '<div class="alerta">Ainda não há avaliações para montar o pódio.</div>'}
      <h4>Nota de cada projeto (do melhor para o menor)</h4>
      ${lista.map((x) => `<div class="barra ${x.posicao === 1 ? 'primeiro' : ''}">
          <span class="pos">${x.posicao ? x.posicao + 'º' : '—'}</span>
          <span>${esc(x.grupo.titulo)} <span class="pequeno muted">· M${x.grupo.modulo}</span></span>
          <div class="trilho" role="img" aria-label="Nota ${fmt(x.notaMedia)} de 10"><span style="width:${((x.notaMedia ?? 0) / 10) * 100}%"></span></div>
          <strong class="num">${fmt(x.notaMedia)}</strong></div>`).join('')}
      <h4 style="margin-top:18px">Avaliação de 1 a 4 por critério</h4>
      <div class="tabela-rolagem"><table>
        <thead><tr><th>Pos.</th><th>Projeto</th>${criterios.map((c) => `<th class="num" title="${esc(c.texto)}">${esc(c.id)})</th>`).join('')}<th class="num">Média</th><th class="num">Nota</th><th class="num" title="Média das notas dos professores selecionados">Média selec.</th></tr></thead>
        <tbody>${lista.map((x) => `<tr><td class="pos">${x.posicao ? (medalhas[x.posicao - 1] ?? x.posicao + 'º') : '—'}</td><td>${esc(x.grupo.titulo)}</td>
          ${criterios.map((c) => {
              const v = x.mediasCriterios[c.id]
              return `<td class="num">${v === undefined ? '<span class="muted">n/a</span>' : `<span class="nivel nivel-${v === null ? 0 : Math.round(v)}" title="${v === null ? 'sem avaliação' : rotuloEscala(Math.round(v))}">${fmt(v)}</span>`}</td>`
          }).join('')}
          <td class="num">${fmt(x.mediaCriterios)}</td><td class="num"><strong>${fmt(x.notaMedia)}</strong></td><td class="num">${fmt(mediaSelecionados(x, chavesSel()))}</td></tr>`).join('')}</tbody>
      </table></div>
      <p class="pequeno muted">${criterios.map((c) => `${esc(c.id)}) ${esc(c.texto)}`).join(' · ')}</p>
    </div>`
}

// ================= ABA: ENVIAR AO LÍDER =================
function telaEnviar(sem) {
    const opcoes = sem.modulos.map((m) => `<optgroup label="Módulo ${m.numero} — ${esc(m.turma)}">${gruposDoModulo(sem, m.numero).map((g) => `<option value="${esc(g.id)}">${esc(g.titulo)}</option>`).join('')}</optgroup>`).join('')
    const envios = estado.dados.envios.filter((e) => e.semestreId === sem.id).sort((a, b) => b.enviadoEm.localeCompare(a.enviadoEm))
    return `
    <div class="alerta info">Escolha o grupo: marque os professores e a mensagem já vem preenchida com a nota, a classificação, as médias e a nota e as sugestões de cada professor escolhido. <strong>Tudo pode ser editado</strong> antes de enviar.
      <br>O botão Enviar abre o seu programa de e-mail com a mensagem pronta, e o envio fica registrado com data e hora.</div>
    <form class="cartao" id="formEnvio" novalidate>
      <div class="linha">
        <label class="campo">Grupo<select name="grupo" id="envioGrupo">${opcoes}</select></label>
        <label class="campo">Nome do líder da equipe<input name="liderNome" id="liderNome" placeholder="Ex.: Alice Vitória"></label>
        <label class="campo">E-mail do líder<input name="liderEmail" id="liderEmail" type="email" placeholder="lider@email.com" required></label>
      </div>
      <div id="envioProfs" style="margin-top:12px"></div>
      <label class="campo" style="margin-top:12px">Assunto<input name="assunto" id="envioAssunto" required></label>
      <label class="campo" style="margin-top:12px">Mensagem<textarea name="corpo" id="envioCorpo" rows="22" required style="font-family:ui-monospace,Menlo,monospace;font-size:.85rem"></textarea></label>
      <label class="checks" style="margin-top:8px"><input type="checkbox" id="salvarLider" checked> Guardar nome e e-mail do líder neste grupo</label>
      <p class="erros alerta erro" hidden></p>
      <div class="acoes">
        <button type="button" class="btn sec" data-acao="regenerar">↻ Gerar mensagem de novo</button>
        <button type="button" class="btn sec" data-acao="copiar">📋 Copiar mensagem</button>
        <button type="submit" class="btn">✉️ Enviar</button>
      </div>
    </form>
    <div class="cartao"><h3>Histórico de envios</h3>
      ${envios.length ? `<table><thead><tr><th>Quando</th><th>Grupo</th><th>Para</th><th>Como</th></tr></thead><tbody>
        ${envios.map((e) => `<tr><td>${esc(dataBr(e.enviadoEm))}</td><td>${esc(sem.grupos.find((g) => g.id === e.grupoId)?.titulo ?? e.grupoId)}</td><td>${esc(e.para)}</td><td>Aberto no programa de e-mail</td></tr>`).join('')}
      </tbody></table>` : '<p class="muted">Nenhum envio ainda.</p>'}
    </div>`
}

// Lista os professores que avaliaram o grupo, com nota e sugestões, para escolher quem entra na mensagem
function desenharProfsEnvio(sem) {
    const g = sem.grupos.find((x) => x.id === $('#envioGrupo').value)
    const r = resumoGrupo(sem, g, estado.dados.avaliacoes)
    $('#envioProfs').innerHTML = r.professores.length
        ? `<strong>Professores que avaliaram este grupo</strong> <span class="pequeno muted">(marque quem entra na mensagem)</span>
          <div class="tabela-rolagem"><table style="margin-top:6px"><thead><tr><th></th><th>Professor(a)</th><th class="num">Nota</th><th>Sugestões e anotações</th></tr></thead><tbody>
          ${r.professores.map((p) => `<tr><td><input type="checkbox" class="prof-envio" value="${esc(p.chave)}" checked aria-label="Incluir ${esc(p.professor)}"></td>
            <td>${esc(p.professor)}${p.email ? `<div class="pequeno muted">${esc(p.email)}</div>` : ''}</td><td class="num">${fmt(p.nota)}</td>
            <td class="pequeno">${p.sugestoes ? esc(p.sugestoes) : '<span class="muted">sem sugestões</span>'}</td></tr>`).join('')}
          </tbody></table></div>`
        : '<div class="alerta">Este grupo ainda não foi avaliado.</div>'
    $$('.prof-envio').forEach((c) => c.addEventListener('change', () => preencherMensagem(sem)))
}

function preencherMensagem(sem) {
    const g = sem.grupos.find((x) => x.id === $('#envioGrupo').value)
    if (!g) return
    const lista = ranking(sem, estado.dados.avaliacoes, g.modulo)
    const r = lista.find((x) => x.grupo.id === g.id)
    const nome = normalizarNome($('#liderNome').value) || g.lider?.nome || ''
    const caixas = $$('.prof-envio')
    const chaves = caixas.length ? caixas.filter((c) => c.checked).map((c) => c.value) : null
    const msg = mensagemLider(sem, { ...r, grupo: { ...g, lider: { ...g.lider, nome } } }, r.posicao, lista.filter((x) => x.posicao).length, chaves)
    $('#envioAssunto').value = msg.assunto
    $('#envioCorpo').value = msg.corpo
}

// ================= ABA: GERENCIAR SEMESTRES =================
function telaGerenciar() {
    if (estado.editando) return telaEditor(estado.editando.sem, estado.editando.idOriginal)
    const todos = [...estado.dados.semestres].sort((a, b) => ordemSemestre(b) - ordemSemestre(a))
    const vis = visiveis(todos)
    const hoje = new Date()
    const anoSug = hoje.getMonth() >= 6 ? hoje.getFullYear() + 1 : hoje.getFullYear()
    const perSug = hoje.getMonth() >= 6 ? 1 : 2
    return `
    <div class="alerta info">Ficam <strong>visíveis no máximo ${MAX_VISIVEIS} semestres</strong>. Ao publicar um novo quando já houver ${MAX_VISIVEIS} visíveis, o mais antigo vai para <strong>🗄 Arquivados</strong> (os dados não são apagados). Visíveis agora: ${vis.length} de ${MAX_VISIVEIS}.
      <br>Cada avaliação tem o seu <strong>código de acesso</strong>: envie aos professores. Gerar um código novo invalida o anterior.</div>
    <div class="cartao">
      <h3>Semestres</h3>
      <div class="tabela-rolagem"><table>
        <thead><tr><th>Semestre</th><th>Título</th><th>Situação</th><th>Criado em</th><th>Código de acesso dos professores</th><th class="num">Grupos</th><th class="num">Avaliações</th><th>Ações</th></tr></thead>
        <tbody>${todos.map((s) => `<tr>
          <td>${esc(s.id)}</td><td>${esc(s.titulo)}</td>
          <td><span class="status ${esc(s.status)}">${esc(s.status)}</span>${s.publicadoEm ? `<div class="pequeno muted">publicado ${esc(dataBr(s.publicadoEm))}</div>` : ''}</td>
          <td class="pequeno">${esc(dataBr(s.criadoEm))}${s.atualizadoEm && s.atualizadoEm !== s.criadoEm ? `<div class="muted">editado ${esc(dataBr(s.atualizadoEm))}</div>` : ''}</td>
          <td>${s.codigoAcesso ? `<code class="codigo">${esc(s.codigoAcesso)}</code>
            <div class="acoes" style="justify-content:flex-start;margin:6px 0 0">
              <button class="btn sec mini" data-acao="copiarCodigo" data-codigo="${esc(s.codigoAcesso)}">📋 Copiar</button>
              <button class="btn sec mini" data-acao="novoCodigo" data-id="${esc(s.id)}">🔄 Gerar novo</button></div>
            <div class="pequeno muted">gerado ${esc(dataBr(s.codigoGeradoEm))}</div>` : '<span class="muted">—</span>'}</td>
          <td class="num">${s.grupos.length}</td>
          <td class="num">${estado.dados.avaliacoes.filter((a) => a.semestreId === s.id).length}</td>
          <td><div class="acoes" style="justify-content:flex-start;margin:0">
            <button class="btn sec mini" data-acao="editar" data-id="${esc(s.id)}">✏️ Editar</button>
            ${s.status !== 'publicado' ? `<button class="btn sucesso mini" data-acao="publicar" data-id="${esc(s.id)}">🚀 ${s.status === 'arquivado' ? 'Republicar' : 'Publicar'}</button>` : ''}
            ${s.status === 'rascunho' ? `<button class="btn perigo mini" data-acao="excluir" data-id="${esc(s.id)}">🗑 Excluir</button>` : ''}
          </div></td></tr>`).join('') || '<tr><td colspan="6" class="muted">Nenhum semestre.</td></tr>'}</tbody>
      </table></div>
    </div>
    <form class="cartao" id="formNovo" novalidate>
      <h3>Preparar um novo semestre</h3>
      <p class="pequeno muted">Cria um <strong>rascunho</strong>. Marque os <strong>módulos</strong> que quer copiar (de qualquer semestre: vêm a turma, o contexto, as limitações, os critérios e os professores) e quantos <strong>módulos em branco</strong> quer acrescentar. Ex.: Módulo 1 + Módulo 2 do semestre atual + 1 em branco = Módulos 1, 2 e 3.</p>
      <div class="linha">
        <label class="campo">Ano<input type="number" name="ano" min="2000" max="2100" value="${anoSug}" required></label>
        <label class="campo">Semestre<select name="periodo"><option value="1" ${perSug === 1 ? 'selected' : ''}>1º semestre</option><option value="2" ${perSug === 2 ? 'selected' : ''}>2º semestre</option></select></label>
        <label class="campo">Módulos em branco<input type="number" name="emBranco" min="0" max="9" value="${todos.length ? 0 : 1}"></label>
      </div>
      <fieldset style="border:1px solid var(--border);border-radius:10px;padding:10px 14px;margin-top:12px">
        <legend class="pequeno">Copiar de (pode marcar vários)</legend>
        ${todos.map((s, i) => `<div class="checks" style="margin:4px 0"><strong style="min-width:230px">${esc(s.titulo)}</strong>
          ${s.modulos.map((m) => `<label><input type="checkbox" name="fonte" value="${esc(s.id)}|${m.numero}" ${i === 0 ? 'checked' : ''}> Módulo ${m.numero}${m.turma ? ' · ' + esc(m.turma) : ''} <span class="muted">(${gruposDoModulo(s, m.numero).length} grupos)</span></label>`).join('')}</div>`).join('') || '<p class="muted pequeno">Nenhum semestre criado ainda: use módulos em branco.</p>'}
      </fieldset>
      <div class="linha" style="margin-top:10px">
        <label class="checks"><input type="checkbox" name="copiarGrupos"> Copiar também os grupos dos módulos marcados</label>
        <button class="btn" type="submit" style="flex:0 0 auto">➕ Criar rascunho</button>
      </div>
      <p class="erros alerta erro" hidden></p>
    </form>
    <div class="cartao nao-imprimir">
      <h3>Cópia de segurança</h3>
      <p class="pequeno muted">Baixe todos os dados (semestres, avaliações e envios) em JSON. Os dados ficam guardados no MongoDB; este arquivo é uma cópia extra.</p>
      <div class="acoes" style="justify-content:flex-start">
        <button class="btn sec" data-acao="exportar">⬇ Exportar JSON</button>
      </div>
    </div>`
}


function telaEditor(sem, idOriginal) {
    const linhasTexto = (arr) => esc(arr.join('\n'))
    return `<form class="editor" id="formEditor" novalidate>
      <div class="cartao destaque"><h3>${idOriginal ? `Editando ${esc(idOriginal)}` : 'Novo semestre'} <span class="status ${esc(sem.status)}">${esc(sem.status)}</span></h3>
        <p class="pequeno muted">Preencha e clique em <strong>Salvar</strong>. Para abrir a avaliação, volte à lista e clique em <strong>Publicar</strong>.</p></div>
      <fieldset><legend>Dados gerais</legend>
        <div class="linha">
          <label class="campo estreito">Ano<input type="number" name="ano" value="${sem.ano}" min="2000" max="2100" required></label>
          <label class="campo estreito">Semestre<select name="periodo"><option value="1" ${sem.periodo === 1 ? 'selected' : ''}>1º</option><option value="2" ${sem.periodo === 2 ? 'selected' : ''}>2º</option></select></label>
          <label class="campo" style="flex:3">Título da avaliação<input name="tituloSemestre" value="${esc(sem.titulo)}" required></label>
        </div>
        <label class="campo" style="margin-top:10px">Professores (um por linha)<textarea name="professores" rows="3">${linhasTexto(sem.professores)}</textarea></label>
      </fieldset>
      <fieldset><legend>Módulos / turmas, contexto e limitações</legend>
        <div id="listaModulos">${sem.modulos.map(itemModulo).join('')}</div>
        <button type="button" class="btn sec mini" data-acao="addModulo">➕ Módulo</button>
      </fieldset>
      <fieldset><legend>Critérios de avaliação (escala 1 a 4)</legend>
        <p class="pequeno muted">O campo de sugestões e a nota de 0 a 10 entram sempre no formulário. Marque em quais módulos cada critério aparece.</p>
        <div id="listaCriterios">${sem.criterios.map((c) => itemCriterio(c, sem.modulos)).join('')}</div>
        <button type="button" class="btn sec mini" data-acao="addCriterio">➕ Critério</button>
      </fieldset>
      <fieldset><legend>Grupos (${sem.grupos.length})</legend>
        <div id="listaGrupos">${sem.grupos.map(itemGrupo).join('')}</div>
        <button type="button" class="btn sec mini" data-acao="addGrupo">➕ Grupo</button>
      </fieldset>
      <p class="erros alerta erro" hidden></p>
      <div class="acoes">
        <button type="button" class="btn sec" data-acao="cancelar">Cancelar</button>
        <button type="submit" class="btn">💾 Salvar</button>
      </div>
    </form>`
}

const itemModulo = (m) => `<div class="item-editor" data-item="modulo">
    <div class="linha">
      <label class="campo estreito">Nº<input type="number" name="numero" min="1" max="9" value="${esc(m.numero)}"></label>
      <label class="campo">Turma<input name="turma" value="${esc(m.turma)}" placeholder="Ex.: 1º U - DS"></label>
      <button type="button" class="btn perigo mini" data-acao="remover" style="flex:0 0 auto">Remover</button>
    </div>
    <label class="campo" style="margin-top:8px">Contexto<textarea name="contexto" rows="3">${esc(m.contexto)}</textarea></label>
    <label class="campo" style="margin-top:8px">Limitações (uma por linha)<textarea name="limitacoes" rows="2">${esc(m.limitacoes)}</textarea></label>
  </div>`

const itemCriterio = (c, modulos) => `<div class="item-editor" data-item="criterio">
    <div class="linha">
      <label class="campo estreito">Letra<input name="id" value="${esc(c.id)}" maxlength="3"></label>
      <label class="campo" style="flex:4">Pergunta<input name="texto" value="${esc(c.texto)}"></label>
      <span class="checks">Módulos: ${modulos.map((m) => `<label><input type="checkbox" name="mod" value="${m.numero}" ${c.modulos.includes(m.numero) ? 'checked' : ''}> ${m.numero}</label>`).join('')}</span>
      <button type="button" class="btn perigo mini" data-acao="remover" style="flex:0 0 auto">Remover</button>
    </div>
  </div>`

const itemGrupo = (g) => `<div class="item-editor" data-item="grupo" data-id-antigo="${esc(g.id ?? '')}">
    <div class="linha">
      <label class="campo estreito">Módulo<input type="number" name="modulo" min="1" max="9" value="${esc(g.modulo)}"></label>
      <label class="campo">Turma<input name="turma" value="${esc(g.turma)}"></label>
      <label class="campo" style="flex:2">Título do PI<input name="titulo" value="${esc(g.titulo)}"></label>
      <button type="button" class="btn perigo mini" data-acao="remover" style="flex:0 0 auto">Remover</button>
    </div>
    <div class="linha" style="margin-top:8px">
      <label class="campo">Discentes: só o primeiro nome, um por linha<textarea name="discentes" rows="4">${esc(g.discentes.join('\n'))}</textarea></label>
      <div style="display:flex;flex-direction:column;gap:8px">
        <label class="campo">Resumo (texto)<textarea name="resumo" rows="2">${esc(g.resumo)}</textarea></label>
        <label class="campo">Link do resumo (Drive)<input name="resumoLink" type="url" value="${esc(g.resumoLink)}"></label>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px">
        <label class="campo">Líder (nome)<input name="liderNome" value="${esc(g.lider?.nome)}"></label>
        <label class="campo">Líder (e-mail)<input name="liderEmail" type="email" value="${esc(g.lider?.email)}"></label>
      </div>
    </div>
  </div>`

function lerEditor(form, base) {
    const linhas = (t) => t.split('\n').map(normalizarNome).filter(Boolean)
    const ano = Number(form.ano.value)
    const periodo = Number(form.periodo.value)
    const modulos = $$('[data-item="modulo"]', form).map((el) => ({
        numero: Number($('[name=numero]', el).value), turma: normalizarNome($('[name=turma]', el).value),
        contexto: $('[name=contexto]', el).value.trim(), limitacoes: $('[name=limitacoes]', el).value.trim(),
    }))
    const criterios = $$('[data-item="criterio"]', form).map((el) => ({
        id: normalizarNome($('[name=id]', el).value).toLowerCase(), texto: normalizarNome($('[name=texto]', el).value),
        modulos: $$('[name=mod]:checked', el).map((c) => Number(c.value)),
    }))
    const grupos = $$('[data-item="grupo"]', form).map((el) => {
        const modulo = Number($('[name=modulo]', el).value)
        const titulo = normalizarNome($('[name=titulo]', el).value)
        // Mantém o id antigo para não perder as avaliações já feitas quando só o texto muda
        const antigo = el.dataset.idAntigo
        return {
            id: antigo && antigo.startsWith(`m${modulo}-`) ? antigo : idGrupo(modulo, titulo),
            modulo, turma: normalizarNome($('[name=turma]', el).value) || modulos.find((m) => m.numero === modulo)?.turma || '',
            titulo, discentes: linhas($('[name=discentes]', el).value).map(primeiroNome),
            resumo: $('[name=resumo]', el).value.trim(), resumoLink: $('[name=resumoLink]', el).value.trim(),
            lider: { nome: normalizarNome($('[name=liderNome]', el).value), email: $('[name=liderEmail]', el).value.trim() },
        }
    })
    return {
        ...base, id: idSemestre(ano, periodo), ano, periodo, titulo: normalizarNome(form.tituloSemestre.value),
        professores: linhas(form.professores.value), modulos, criterios, grupos,
    }
}

// ================= ABA: NOTAS POR PROJETO (Avaliação 3) =================
function chaveCoordenacao(sem) {
    const profs = professoresDoSemestre(sem, estado.dados.avaliacoes)
    if (estado.coordNotas && profs.some((p) => p.chave === estado.coordNotas)) return estado.coordNotas
    const email = sessao().emailCoordenacao
    return (email && profs.find((p) => p.chave === 'e:' + email)?.chave) || null
}

function telaNotas(sem) {
    const profs = professoresDoSemestre(sem, estado.dados.avaliacoes)
    const coord = chaveCoordenacao(sem)
    const nomeCoord = profs.find((p) => p.chave === coord)?.nome ?? 'Coordenação'
    const outros = profs.filter((p) => p.chave !== coord)
    const marcado = (k) => !estado.profsNotas || estado.profsNotas.includes(k)
    const mods = estado.filtroNotas === 'todos' ? sem.modulos : sem.modulos.filter((m) => String(m.numero) === String(estado.filtroNotas))
    return `
    <div class="cartao destaque legenda-av3">
      <h3>🧮 Notas por Projeto — Avaliação 3</h3>
      <p>A nota da Avaliação 3 de cada projeto é a <strong>soma de duas colunas</strong>:</p>
      <ul>
        <li><strong>${esc(nomeCoord)} (80%)</strong>: a nota que a coordenação deu ao projeto, multiplicada por 0,8. Quem recebeu <strong>10</strong> fica com <strong>8</strong>.</li>
        <li><strong>Média dos professores (20%)</strong>: a média das notas dos professores selecionados abaixo, multiplicada por 0,2. Se a média for <strong>10</strong>, fica <strong>2</strong>.</li>
        <li><strong>Avaliação 3</strong> = coluna da coordenação + coluna dos professores. Exemplo: 10 da coordenação (8) + média 10 dos professores (2) = <strong>10</strong>.</li>
      </ul>
      <p class="pequeno muted" style="margin:0">Se faltar uma das duas notas, a linha aparece como <strong>incompleta</strong> e o total mostra só a parte que já existe.</p>
    </div>
    ${profs.length ? `<div class="cartao nao-imprimir">
      <div class="linha">
        <label class="campo">Nota da coordenação (80%) vem de
          <select id="selCoord">${coord ? '' : '<option value="">Selecione…</option>'}${profs.map((p) => `<option value="${esc(p.chave)}" ${p.chave === coord ? 'selected' : ''}>${esc(p.nome)}${p.email ? ' · ' + esc(p.email) : ''}</option>`).join('')}</select>
        </label>
      </div>
      <p style="margin:12px 0 6px"><strong>Professores da média (20%):</strong></p>
      <div class="linha" style="align-items:center">
        <span class="checks" style="flex:4">${outros.map((p) => `<label title="${esc(p.email)}"><input type="checkbox" data-prof-notas="${esc(p.chave)}" ${marcado(p.chave) ? 'checked' : ''}> ${esc(p.nome)}</label>`).join('') || '<span class="muted">Nenhum outro professor avaliou ainda.</span>'}</span>
        ${outros.length ? '<span class="acoes" style="flex:0 0 auto;margin:0"><button type="button" class="btn sec mini" data-profs-notas="todos">Todos</button><button type="button" class="btn sec mini" data-profs-notas="nenhum">Nenhum</button></span>' : ''}
      </div>
    </div>` : '<div class="alerta">Ainda não há avaliações neste semestre.</div>'}
    <div class="chips nao-imprimir" role="group" aria-label="Filtro de módulo">
      <button class="chip" data-filtro-notas="todos" aria-pressed="${estado.filtroNotas === 'todos'}">Todos os módulos</button>
      ${sem.modulos.map((m) => `<button class="chip" data-filtro-notas="${m.numero}" aria-pressed="${String(m.numero) === String(estado.filtroNotas)}">Módulo ${m.numero}</button>`).join('')}
    </div>
    <div class="acoes nao-imprimir" style="justify-content:flex-start;margin:0 0 14px">
      <button class="btn sec mini" data-acao="imprimirNotas">🖨 Imprimir / PDF</button>
      <button class="btn sec mini" data-acao="csvNotas">⬇ Baixar CSV</button>
    </div>
    ${mods.map((m) => blocoNotas(sem, m, coord, nomeCoord)).join('')}`
}

function blocoNotas(sem, m, coord, nomeCoord) {
    const linhas = notasAv3(sem, estado.dados.avaliacoes, coord, estado.profsNotas, m.numero)
    return `<div class="cartao">
      <h3>Módulo ${m.numero} — ${esc(m.turma)}</h3>
      <div class="tabela-rolagem"><table class="tabela-notas">
        <thead><tr><th>Pos.</th><th>Projeto</th><th>Alunos</th>
          <th class="num">${esc(nomeCoord)}<br><span class="muted">nota → 80%</span></th>
          <th class="num">Média dos professores<br><span class="muted">média → 20%</span></th>
          <th class="num">Avaliação 3</th></tr></thead>
        <tbody>${linhas.map((l) => `<tr>
          <td class="pos">${l.posicao ? l.posicao + 'º' : '—'}</td>
          <td><strong>${esc(l.grupo.titulo)}</strong></td>
          <td class="pequeno">${l.grupo.discentes.map(esc).join(', ')}</td>
          <td class="num">${l.notaCoord === null ? '<span class="muted">sem nota</span>' : `<span class="muted">${fmt(l.notaCoord)} →</span> <strong>${fmt(l.parteCoord)}</strong>`}</td>
          <td class="num">${l.mediaProfs === null ? '<span class="muted">sem nota</span>' : `<span class="muted" title="${esc(l.professores.map((p) => p.professor + ': ' + p.nota).join(', '))}">${fmt(l.mediaProfs)} →</span> <strong>${fmt(l.parteProfs)}</strong>`}</td>
          <td class="num"><strong class="nota-av3">${fmt(l.total)}</strong>${l.total !== null && !l.completa ? '<div class="pendente">incompleta</div>' : ''}</td>
        </tr>`).join('')}</tbody>
      </table></div>
    </div>`
}

function csvNotas(sem) {
    const esc2 = (v) => (/[",;\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v ?? ''))
    const coord = chaveCoordenacao(sem)
    const linhas = [['semestre', 'modulo', 'posicao', 'projeto', 'alunos', 'nota_coordenacao', 'coordenacao_80', 'media_professores', 'professores_20', 'avaliacao_3', 'completa']]
    for (const m of sem.modulos) {
        for (const l of notasAv3(sem, estado.dados.avaliacoes, coord, estado.profsNotas, m.numero)) {
            linhas.push([sem.id, m.numero, l.posicao ?? '', l.grupo.titulo, l.grupo.discentes.join(' / '), l.notaCoord ?? '', l.parteCoord ?? '', l.mediaProfs ?? '', l.parteProfs ?? '', l.total ?? '', l.completa ? 'sim' : 'nao'])
        }
    }
    return linhas.map((l) => l.map(esc2).join(',')).join('\n')
}

// ================= ABA: ARQUIVADOS =================
function telaArquivados() {
    const arq = arquivados(estado.dados.semestres)
    if (!arq.length) return '<div class="alerta info">Ainda não há semestres arquivados. Eles aparecem aqui automaticamente quando houver mais de 3 semestres publicados.</div>'
    if (!arq.some((s) => s.id === estado.arquivadoId)) estado.arquivadoId = ''
    const sem = semPorId(estado.arquivadoId)
    return `<div class="cartao"><label class="campo">Semestre arquivado
        <select id="selArquivado"><option value="">Selecione…</option>${arq.map((s) => `<option value="${esc(s.id)}" ${s.id === estado.arquivadoId ? 'selected' : ''}>${esc(s.titulo)} (${esc(s.id)})${s.arquivadoEm ? ' — arquivado em ' + esc(dataBr(s.arquivadoEm)) : ''}</option>`).join('')}</select></label></div>
      ${sem ? `<div class="cartao destaque"><h3>${esc(sem.titulo)}</h3>
          <p class="muted">Professores: ${esc(sem.professores.join(', '))} · ${sem.grupos.length} grupos · somente leitura</p></div>
          <h3>Resultado</h3>${telaDashboard(sem, estado.filtroArquivado, 'filtroArquivado')}
          <h3>Relatório</h3>${sem.modulos.map((m) => blocoRelatorio(sem, m)).join('')}
          <h3>Grupos</h3>${sem.modulos.map((m) => `<div class="cartao"><h4>Módulo ${m.numero} — ${esc(m.turma)}</h4><p class="pequeno"><strong>Contexto:</strong> ${esc(m.contexto)}</p>
            <table><thead><tr><th>Título do PI</th><th>Discentes</th><th>Resumo</th></tr></thead><tbody>${gruposDoModulo(sem, m.numero).map((g) => `<tr><td>${esc(g.titulo)}</td><td class="pequeno">${g.discentes.map(esc).join(', ')}</td><td>${g.resumoLink ? `<a href="${esc(g.resumoLink)}" target="_blank" rel="noopener">abrir</a>` : esc(g.resumo) || '—'}</td></tr>`).join('')}</tbody></table></div>`).join('')}`
        : '<p class="muted">Selecione um semestre na lista para visualizar.</p>'}`
}

// ================= Eventos de cada aba =================
function baixar(nome, conteudo, tipo) {
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([conteudo], { type: tipo })), download: nome })
    a.click()
    URL.revokeObjectURL(a.href)
}
function mostrarErros(form, erros) {
    const el = $('.erros', form)
    el.hidden = !erros.length
    el.innerHTML = erros.map(esc).join('<br>')
}
function ligarFiltros(alvo) {
    $$('[data-filtro]', alvo).forEach((b) => b.addEventListener('click', () => { estado[b.dataset.filtro] = b.dataset.valor; desenhar() }))
    $$('[data-prof]', alvo).forEach((c) => c.addEventListener('change', () => {
        const todas = $$('[data-prof]', alvo)
        const marcadas = todas.filter((x) => x.checked).map((x) => x.dataset.prof)
        estado.profsSel = marcadas.length === todas.length ? null : marcadas
        desenhar()
    }))
    $$('[data-profs]', alvo).forEach((b) => b.addEventListener('click', () => { estado.profsSel = b.dataset.profs === 'todos' ? null : []; desenhar() }))
}

const ligar = {
    notas(alvo) {
        const sem = semAtual()
        $('#selCoord', alvo)?.addEventListener('change', (e) => { estado.coordNotas = e.target.value || null; estado.profsNotas = null; desenhar() })
        $$('[data-prof-notas]', alvo).forEach((c) => c.addEventListener('change', () => {
            const todas = $$('[data-prof-notas]', alvo)
            const marcadas = todas.filter((x) => x.checked).map((x) => x.dataset.profNotas)
            estado.profsNotas = marcadas.length === todas.length ? null : marcadas
            desenhar()
        }))
        $$('[data-profs-notas]', alvo).forEach((b) => b.addEventListener('click', () => { estado.profsNotas = b.dataset.profsNotas === 'todos' ? null : []; desenhar() }))
        $$('[data-filtro-notas]', alvo).forEach((b) => b.addEventListener('click', () => { estado.filtroNotas = b.dataset.filtroNotas; desenhar() }))
        $('[data-acao=imprimirNotas]', alvo).addEventListener('click', () => window.print())
        $('[data-acao=csvNotas]', alvo).addEventListener('click', () => baixar(`notas-avaliacao3-${sem.id}.csv`, '\ufeff' + csvNotas(sem), 'text/csv;charset=utf-8'))
    },
    avaliar(alvo) {
        const sem = semAtual()
        $('#professor', alvo).addEventListener('change', (e) => { localStorage.setItem(CHAVE_PROF, normalizarNome(e.target.value)); desenhar() })
        $('#emailProfessor', alvo).addEventListener('change', (e) => { localStorage.setItem(CHAVE_EMAIL, normalizarEmail(e.target.value)); desenhar() })
        $$('[data-mod]', alvo).forEach((b) => b.addEventListener('click', () => { estado.modAvaliar = Number(b.dataset.mod); desenhar() }))
        $$('.form-av', alvo).forEach((form) => form.addEventListener('submit', async (e) => {
            e.preventDefault()
            const grupoId = form.closest('[data-grupo]').dataset.grupo
            const grupo = sem.grupos.find((g) => g.id === grupoId)
            const professor = normalizarNome($('#professor').value)
            const emailProfessor = normalizarEmail($('#emailProfessor').value)
            const criterios = {}
            for (const c of criteriosDoModulo(sem, grupo.modulo)) {
                const marcado = $(`input[name="${CSS.escape(c.id)}"]:checked`, form)
                if (marcado) criterios[c.id] = Number(marcado.value)
            }
            const notaTxt = form.nota.value.replace(',', '.')
            const av = { semestreId: sem.id, grupoId, professor, emailProfessor, criterios, nota: notaTxt === '' ? NaN : Number(notaTxt), sugestoes: form.sugestoes?.value ?? '' }
            const erros = validarAvaliacao(sem, av)
            mostrarErros(form, erros)
            if (erros.length) return
            const botao = $('button[type=submit]', form)
            botao.disabled = true
            try {
                localStorage.setItem(CHAVE_PROF, professor)
                localStorage.setItem(CHAVE_EMAIL, emailProfessor)
                await armazenamento.salvarAvaliacao(av)
                avisar(`Avaliação de "${grupo.titulo}" enviada. Nota ${fmt(av.nota)}.`)
                // E-mail automático de confirmação para o professor (se o checkbox estiver marcado)
                if (form.enviarEmail?.checked && emailProfessor) {
                    const assunto = encodeURIComponent(`✅ Sua avaliação do grupo "${grupo.titulo}" foi registrada`)
                    const corpo = encodeURIComponent(corpoEmailProfessor(sem, grupo, av))
                    window.open(`mailto:${emailProfessor}?subject=${assunto}&body=${corpo}`, '_blank')
                }
                await recarregar()
            } catch (err) {
                mostrarErros(form, [err.message])
                botao.disabled = false
            }
        }))
    },
    relatorio(alvo) {
        ligarFiltros(alvo)
        $('[data-acao=imprimir]', alvo).addEventListener('click', () => window.print())
        $('[data-acao=csv]', alvo).addEventListener('click', () => baixar(`relatorio-pi-${semAtual().id}.csv`, '\ufeff' + csvRelatorio(semAtual()), 'text/csv;charset=utf-8'))
    },
    dashboard: ligarFiltros,
    enviar(alvo) {
        const sem = semAtual()
        const selGrupo = $('#envioGrupo', alvo)
        const carregarGrupo = () => {
            const g = sem.grupos.find((x) => x.id === selGrupo.value)
            $('#liderNome', alvo).value = g?.lider?.nome ?? ''
            $('#liderEmail', alvo).value = g?.lider?.email ?? ''
            desenharProfsEnvio(sem)
            preencherMensagem(sem)
        }
        selGrupo.addEventListener('change', carregarGrupo)
        $('#liderNome', alvo).addEventListener('change', () => preencherMensagem(sem))
        $('[data-acao=regenerar]', alvo).addEventListener('click', () => preencherMensagem(sem))
        $('[data-acao=copiar]', alvo).addEventListener('click', async () => {
            await navigator.clipboard.writeText(`${$('#envioAssunto').value}\n\n${$('#envioCorpo').value}`)
            avisar('Mensagem copiada.')
        })
        $('#formEnvio', alvo).addEventListener('submit', async (e) => {
            e.preventDefault()
            const form = e.target
            const para = form.liderEmail.value.trim()
            const erros = []
            if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(para)) erros.push('Informe um e-mail válido para o líder.')
            if (!form.assunto.value.trim() || !form.corpo.value.trim()) erros.push('Assunto e mensagem são obrigatórios.')
            mostrarErros(form, erros)
            if (erros.length) return
            const g = sem.grupos.find((x) => x.id === selGrupo.value)
            const envio = { semestreId: sem.id, grupoId: g.id, para, assunto: form.assunto.value.trim(), corpo: form.corpo.value }
            try {
                if ($('#salvarLider').checked && (g.lider?.email !== para || g.lider?.nome !== normalizarNome(form.liderNome.value))) {
                    const novo = { ...sem, grupos: sem.grupos.map((x) => (x.id === g.id ? { ...x, lider: { nome: normalizarNome(form.liderNome.value), email: para } } : x)) }
                    await armazenamento.salvarSemestre(novo, sem.id)
                }
                const r = await armazenamento.enviarResultado(envio)
                if (r.modo === 'mailto') {
                    window.location.href = urlMailto(para, envio.assunto, envio.corpo)
                    avisar('Abrimos o seu programa de e-mail com a mensagem pronta. Confira e clique em enviar lá.')
                } else {
                    avisar(`E-mail enviado para ${para}.`)
                }
                const escolhido = g.id
                await recarregar()
                const sel = $('#envioGrupo')
                if (sel) { sel.value = escolhido; sel.dispatchEvent(new Event('change')) }
            } catch (err) {
                mostrarErros(form, [err.message])
            }
        })
        carregarGrupo()
    },
    gerenciar(alvo) {
        if (estado.editando) return ligarEditor(alvo)
        $$('[data-acao=editar]', alvo).forEach((b) => b.addEventListener('click', () => {
            const s = semPorId(b.dataset.id)
            estado.editando = { sem: structuredClone(s), idOriginal: s.id }
            desenhar()
        }))
        $$('[data-acao=publicar]', alvo).forEach((b) => b.addEventListener('click', async () => {
            const id = b.dataset.id
            const { arquivadosAgora } = publicar(estado.dados.semestres, id) // simulação para avisar antes
            const nomes = arquivadosAgora.map((x) => semPorId(x)?.titulo ?? x)
            const msg = `Publicar "${semPorId(id).titulo}"?` + (nomes.length ? `\n\nJá existem ${MAX_VISIVEIS} semestres visíveis. Este será ARQUIVADO (continua disponível na aba Arquivados):\n• ${nomes.join('\n• ')}` : '')
            if (!confirm(msg)) return
            try {
                const arq = await armazenamento.publicarSemestre(id)
                estado.semId = id
                avisar('Semestre publicado.' + (arq.length ? ` Arquivado: ${arq.join(', ')}.` : ''))
                await recarregar()
            } catch (err) { avisar(err.message, true) }
        }))
        $$('[data-acao=excluir]', alvo).forEach((b) => b.addEventListener('click', async () => {
            if (!confirm(`Excluir o rascunho ${b.dataset.id}? Essa ação não pode ser desfeita.`)) return
            try { await armazenamento.excluirSemestre(b.dataset.id); avisar('Rascunho excluído.'); await recarregar() } catch (err) { avisar(err.message, true) }
        }))
        $('#formNovo', alvo).addEventListener('submit', (e) => {
            e.preventDefault()
            const f = e.target
            const ano = Number(f.ano.value)
            const periodo = Number(f.periodo.value)
            if (semPorId(idSemestre(ano, periodo))) { avisar(`Já existe o semestre ${idSemestre(ano, periodo)}. Use Editar.`, true); return }
            const fontes = $$('[name=fonte]:checked', f).map((c) => { const [semestreId, modulo] = c.value.split('|'); return { semestreId, modulo: Number(modulo) } })
            const emBranco = Math.max(0, Math.min(9, Number(f.emBranco.value) || 0))
            if (!fontes.length && !emBranco) { mostrarErros(f, ['Marque pelo menos um módulo para copiar ou informe módulos em branco.']); return }
            const sem = novoSemestreDeModulos(estado.dados.semestres, fontes, emBranco, ano, periodo, f.copiarGrupos.checked)
            estado.editando = { sem, idOriginal: null }
            desenhar()
        })
        $('[data-acao=exportar]', alvo).addEventListener('click', () =>
            baixar(`avaliacao-pi-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(estado.dados, null, 2), 'application/json'))
        $$('[data-acao=copiarCodigo]', alvo).forEach((b) => b.addEventListener('click', async () => {
            await navigator.clipboard.writeText(b.dataset.codigo)
            avisar('Código copiado. Envie aos professores.')
        }))
        $$('[data-acao=novoCodigo]', alvo).forEach((b) => b.addEventListener('click', async () => {
            if (!confirm(`Gerar um código novo para ${b.dataset.id}? O código atual deixa de funcionar e os professores precisarão do novo.`)) return
            try { const r = await armazenamento.gerarCodigo(b.dataset.id); await recarregar(); avisar(`Novo código: ${r.codigoAcesso}`) } catch (err) { avisar(err.message, true) }
        }))
    },
    arquivados(alvo) {
        $('#selArquivado', alvo)?.addEventListener('change', (e) => { estado.arquivadoId = e.target.value; estado.filtroArquivado = 'todos'; desenhar() })
        ligarFiltros(alvo)
    },
}

function ligarEditor(alvo) {
    const form = $('#formEditor', alvo)
    const { idOriginal } = estado.editando
    const modulosAtuais = () => lerEditor(form, estado.editando.sem).modulos
    // Os critérios mostram um checkbox por módulo: refaz quando os módulos mudam
    const atualizarChecks = () => {
        const nums = [...new Set(modulosAtuais().map((m) => m.numero).filter(Boolean))].sort((a, b) => a - b)
        $$('[data-item="criterio"]', form).forEach((el) => {
            const marcados = $$('[name=mod]:checked', el).map((c) => Number(c.value))
            $('.checks', el).innerHTML = 'Módulos: ' + nums.map((n) => `<label><input type="checkbox" name="mod" value="${n}" ${marcados.includes(n) ? 'checked' : ''}> ${n}</label>`).join('')
        })
    }
    form.addEventListener('change', (e) => { if (e.target.name === 'numero') atualizarChecks() })
    form.addEventListener('click', (e) => {
        const acao = e.target.dataset.acao
        if (acao === 'remover') {
            const item = e.target.closest('.item-editor')
            const eraModulo = item.dataset.item === 'modulo'
            item.remove()
            if (eraModulo) atualizarChecks()
        }
        if (acao === 'addModulo') {
            const prox = Math.max(0, ...modulosAtuais().map((m) => m.numero)) + 1
            $('#listaModulos').insertAdjacentHTML('beforeend', itemModulo({ numero: prox, turma: '', contexto: '', limitacoes: '' }))
            atualizarChecks()
        }
        if (acao === 'addCriterio') {
            const usadas = $$('[data-item="criterio"] [name=id]', form).map((i) => i.value)
            const letra = 'abcdefghijklmnopqrstuvwxyz'.split('').find((l) => !usadas.includes(l) && l !== 'f') ?? ''
            const mods = modulosAtuais()
            $('#listaCriterios').insertAdjacentHTML('beforeend', itemCriterio({ id: letra, texto: '', modulos: mods.map((m) => m.numero) }, mods))
        }
        if (acao === 'addGrupo') {
            const m = modulosAtuais()[0]
            $('#listaGrupos').insertAdjacentHTML('beforeend', itemGrupo({ modulo: m?.numero ?? 1, turma: m?.turma ?? '', titulo: '', discentes: [], resumo: '', resumoLink: '', lider: {} }))
        }
        if (acao === 'cancelar') { estado.editando = null; desenhar() }
    })
    form.addEventListener('submit', async (e) => {
        e.preventDefault()
        const sem = lerEditor(form, estado.editando.sem)
        const erros = validarSemestre(sem, estado.dados.semestres, idOriginal)
        mostrarErros(form, erros)
        if (erros.length) { $('.erros', form).scrollIntoView({ behavior: 'smooth', block: 'center' }); return }
        try {
            const salvo = await armazenamento.salvarSemestre(sem, idOriginal)
            estado.editando = null
            avisar(`Semestre ${salvo.id} salvo${salvo.status === 'rascunho' ? ' como rascunho' : ''}. Código de acesso dos professores: ${salvo.codigoAcesso}`)
            await recarregar()
        } catch (err) { mostrarErros(form, [err.message]) }
    })
}

// ---------------- Início ----------------
$$('.abas button').forEach((b) => b.addEventListener('click', () => {
    estado.aba = b.dataset.aba
    history.replaceState(null, '', '#' + estado.aba)
    desenhar()
}))
$('#selSemestre').addEventListener('change', (e) => { estado.semId = e.target.value; estado.editando = null; desenhar() })
$('#botaoSair').addEventListener('click', async () => {
    armazenamento.sair()
    await recarregar()
    avisar('Você saiu.')
})
// Links diretos: #dashboard, #relatorio, #avaliar-1 (formulário do módulo 1), #avaliar-2 …
function abaDoEndereco() {
    const [aba, mod] = location.hash.slice(1).split('-')
    if (!['avaliar', 'relatorio', 'dashboard', 'enviar', 'gerenciar', 'arquivados', 'notas'].includes(aba)) return false
    estado.aba = aba
    if (aba === 'avaliar' && Number(mod)) estado.modAvaliar = Number(mod)
    return true
}
abaDoEndereco()
// Links com # na mesma página (ex.: vindo do portal com a página já aberta)
window.addEventListener('hashchange', () => { if (abaDoEndereco()) { estado.editando = null; desenhar() } })
recarregar()
