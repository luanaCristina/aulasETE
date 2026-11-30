// Roda o Codigo.gs de verdade dentro do Node, com uma planilha e um Gmail "de mentira".
// Assim dá para testar o backend sem uma conta Google.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

function criarAmbiente({ admin = 'adm123', professor = 'prof123' } = {}) {
    const abas = {}
    const emails = []
    const aba = (nome) => {
        const dados = []
        const sh = {
            appendRow: (l) => dados.push([...l]),
            setFrozenRows() {},
            getLastRow: () => dados.length,
            getDataRange: () => ({ getValues: () => dados.map((l) => [...l]) }),
            getRange: (lin, col, nl, nc) => ({
                setValues: (v) => v.forEach((l, i) => { dados[lin - 1 + i] = dados[lin - 1 + i] ?? []; l.forEach((x, j) => { dados[lin - 1 + i][col - 1 + j] = x }) }),
                clearContent: () => { for (let i = 0; i < nl; i++) for (let j = 0; j < nc; j++) if (dados[lin - 1 + i]) dados[lin - 1 + i][col - 1 + j] = '' },
            }),
            _dados: dados,
        }
        abas[nome] = sh
        return sh
    }
    const ctx = {
        SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: (n) => abas[n] ?? null, insertSheet: aba }) },
        PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => ({ CHAVE_ADMIN: admin, CHAVE_PROFESSOR: professor })[k] }) },
        LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
        MailApp: { sendEmail: (o) => emails.push(o) },
        ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (t) => ({ setMimeType: () => ({ texto: t }) }) },
    }
    vm.createContext(ctx)
    for (const f of ['SemestreInicial.gs', 'Codigo.gs']) vm.runInContext(readFileSync(new URL(`../apps-script/${f}`, import.meta.url), 'utf8'), ctx)
    const post = (corpo) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(corpo) } }).texto)
    return { ctx, abas, emails, post }
}

const avaliacao = (extra = {}) => ({
    semestreId: '2026-2', grupoId: 'm1-safe-woman', professor: 'Luana Cristina', emailProfessor: 'luana@escola.com',
    criterios: { a: 4, b: 4, c: 3, d: 4, e: 4 }, nota: 9.5, sugestoes: 'Parabéns', ...extra,
})

test('configurarPlanilha cria as abas e grava o semestre inicial', () => {
    const { ctx, post } = criarAmbiente()
    ctx.configurarPlanilha()
    ctx.configurarPlanilha() // rodar 2x não duplica
    const r = post({ acao: 'carregar' })
    assert.equal(r.ok, true)
    assert.equal(r.dados.semestres.length, 1)
    assert.equal(r.dados.semestres[0].grupos.length, 10)
})

test('avaliar exige chave de professor e grava uma linha por professor/grupo', () => {
    const { ctx, post, abas } = criarAmbiente()
    ctx.configurarPlanilha()
    assert.equal(post({ acao: 'avaliar', avaliacao: avaliacao() }).erro, 'Chave de professor(a) inválida.')
    assert.equal(post({ acao: 'avaliar', chave: 'prof123', avaliacao: avaliacao() }).ok, true)
    assert.equal(post({ acao: 'avaliar', chave: 'prof123', avaliacao: avaliacao({ professor: 'Profª Luana', emailProfessor: 'LUANA@escola.com', nota: 8 }) }).ok, true)
    assert.equal(abas.Avaliacoes._dados.length, 2) // cabeçalho + 1 linha (mesmo e-mail: substituiu)
    assert.equal(post({ acao: 'avaliar', chave: 'prof123', avaliacao: avaliacao({ emailProfessor: 'outro@escola.com' }) }).ok, true)
    assert.equal(abas.Avaliacoes._dados.length, 3)
    assert.match(post({ acao: 'avaliar', chave: 'prof123', avaliacao: avaliacao({ emailProfessor: 'x' }) }).erro, /e-mail válido/)
    const r = post({ acao: 'carregar', chave: 'prof123' })
    assert.equal(r.dados.avaliacoes.find((x) => x.emailProfessor === 'luana@escola.com').nota, 8)
})

test('avaliar valida as opções 1 a 4, o item g no módulo 2 e a nota', () => {
    const { ctx, post } = criarAmbiente()
    ctx.configurarPlanilha()
    assert.match(post({ acao: 'avaliar', chave: 'prof123', avaliacao: avaliacao({ criterios: { a: 5 } }) }).erro, /item a\)/)
    assert.match(post({ acao: 'avaliar', chave: 'prof123', avaliacao: avaliacao({ grupoId: 'm2-seraph' }) }).erro, /item g\)/)
    assert.match(post({ acao: 'avaliar', chave: 'prof123', avaliacao: avaliacao({ nota: 10.5 }) }).erro, /0 a 10/)
})

