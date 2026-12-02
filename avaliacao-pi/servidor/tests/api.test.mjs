// Testes da API com o banco em memória (sem MongoDB e sem internet): npm test
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { criarApp, semearSeVazio } from '../src/app.js'
import { repositorioMemoria } from '../src/repositorio.js'
import { criarToken, lerToken, gerarCodigo, senhaConfere } from '../src/seguranca.js'

const SENHA = 'coordenacao@exemplo.com'
const SEGREDO = 'segredo-de-teste-com-mais-de-16'
let servidor, base, repo
let relogio = new Date('2026-11-30T13:00:00.000Z')

before(async () => {
    repo = repositorioMemoria()
    await semearSeVazio(repo, relogio)
    const app = criarApp({ repo, senhaAdmin: SENHA, segredo: SEGREDO, emailAdmin: 'Coord@Escola.com', origens: ['https://luanacristina.github.io'], agora: () => relogio })
    await new Promise((ok) => { servidor = app.listen(0, ok) })
    base = `http://127.0.0.1:${servidor.address().port}`
})
after(() => servidor.close())

async function api(metodo, caminho, corpo, token) {
    const r = await fetch(base + caminho, {
        method: metodo,
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: corpo ? JSON.stringify(corpo) : undefined,
    })
    return { status: r.status, corpo: await r.json() }
}
const avaliacao = (extra = {}) => ({
    semestreId: '2026-2', grupoId: 'm1-safe-woman', professor: 'Ana', emailProfessor: 'ana@escola.com',
    criterios: { a: 4, b: 4, c: 3, d: 4, e: 4, h: 3, i: 3, j: 4 }, nota: 9.5, sugestoes: 'Muito bom', ...extra,
})
async function tokenAdmin() { return (await api('POST', '/api/login', { senha: SENHA })).corpo.token }
async function codigoDoSemestre(id = '2026-2') {
    const dados = (await api('GET', '/api/dados', null, await tokenAdmin())).corpo
    return dados.semestres.find((s) => s.id === id).codigoAcesso
}

test('segurança: token assinado expira e não aceita alteração', () => {
    const t = criarToken({ p: 'admin' }, SEGREDO, 1, 0)
    assert.equal(lerToken(t, SEGREDO, 1000).p, 'admin')
    assert.equal(lerToken(t, SEGREDO, 2 * 3600_000), null)          // expirou
    assert.equal(lerToken(t, 'outro-segredo-qualquer-aqui', 1000), null)
    const [corpo, ass] = t.split('.')
    const falso = Buffer.from(JSON.stringify({ p: 'admin', exp: 9e15 })).toString('base64url')
    assert.equal(lerToken(`${falso}.${ass}`, SEGREDO, 1000), null)  // corpo trocado
    assert.match(gerarCodigo('2026-2'), /^PI-2026-2-[A-Z2-9]{4}-[A-Z2-9]{4}$/)
    assert.equal(senhaConfere('  Coordenacao@Exemplo.com ', SENHA), true)
    assert.equal(senhaConfere('errada', SENHA), false)
})

test('primeiro uso grava 2026.2 publicado, com código e data de criação', async () => {
    const s = await repo.obterSemestre('2026-2')
    assert.equal(s.status, 'publicado')
    assert.equal(s.criadoEm, '2026-11-30T13:00:00.000Z')
    assert.match(s.codigoAcesso, /^PI-2026-2-/)
    assert.equal(s.criterios.find((c) => c.id === 'c').texto, 'Tem um array ou lista no código?')
})

test('visitante não vê código, sugestões, e-mails, rascunhos nem envios', async () => {
    const r = await api('GET', '/api/dados')
    assert.equal(r.status, 200)
    assert.equal(r.corpo.sessao.papel, 'visitante')
    assert.equal(r.corpo.semestres[0].codigoAcesso, undefined)
    assert.deepEqual(r.corpo.envios, [])
})

test('login da coordenação: senha certa entra, errada não', async () => {
    assert.equal((await api('POST', '/api/login', { senha: 'chute' })).status, 401)
    const ok = await api('POST', '/api/login', { senha: SENHA })
    assert.equal(ok.status, 200)
    const ses = (await api('GET', '/api/sessao', null, ok.corpo.token)).corpo
    assert.equal(ses.papel, 'admin')
    assert.equal(ses.emailCoordenacao, 'coord@escola.com') // só a coordenação recebe o e-mail
    assert.equal((await api('GET', '/api/sessao')).corpo.emailCoordenacao, undefined)
})

