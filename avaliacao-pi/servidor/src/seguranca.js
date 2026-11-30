// ============================================================
// Segurança: senha da coordenação, código de acesso dos professores,
// "token" assinado (para não mandar a senha a cada clique) e limite
// de tentativas erradas (para dificultar quem tenta adivinhar).
// ============================================================
import { createHash, createHmac, randomInt, timingSafeEqual } from 'node:crypto'

const sha256 = (t) => createHash('sha256').update(String(t)).digest()

// Compara sem revelar pelo tempo de resposta quantas letras acertou.
// A senha é um e-mail, então ignora maiúsculas e espaços nas pontas.
export function senhaConfere(digitada, correta) {
    if (!correta) return false
    const a = sha256(String(digitada ?? '').trim().toLowerCase())
    const b = sha256(String(correta).trim().toLowerCase())
    return timingSafeEqual(a, b)
}

// Código de acesso: PI-2026-2-K7QM-X4TB (sem 0/O e 1/I/L, que confundem)
const ALFABETO = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export function gerarCodigo(semestreId) {
    const bloco = () => Array.from({ length: 4 }, () => ALFABETO[randomInt(ALFABETO.length)]).join('')
    return `PI-${semestreId}-${bloco()}-${bloco()}`
}
export const normalizarCodigo = (c) => String(c ?? '').trim().toUpperCase().replace(/\s+/g, '')
// "Versão" do código guardada no token: se a coordenação gerar um código novo,
// os tokens feitos com o código antigo deixam de valer.
export const versaoCodigo = (codigo) => sha256(normalizarCodigo(codigo)).toString('hex').slice(0, 12)

// ---------- Token assinado (parecido com um JWT, mas sem biblioteca) ----------
const b64 = (s) => Buffer.from(s).toString('base64url')
export function criarToken(dados, segredo, horas = 12, agora = Date.now()) {
    const corpo = b64(JSON.stringify({ ...dados, exp: agora + horas * 3600_000 }))
    const assinatura = createHmac('sha256', segredo).update(corpo).digest('base64url')
    return `${corpo}.${assinatura}`
}
export function lerToken(token, segredo, agora = Date.now()) {
    if (typeof token !== 'string' || !token.includes('.')) return null
    const [corpo, assinatura] = token.split('.')
    const esperada = createHmac('sha256', segredo).update(corpo).digest('base64url')
    const a = Buffer.from(assinatura ?? '')
    const b = Buffer.from(esperada)
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null
    try {
        const dados = JSON.parse(Buffer.from(corpo, 'base64url').toString())
        return dados.exp > agora ? dados : null
    } catch {
        return null
    }
}

// ---------- Limite de tentativas erradas por IP ----------
export function criarLimitador({ maximo = 10, janelaMs = 15 * 60_000 } = {}) {
    const erros = new Map()
    const limpar = (ip, agora) => {
        const lista = (erros.get(ip) ?? []).filter((t) => agora - t < janelaMs)
        erros.set(ip, lista)
        return lista
    }
    return {
        bloqueado: (ip, agora = Date.now()) => limpar(ip, agora).length >= maximo,
        errou: (ip, agora = Date.now()) => { limpar(ip, agora).push(agora) },
        acertou: (ip) => { erros.delete(ip) },
    }
}
