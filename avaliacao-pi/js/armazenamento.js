// ============================================================
// Conversa com o servidor (avaliacao-pi/servidor). Os dados ficam no
// MongoDB; o navegador guarda só o "token" de acesso desta aba.
// ============================================================
import { URL_API } from './config.js'

const CHAVE_TOKEN = 'avaliacaoPI:token'
export const configurado = Boolean(URL_API)
const lerToken = () => sessionStorage.getItem(CHAVE_TOKEN) ?? ''
const guardarToken = (t) => (t ? sessionStorage.setItem(CHAVE_TOKEN, t) : sessionStorage.removeItem(CHAVE_TOKEN))

async function chamar(metodo, caminho, corpo) {
    if (!configurado) throw new Error('Servidor da avaliação não configurado.')
    let resp
    try {
        resp = await fetch(URL_API + caminho, {
            method: metodo,
            headers: { 'Content-Type': 'application/json', ...(lerToken() ? { Authorization: `Bearer ${lerToken()}` } : {}) },
            body: corpo === undefined ? undefined : JSON.stringify(corpo),
        })
    } catch {
        throw new Error('Não foi possível falar com o servidor. Verifique a internet (o servidor gratuito pode levar até 1 minuto para acordar).')
    }
    const dados = await resp.json().catch(() => ({}))
    if (!resp.ok) throw new Error(dados.erro || `Servidor respondeu HTTP ${resp.status}`)
    return dados
}

export const armazenamento = {
    async carregar() {
        const d = await chamar('GET', '/api/dados')
        // Token vencido ou código trocado: limpa para mostrar a tela de acesso de novo
        if (lerToken() && d.sessao.papel === 'visitante') guardarToken('')
        return d
    },
    async entrarProfessor(codigo) { const r = await chamar('POST', '/api/acesso', { codigo }); guardarToken(r.token); return r },
    async entrarCoordenacao(senha) { const r = await chamar('POST', '/api/login', { senha }); guardarToken(r.token); return r },
    sair() { guardarToken('') },
    async salvarAvaliacao(av) { return (await chamar('POST', '/api/avaliacoes', { avaliacao: av })).avaliacao },
    async salvarSemestre(sem, idOriginal) { return (await chamar('POST', '/api/semestres', { semestre: sem, idOriginal })).semestre },
    async publicarSemestre(id) { return (await chamar('POST', `/api/semestres/${encodeURIComponent(id)}/publicar`)).arquivadosAgora },
    async excluirSemestre(id) { await chamar('DELETE', `/api/semestres/${encodeURIComponent(id)}`) },
    async gerarCodigo(id) { return chamar('POST', `/api/semestres/${encodeURIComponent(id)}/codigo`) },
    // O e-mail abre no programa de e-mail de quem envia; o servidor guarda o registro com data e hora
    async enviarResultado(envio) { await chamar('POST', '/api/envios', { envio }); return { modo: 'mailto' } },
}