test('professor entra com o código, avalia e a data e hora são registradas', async () => {
    assert.equal((await api('POST', '/api/avaliacoes', { avaliacao: avaliacao() })).status, 401) // sem código
    assert.equal((await api('POST', '/api/acesso', { codigo: 'PI-2026-2-XXXX-YYYY' })).status, 401)
    const codigo = await codigoDoSemestre()
    const acesso = await api('POST', '/api/acesso', { codigo: ` ${codigo.toLowerCase()} ` }) // aceita minúsculas e espaços
    assert.equal(acesso.status, 200)
    assert.equal(acesso.corpo.semestreId, '2026-2')
    const r1 = await api('POST', '/api/avaliacoes', { avaliacao: avaliacao() }, acesso.corpo.token)
    assert.equal(r1.status, 200)
    assert.equal(r1.corpo.avaliacao.criadoEm, '2026-11-30T13:00:00.000Z')
    // reenviar: mantém a data do primeiro envio e atualiza a data da alteração
    relogio = new Date('2026-11-30T15:30:00.000Z')
    const r2 = await api('POST', '/api/avaliacoes', { avaliacao: avaliacao({ nota: 8 }) }, acesso.corpo.token)
    assert.equal(r2.corpo.avaliacao.criadoEm, '2026-11-30T13:00:00.000Z')
    assert.equal(r2.corpo.avaliacao.atualizadoEm, '2026-11-30T15:30:00.000Z')
    assert.equal((await repo.listarAvaliacoes()).length, 1)
    // o professor vê sugestões; o visitante não
    assert.equal((await api('GET', '/api/dados', null, acesso.corpo.token)).corpo.avaliacoes[0].sugestoes, 'Muito bom')
    const pub = (await api('GET', '/api/dados')).corpo.avaliacoes[0]
    assert.equal(pub.sugestoes, undefined)
    assert.equal(pub.emailProfessor, undefined)
    assert.equal(pub.nota, 8)
})

test('avaliação inválida é recusada pelo servidor', async () => {
    const t = (await api('POST', '/api/acesso', { codigo: await codigoDoSemestre() })).corpo.token
    const r = await api('POST', '/api/avaliacoes', { avaliacao: avaliacao({ emailProfessor: 'x', nota: 11, criterios: { a: 5 } }) }, t)
    assert.equal(r.status, 400)
    assert.ok(r.corpo.erros.some((e) => e.includes('e-mail')))
    assert.ok(r.corpo.erros.some((e) => e.includes('0 a 10')))
})

test('professor não cria semestre; só a coordenação', async () => {
    const t = (await api('POST', '/api/acesso', { codigo: await codigoDoSemestre() })).corpo.token
    const novo = { ...(await repo.obterSemestre('2026-2')), ano: 2027, periodo: 1, titulo: 'Avaliação primeiro semestre 2027' }
    assert.equal((await api('POST', '/api/semestres', { semestre: novo, idOriginal: null }, t)).status, 401)
    assert.equal((await api('POST', '/api/semestres', { semestre: novo, idOriginal: null })).status, 401)
})

test('coordenação cria semestre: nasce rascunho, com código próprio e data de criação', async () => {
    relogio = new Date('2027-01-10T09:00:00.000Z')
    const adm = await tokenAdmin()
    const base_ = await repo.obterSemestre('2026-2')
    const novo = { ...base_, ano: 2027, periodo: 1, titulo: 'Avaliação primeiro semestre 2027', status: 'publicado', codigoAcesso: 'PI-HACK' }
    novo.grupos = [{ ...base_.grupos[0], discentes: ['Maria Exemplo da Silva'] }]
    const r = await api('POST', '/api/semestres', { semestre: novo, idOriginal: null }, adm)
    assert.equal(r.status, 200)
    assert.equal(r.corpo.semestre.status, 'rascunho')           // não dá para publicar pelo "salvar"
    assert.equal(r.corpo.semestre.criadoEm, '2027-01-10T09:00:00.000Z')
    assert.match(r.corpo.semestre.codigoAcesso, /^PI-2027-1-/)   // ignora o código enviado
    assert.deepEqual(r.corpo.semestre.grupos[0].discentes, ['Maria']) // só o primeiro nome
    // código de rascunho não abre avaliação
    assert.equal((await api('POST', '/api/acesso', { codigo: r.corpo.semestre.codigoAcesso })).status, 403)
    // editar mantém o código e a data de criação
    relogio = new Date('2027-01-11T09:00:00.000Z') // 24 h depois: o login de 12 h já venceu
    assert.equal((await api('GET', '/api/sessao', null, adm)).corpo.papel, 'visitante')
    const e = await api('POST', '/api/semestres', { semestre: { ...r.corpo.semestre, titulo: 'Avaliação 2027.1' }, idOriginal: '2027-1' }, await tokenAdmin())
    assert.equal(e.corpo.semestre.codigoAcesso, r.corpo.semestre.codigoAcesso)
    assert.equal(e.corpo.semestre.criadoEm, '2027-01-10T09:00:00.000Z')
    assert.equal(e.corpo.semestre.atualizadoEm, '2027-01-11T09:00:00.000Z')
    // rascunho fica escondido de quem não é coordenação
    assert.ok(!(await api('GET', '/api/dados')).corpo.semestres.some((s) => s.id === '2027-1'))
})

test('gerar novo código derruba os acessos feitos com o código antigo', async () => {
    const adm = await tokenAdmin()
    const antigo = (await api('POST', '/api/acesso', { codigo: await codigoDoSemestre() })).corpo.token
    const r = await api('POST', '/api/semestres/2026-2/codigo', null, adm)
    assert.equal(r.status, 200)
    assert.equal((await api('GET', '/api/sessao', null, antigo)).corpo.papel, 'visitante')
    assert.equal((await api('POST', '/api/avaliacoes', { avaliacao: avaliacao() }, antigo)).status, 401)
    assert.equal((await api('POST', '/api/acesso', { codigo: r.corpo.codigoAcesso })).status, 200)
})

