// Ponto de entrada: lê o .env, conecta no banco e sobe a API.
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'
import { criarApp, semearSeVazio } from './app.js'
import { repositorioMongo, repositorioMemoria } from './repositorio.js'
import { rodarMigracoes } from './migracoes.js'

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)), quiet: true })

const faltando = ['ADMIN_SENHA', 'TOKEN_SEGREDO'].filter((k) => !process.env[k])
if (faltando.length) {
    console.error(`Faltam variáveis no .env: ${faltando.join(', ')}. Veja servidor/README.md.`)
    process.exit(1)
}

const usarMemoria = process.env.BANCO === 'memoria'
if (!usarMemoria && !process.env.DATABASE_URL) {
    console.error('Falta DATABASE_URL no .env (ou use BANCO=memoria para testar sem banco). Veja servidor/README.md.')
    process.exit(1)
}

const repo = usarMemoria ? repositorioMemoria() : await repositorioMongo(process.env.DATABASE_URL, process.env.DB_NAME || 'avaliacao_pi_v2')
if (await semearSeVazio(repo)) console.log('Banco vazio: semestre 2026.2 criado.')
await rodarMigracoes(repo)

const app = criarApp({
    repo,
    senhaAdmin: process.env.ADMIN_SENHA,
    emailAdmin: process.env.ADMIN_EMAIL ?? '',
    segredo: process.env.TOKEN_SEGREDO,
    origens: (process.env.ORIGENS_PERMITIDAS ?? '').split(',').map((o) => o.trim()).filter(Boolean),
})
const porta = Number(process.env.PORT) || 3333
app.listen(porta, () => console.log(`API da Avaliação do PI em http://localhost:${porta} (banco: ${repo.tipo} ${repo.nomeBanco})`))
