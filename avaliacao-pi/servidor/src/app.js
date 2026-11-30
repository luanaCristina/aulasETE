// ============================================================
// API da Avaliação do PI (Express). As regras de negócio são as
// MESMAS do site: importamos ../../js/regras.js.
//
// Quem pode o quê:
//   visitante (sem login) → vê semestres publicados/arquivados e notas
//                           (sem sugestões, sem e-mails, sem códigos)
//   professor (código de acesso do semestre) → avalia aquele semestre
//                           e vê as sugestões
//   coordenação (senha) → cria, edita, publica, gera códigos e envia
// ============================================================
import express from 'express'
import cors from 'cors'
import {
    validarAvaliacao, validarSemestre, publicar, soPrimeiroNome, atualizarTextos, normalizarNome, normalizarEmail,
    emailValido, idSemestre,
} from '../../js/regras.js'
import { SEMESTRE_INICIAL } from '../../js/dados-iniciais.js'
import { senhaConfere, gerarCodigo, normalizarCodigo, versaoCodigo, criarToken, lerToken, criarLimitador } from './seguranca.js'

export function criarApp({ repo, senhaAdmin, segredo, emailAdmin = '', origens = [], agora = () => new Date() }) {
    if (!segredo || segredo.length < 16) throw new Error('TOKEN_SEGREDO precisa ter pelo menos 16 caracteres.')
    const app = express()
    app.set('trust proxy', 1) // Render e outros serviços ficam atrás de um proxy
    app.use(cors({ origin: origens.length ? origens : false }))
    app.use(express.json({ limit: '1mb' }))
    const limitador = criarLimitador()
    const agoraIso = () => agora().toISOString()
    const limpar = (s) => atualizarTextos(soPrimeiroNome(s))

    // ---------- Quem está chamando? ----------
    async function sessao(req) {
        const t = lerToken((req.get('authorization') ?? '').replace(/^Bearer /, ''), segredo, agora().getTime())
        if (!t) return { papel: 'visitante' }
        // O e-mail da coordenação só vai para quem entrou com a senha (usado na aba Notas por Projeto)
        if (t.p === 'admin') return { papel: 'admin', emailCoordenacao: normalizarEmail(emailAdmin) }
        if (t.p === 'professor') {
            const s = await repo.obterSemestre(t.s)
            // Código trocado ou semestre fechado → o acesso antigo deixa de valer
            if (s?.status === 'publicado' && s.codigoAcesso && versaoCodigo(s.codigoAcesso) === t.v) return { papel: 'professor', semestreId: t.s }
        }
        return { papel: 'visitante' }
    }
    const exigirAdmin = async (req, res, next) => {
        req.sessao = await sessao(req)
        if (req.sessao.papel !== 'admin') return res.status(401).json({ erro: 'Entre com a senha da coordenação.' })
        next()
    }
    const erro = (res, status, msg) => res.status(status).json({ erro: msg })
    const tentativa = (req, res) => {
        if (limitador.bloqueado(req.ip)) { erro(res, 429, 'Muitas tentativas erradas. Espere 15 minutos.'); return false }
        return true
    }

    app.get('/api/saude', (req, res) => res.json({ ok: true, banco: repo.tipo, hora: agoraIso() }))

    // ---------- Login ----------
    app.post('/api/login', (req, res) => {
        if (!tentativa(req, res)) return
        if (!senhaConfere(req.body?.senha, senhaAdmin)) { limitador.errou(req.ip); return erro(res, 401, 'Senha incorreta.') }
        limitador.acertou(req.ip)
        res.json({ token: criarToken({ p: 'admin' }, segredo, 12, agora().getTime()), papel: 'admin' })
    })

    app.post('/api/acesso', async (req, res) => {
        if (!tentativa(req, res)) return
        const codigo = normalizarCodigo(req.body?.codigo)
        const sem = (await repo.listarSemestres()).find((s) => s.codigoAcesso && normalizarCodigo(s.codigoAcesso) === codigo)
        if (!codigo || !sem) { limitador.errou(req.ip); return erro(res, 401, 'Código de acesso inválido.') }
        if (sem.status !== 'publicado') return erro(res, 403, 'Este semestre não está aberto para avaliação.')
        limitador.acertou(req.ip)
        res.json({ token: criarToken({ p: 'professor', s: sem.id, v: versaoCodigo(sem.codigoAcesso) }, segredo, 12, agora().getTime()), papel: 'professor', semestreId: sem.id })
    })

    app.get('/api/sessao', async (req, res) => res.json(await sessao(req)))

    // ---------- Leitura (o que cada um pode ver) ----------
    app.get('/api/dados', async (req, res) => {
        const s = await sessao(req)
        const admin = s.papel === 'admin'
        const professor = s.papel === 'professor'
        const semestres = (await repo.listarSemestres())
            .filter((x) => admin || x.status !== 'rascunho')
            .map((x) => { const c = limpar(x); if (!admin) delete c.codigoAcesso; return c })
        const avaliacoes = (await repo.listarAvaliacoes()).map((a) => {
            if (admin || professor) return a
            const { sugestoes, emailProfessor, ...publico } = a
            return publico
        })
        res.json({ sessao: s, semestres, avaliacoes, envios: admin ? await repo.listarEnvios() : [] })
    })

    // ---------- Avaliar (professor do semestre ou coordenação) ----------
    app.post('/api/avaliacoes', async (req, res) => {
        const s = await sessao(req)
        const av = req.body?.avaliacao ?? {}
        if (s.papel === 'visitante') return erro(res, 401, 'Entre com o código de acesso do semestre.')
        if (s.papel === 'professor' && s.semestreId !== av.semestreId) return erro(res, 403, 'Seu código de acesso é de outro semestre.')
        const sem = await repo.obterSemestre(av.semestreId)
        if (!sem || sem.status !== 'publicado') return erro(res, 403, 'Este semestre não está aberto para avaliação.')
        const limpo = {
            semestreId: sem.id,
            grupoId: String(av.grupoId ?? ''),
            professor: normalizarNome(av.professor),
            emailProfessor: normalizarEmail(av.emailProfessor),
            criterios: Object.fromEntries(Object.entries(av.criterios ?? {}).map(([k, v]) => [String(k), Number(v)])),
            nota: typeof av.nota === 'number' ? av.nota : NaN,
            sugestoes: String(av.sugestoes ?? '').slice(0, 5000),
        }
        const erros = validarAvaliacao(limpar(sem), limpo)
        if (erros.length) return res.status(400).json({ erro: erros.join(' '), erros })
        const momento = agoraIso()
        const salva = await repo.salvarAvaliacao({ ...limpo, criadoEm: momento, atualizadoEm: momento })
        res.json({ avaliacao: salva })
    })

    // ---------- Coordenação ----------
    app.post('/api/semestres', exigirAdmin, async (req, res) => {
        const idOriginal = req.body?.idOriginal ?? null
        const todos = (await repo.listarSemestres()).map(limpar)
        const antigo = idOriginal ? todos.find((x) => x.id === idOriginal) : null
        if (idOriginal && !antigo) return erro(res, 404, 'Semestre não encontrado.')
        const recebido = req.body?.semestre ?? {}
        const sem = limpar({
            ...recebido,
            id: idSemestre(Number(recebido.ano), Number(recebido.periodo)),
            ano: Number(recebido.ano),
            periodo: Number(recebido.periodo),
            professores: recebido.professores ?? [], criterios: recebido.criterios ?? [], modulos: recebido.modulos ?? [], grupos: recebido.grupos ?? [],
        })
        const erros = validarSemestre(sem, todos, idOriginal)
        if (erros.length) return res.status(400).json({ erro: erros.join(' '), erros })
        const momento = agoraIso()
        const final = {
            ...sem,
            status: antigo?.status ?? 'rascunho',
            publicadoEm: antigo?.publicadoEm, arquivadoEm: antigo?.arquivadoEm,
            criadoEm: antigo?.criadoEm ?? momento,
            atualizadoEm: momento,
            // Toda avaliação nova já nasce com o seu código de acesso
            codigoAcesso: antigo?.codigoAcesso && antigo.id === sem.id ? antigo.codigoAcesso : gerarCodigo(sem.id),
            codigoGeradoEm: antigo?.codigoAcesso && antigo.id === sem.id ? antigo.codigoGeradoEm : momento,
        }
        if (idOriginal && idOriginal !== final.id) { await repo.excluirSemestre(idOriginal); await repo.renomearSemestre(idOriginal, final.id) }
        await repo.salvarSemestre(final)
        res.json({ semestre: final })
    })

    app.post('/api/semestres/:id/publicar', exigirAdmin, async (req, res) => {
        const todos = await repo.listarSemestres()
        if (!todos.some((s) => s.id === req.params.id)) return erro(res, 404, 'Semestre não encontrado.')
        const { semestres, arquivadosAgora } = publicar(todos, req.params.id, agora())
        for (const s of semestres) {
            const antes = todos.find((x) => x.id === s.id)
            if (antes.status !== s.status || antes.publicadoEm !== s.publicadoEm) await repo.salvarSemestre({ ...s, atualizadoEm: agoraIso() })
        }
        res.json({ arquivadosAgora })
    })

    app.post('/api/semestres/:id/codigo', exigirAdmin, async (req, res) => {
        const s = await repo.obterSemestre(req.params.id)
        if (!s) return erro(res, 404, 'Semestre não encontrado.')
        const novo = { ...s, codigoAcesso: gerarCodigo(s.id), codigoGeradoEm: agoraIso(), atualizadoEm: agoraIso() }
        await repo.salvarSemestre(novo)
        res.json({ codigoAcesso: novo.codigoAcesso, codigoGeradoEm: novo.codigoGeradoEm })
    })

    app.delete('/api/semestres/:id', exigirAdmin, async (req, res) => {
        const s = await repo.obterSemestre(req.params.id)
        if (!s) return erro(res, 404, 'Semestre não encontrado.')
        if (s.status !== 'rascunho') return erro(res, 400, 'Só é possível excluir rascunhos.')
        await repo.excluirSemestre(s.id)
        res.json({ ok: true })
    })

    // O e-mail sai pelo programa de e-mail de quem envia (mailto); aqui só registramos
    app.post('/api/envios', exigirAdmin, async (req, res) => {
        const e = req.body?.envio ?? {}
        if (!emailValido(e.para)) return erro(res, 400, 'E-mail do líder inválido.')
        if (!String(e.assunto ?? '').trim() || !String(e.corpo ?? '').trim()) return erro(res, 400, 'Assunto e mensagem são obrigatórios.')
        const envio = { semestreId: String(e.semestreId), grupoId: String(e.grupoId), para: String(e.para).trim(), assunto: String(e.assunto).slice(0, 250), corpo: String(e.corpo).slice(0, 20000), modo: 'mailto', enviadoEm: agoraIso() }
        await repo.registrarEnvio(envio)
        res.json({ envio })
    })

    app.use((req, res) => erro(res, 404, 'Rota não encontrada.'))
    app.use((err, req, res, next) => {
        console.error(err)
        erro(res, err.type === 'entity.parse.failed' ? 400 : 500, err.type === 'entity.parse.failed' ? 'JSON inválido.' : 'Erro no servidor.')
    })
    return app
}

// Primeiro uso: grava o semestre 2026.2 (com código de acesso) se o banco estiver vazio
export async function semearSeVazio(repo, agora = new Date()) {
    if ((await repo.listarSemestres()).length) return false
    const momento = agora.toISOString()
    await repo.salvarSemestre({ ...structuredClone(SEMESTRE_INICIAL), criadoEm: momento, atualizadoEm: momento, publicadoEm: momento, codigoAcesso: gerarCodigo(SEMESTRE_INICIAL.id), codigoGeradoEm: momento })
    return true
}