test('publicar respeita os 3 visíveis e arquiva o mais antigo; arquivado fecha a avaliação', async () => {
    const adm = await tokenAdmin()
    const base_ = await repo.obterSemestre('2026-2')
    for (const [ano, periodo] of [[2027, 2], [2028, 1]]) {
        await api('POST', '/api/semestres', { semestre: { ...base_, ano, periodo, titulo: `Avaliação ${ano}.${periodo}` }, idOriginal: null }, adm)
    }
    const codigo = await codigoDoSemestre()
    for (const id of ['2027-1', '2027-2']) assert.deepEqual((await api('POST', `/api/semestres/${id}/publicar`, null, adm)).corpo.arquivadosAgora, [])
    assert.deepEqual((await api('POST', '/api/semestres/2028-1/publicar', null, adm)).corpo.arquivadosAgora, ['2026-2'])
    assert.equal((await repo.obterSemestre('2026-2')).status, 'arquivado')
    assert.equal((await api('POST', '/api/acesso', { codigo })).status, 403)
})

test('excluir só rascunho; envio ao líder registrado com data e hora', async () => {
    relogio = new Date('2027-02-01T18:45:00.000Z')
    const adm = await tokenAdmin()
    assert.equal((await api('DELETE', '/api/semestres/2027-1', null, adm)).status, 400)
    const envio = { semestreId: '2027-1', grupoId: 'm1-safe-woman', para: 'lider@escola.com', assunto: 'Resultado', corpo: 'Nota 9' }
    assert.equal((await api('POST', '/api/envios', { envio })).status, 401)
    assert.equal((await api('POST', '/api/envios', { envio: { ...envio, para: 'x' } }, adm)).status, 400)
    const r = await api('POST', '/api/envios', { envio }, adm)
    assert.equal(r.corpo.envio.enviadoEm, '2027-02-01T18:45:00.000Z')
    assert.equal((await api('GET', '/api/dados', null, adm)).corpo.envios.length, 1)
})

test('CORS só libera o site configurado', async () => {
    const ok = await fetch(base + '/api/saude', { headers: { Origin: 'https://luanacristina.github.io' } })
    assert.equal(ok.headers.get('access-control-allow-origin'), 'https://luanacristina.github.io')
    const nao = await fetch(base + '/api/saude', { headers: { Origin: 'https://site-estranho.com' } })
    assert.equal(nao.headers.get('access-control-allow-origin'), null)
})

test('muitas senhas erradas bloqueiam por 15 minutos', async () => {
    for (let i = 0; i < 10; i++) await api('POST', '/api/login', { senha: 'chute' + i })
    assert.equal((await api('POST', '/api/login', { senha: SENHA })).status, 429)
})

test('migração: adiciona h/i/j e grupos em semestre antigo sem republicar', async () => {
    // Semestre sem h, i, j (simula o banco antes da atualização)
    const { rodarMigracoes } = await import('../src/migracoes.js')
    const { repositorioMemoria } = await import('../src/repositorio.js')
    const { semearSeVazio } = await import('../src/app.js')
    const r = repositorioMemoria()
    await semearSeVazio(r, new Date('2026-11-01'))
    // Remove h, i, j e grupos dos critérios para simular banco antigo
    const semAntigo = (await r.listarSemestres())[0]
    const critSemHIJ = semAntigo.criterios.filter(c => !['h','i','j'].includes(c.id))
        .map(c => ({ ...c, grupo: undefined })) // sem campo 'grupo'
    await r.salvarSemestre({ ...semAntigo, criterios: critSemHIJ })

    const antes = (await r.listarSemestres())[0]
    assert.equal(antes.criterios.some(c => c.id === 'h'), false)
    assert.equal(antes.criterios[0].grupo, undefined)

    // Roda migração
    const migs = await r.listarMigracoes()
    assert.equal(migs.length, 0)
    await rodarMigracoes(r)

    const depois = (await r.listarSemestres())[0]
    assert.equal(depois.criterios.some(c => c.id === 'h'), true)
    assert.equal(depois.criterios.some(c => c.id === 'i'), true)
    assert.equal(depois.criterios.some(c => c.id === 'j'), true)
    assert.equal(depois.criterios.find(c => c.id === 'a').grupo, 'Lógica e PNT')
    assert.equal(depois.criterios.find(c => c.id === 'h').grupo, 'Banco de dados')
    assert.equal(depois.criterios.find(c => c.id === 'j').grupo, 'PI')

    // Rodar de novo NÃO duplica
    await rodarMigracoes(r)
    const terceiro = (await r.listarSemestres())[0]
    assert.equal(terceiro.criterios.length, depois.criterios.length)
    assert.equal((await r.listarMigracoes()).length, 1) // gravada apenas uma vez
})