test('público vê as notas, mas NÃO vê as sugestões nem os rascunhos', () => {
    const { ctx, post } = criarAmbiente()
    ctx.configurarPlanilha()
    post({ acao: 'avaliar', chave: 'prof123', avaliacao: avaliacao() })
    const rasc = { ...ctx.SEMESTRE_INICIAL, id: '2027-1', ano: 2027, periodo: 1, status: 'rascunho' }
    assert.equal(post({ acao: 'salvarSemestre', chave: 'prof123', semestre: rasc, idOriginal: null }).erro, 'Chave de administração inválida.')
    assert.equal(post({ acao: 'salvarSemestre', chave: 'adm123', semestre: rasc, idOriginal: null }).ok, true)
    const pub = post({ acao: 'carregar' }).dados
    assert.equal(pub.avaliacoes[0].nota, 9.5)
    assert.equal(pub.avaliacoes[0].sugestoes, undefined)
    assert.equal(pub.avaliacoes[0].emailProfessor, undefined) // e-mail do professor não é público
    assert.equal(post({ acao: 'carregar', chave: 'prof123' }).dados.avaliacoes[0].emailProfessor, 'luana@escola.com')
    assert.deepEqual(pub.semestres.map((s) => s.id), ['2026-2'])
    assert.equal(post({ acao: 'carregar', chave: 'prof123' }).dados.avaliacoes[0].sugestoes, 'Parabéns')
    assert.equal(post({ acao: 'carregar', chave: 'adm123' }).dados.semestres.length, 2)
})

test('publicar mantém no máximo 3 visíveis e arquiva o mais antigo', () => {
    const { ctx, post } = criarAmbiente()
    ctx.configurarPlanilha()
    const novo = (ano, periodo) => ({ ...ctx.SEMESTRE_INICIAL, id: `${ano}-${periodo}`, ano, periodo, status: 'rascunho' })
    for (const [a, p] of [[2027, 1], [2027, 2], [2028, 1]]) {
        post({ acao: 'salvarSemestre', chave: 'adm123', semestre: novo(a, p), idOriginal: null })
    }
    post({ acao: 'publicar', chave: 'adm123', id: '2027-1' })
    post({ acao: 'publicar', chave: 'adm123', id: '2027-2' })
    const r = post({ acao: 'publicar', chave: 'adm123', id: '2028-1' })
    assert.deepEqual(r.arquivadosAgora, ['2026-2'])
    const st = Object.fromEntries(post({ acao: 'carregar' }).dados.semestres.map((s) => [s.id, s.status]))
    assert.deepEqual(st, { '2026-2': 'arquivado', '2027-1': 'publicado', '2027-2': 'publicado', '2028-1': 'publicado' })
    // semestre arquivado não aceita novas avaliações
    assert.match(post({ acao: 'avaliar', chave: 'prof123', avaliacao: avaliacao() }).erro, /não está aberto/)
})

test('enviar ao líder: só coordenação, valida e-mail e registra o envio', () => {
    const { ctx, post, emails } = criarAmbiente()
    ctx.configurarPlanilha()
    const envio = { semestreId: '2026-2', grupoId: 'm1-safe-woman', para: 'lider@escola.com', assunto: 'Resultado', corpo: 'Nota 9,5' }
    assert.equal(post({ acao: 'enviar', chave: 'prof123', envio }).ok, false)
    assert.match(post({ acao: 'enviar', chave: 'adm123', envio: { ...envio, para: 'a@b.com, c@d.com' } }).erro, /inválido/)
    assert.equal(post({ acao: 'enviar', chave: 'adm123', envio }).ok, true)
    assert.equal(emails.length, 1)
    assert.equal(emails[0].to, 'lider@escola.com')
    assert.equal(post({ acao: 'carregar', chave: 'adm123' }).dados.envios.length, 1)
    assert.equal(post({ acao: 'carregar', chave: 'prof123' }).dados.envios.length, 0)
})

test('excluir só rascunho; ação desconhecida responde erro', () => {
    const { ctx, post } = criarAmbiente()
    ctx.configurarPlanilha()
    assert.match(post({ acao: 'excluirSemestre', chave: 'adm123', id: '2026-2' }).erro, /rascunhos/)
    assert.match(post({ acao: 'xyz' }).erro, /desconhecida/)
})

test('backend guarda só o primeiro nome, mesmo se receber o nome completo', () => {
    const { ctx, post } = criarAmbiente()
    ctx.configurarPlanilha()
    const sem = JSON.parse(JSON.stringify(ctx.SEMESTRE_INICIAL))
    sem.grupos[0].discentes = ['Maria Exemplo da Silva', 'João Teste Souza']
    post({ acao: 'salvarSemestre', chave: 'adm123', semestre: sem, idOriginal: '2026-2' })
    assert.deepEqual(post({ acao: 'carregar' }).dados.semestres[0].grupos[0].discentes, ['Maria', 'João'])
})
