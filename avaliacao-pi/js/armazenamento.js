// ============================================================
// Onde os dados ficam guardados.
// As duas versões têm as mesmas funções, então a tela não precisa
// saber se está no modo local ou no compartilhado.
// ============================================================
import { URL_API } from './config.js'
import { SEMESTRE_INICIAL } from './dados-iniciais.js'
import { publicar, salvarNaLista, soPrimeiroNome } from './regras.js'

const CHAVE_LOCAL = 'avaliacaoPI:v1'
const CHAVE_SESSAO = 'avaliacaoPI:chave'

export const lerChave = () => sessionStorage.getItem(CHAVE_SESSAO) ?? ''
export const guardarChave = (c) => (c ? sessionStorage.setItem(CHAVE_SESSAO, c) : sessionStorage.removeItem(CHAVE_SESSAO))

// ---------------- MODO LOCAL (localStorage) ----------------
function lerLocal() {
    try {
        const d = JSON.parse(localStorage.getItem(CHAVE_LOCAL))
        // soPrimeiroNome também limpa dados salvos antes desta regra existir
        if (d && Array.isArray(d.semestres)) return { avaliacoes: [], envios: [], ...d, semestres: d.semestres.map(soPrimeiroNome) }
    } catch { /* dado corrompido: recomeça */ }
    return { semestres: [structuredClone(SEMESTRE_INICIAL)], avaliacoes: [], envios: [] }
}
const gravarLocal = (d) => localStorage.setItem(CHAVE_LOCAL, JSON.stringify(d))

const local = {
    modo: 'local',
    async carregar() { const d = lerLocal(); gravarLocal(d); return d },
    async salvarAvaliacao(av) {
        const d = lerLocal()
        d.avaliacoes = salvarNaLista(d.avaliacoes, { ...av, atualizadoEm: new Date().toISOString() })
        gravarLocal(d)
    },
    async salvarSemestre(sem, idOriginal) {
        const d = lerLocal()
        const antigo = d.semestres.find((s) => s.id === idOriginal)
        d.semestres = d.semestres.filter((s) => s.id !== idOriginal)
        d.semestres.push(soPrimeiroNome({ ...sem, status: antigo?.status ?? sem.status ?? 'rascunho' }))
        // Se o id mudou (ano/semestre editados), as avaliações acompanham
        if (idOriginal && idOriginal !== sem.id) d.avaliacoes.forEach((a) => { if (a.semestreId === idOriginal) a.semestreId = sem.id })
        gravarLocal(d)
    },
    async publicarSemestre(id) {
        const d = lerLocal()
        const r = publicar(d.semestres, id)
        d.semestres = r.semestres
        gravarLocal(d)
        return r.arquivadosAgora
    },
    async excluirSemestre(id) {
        const d = lerLocal()
        const s = d.semestres.find((x) => x.id === id)
        if (s?.status !== 'rascunho') throw new Error('Só é possível excluir rascunhos.')
        d.semestres = d.semestres.filter((x) => x.id !== id)
        gravarLocal(d)
    },
    // No modo local não há servidor de e-mail: a tela abre o programa de e-mail (mailto)
    async enviarResultado(envio) {
        const d = lerLocal()
        d.envios.push({ ...envio, modo: 'mailto', enviadoEm: new Date().toISOString() })
        gravarLocal(d)
        return { modo: 'mailto' }
    },
    async importar(dados) {
        if (!Array.isArray(dados?.semestres)) throw new Error('Arquivo inválido: falta a lista "semestres".')
        gravarLocal({ semestres: dados.semestres.map(soPrimeiroNome), avaliacoes: dados.avaliacoes ?? [], envios: dados.envios ?? [] })
    },
}

// ---------------- MODO COMPARTILHADO (Google Apps Script) ----------------
// POST com Content-Type text/plain: é uma "requisição simples" do CORS,
// então o navegador não manda o preflight (que o Apps Script não responde).
async function chamar(acao, dados = {}) {
    const resp = await fetch(URL_API, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ acao, chave: lerChave(), ...dados }),
    })
    if (!resp.ok) throw new Error(`Servidor respondeu HTTP ${resp.status}`)
    const r = await resp.json()
    if (!r.ok) throw new Error(r.erro || 'Erro no servidor')
    return r
}

const compartilhado = {
    modo: 'compartilhado',
    async carregar() { return (await chamar('carregar')).dados },
    async salvarAvaliacao(av) { await chamar('avaliar', { avaliacao: av }) },
    async salvarSemestre(sem, idOriginal) { await chamar('salvarSemestre', { semestre: sem, idOriginal }) },
    async publicarSemestre(id) { return (await chamar('publicar', { id })).arquivadosAgora },
    async excluirSemestre(id) { await chamar('excluirSemestre', { id }) },
    async enviarResultado(envio) { await chamar('enviar', { envio }); return { modo: 'email' } },
    async importar() { throw new Error('No modo compartilhado, edite os dados direto na planilha.') },
}

export const armazenamento = URL_API ? compartilhado : local
