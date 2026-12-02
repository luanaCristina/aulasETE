// ============================================================
// Migrações automáticas do banco.
// São rodadas toda vez que o servidor sobe. Cada migração tem um
// ID único; o banco guarda quais já rodaram para não repetir.
//
// Como adicionar uma migração no futuro:
//   1. Crie uma entrada em MIGRACOES com um id descritivo.
//   2. Implemente a função 'up(repo)'.
//   3. Faça deploy — ela roda uma única vez, automaticamente.
// ============================================================
import { CRITERIOS_PADRAO } from '../../js/dados-iniciais.js'

// IDs dos critérios exigidos em cada banco com seus textos e grupos canônicos
const CRITERIOS_CANONICOS = Object.fromEntries(CRITERIOS_PADRAO.map((c) => [c.id, c]))

// Verifica se um critério está desatualizado (texto ou grupo diferente do canônico)
function critDesatualizado(c) {
    const canon = CRITERIOS_CANONICOS[c.id]
    if (!canon) return false
    return c.texto !== canon.texto || c.grupo !== canon.grupo
}

// Verifica se um critério está faltando em um semestre
function critFaltando(criterios, id) {
    return !criterios.some((c) => c.id === id)
}

export const MIGRACOES = [
    {
        id: '2026-12-criterios-grupo-h-i-j',
        descricao: 'Adiciona critérios h (Modelo Lógico), i (Modelo Relacional) e j (Google Sites) com grupos em todos os semestres. Atualiza textos e grupos dos critérios existentes.',
        async up(repo) {
            const semestres = await repo.listarSemestres()
            let atualizados = 0
            for (const sem of semestres) {
                let mudou = false
                const criterios = [...(sem.criterios ?? [])]

                // 1. Atualiza textos e grupos dos critérios existentes que divergem do canônico
                criterios.forEach((c, i) => {
                    if (critDesatualizado(c)) {
                        const canon = CRITERIOS_CANONICOS[c.id]
                        criterios[i] = { ...c, texto: canon.texto, grupo: canon.grupo }
                        mudou = true
                    }
                })

                // 2. Adiciona critérios que ainda não existem
                for (const canon of CRITERIOS_PADRAO) {
                    if (critFaltando(criterios, canon.id)) {
                        criterios.push({ ...canon })
                        mudou = true
                    }
                }

                // 3. Ordena pelo id (a, b, c… h, i, j)
                criterios.sort((a, b) => a.id.localeCompare(b.id))

                if (mudou) {
                    await repo.salvarSemestre({ ...sem, criterios, atualizadoEm: new Date().toISOString() })
                    atualizados++
                }
            }
            return `${atualizados} semestre(s) atualizado(s).`
        },
    },
]

// Roda todas as migrações que ainda não foram aplicadas.
// Usa a coleção "migracoes" do próprio banco para registrar quais já rodaram.
export async function rodarMigracoes(repo) {
    const aplicadas = await repo.listarMigracoes?.() ?? []
    const ids = new Set(aplicadas.map((m) => m.id))
    const pendentes = MIGRACOES.filter((m) => !ids.has(m.id))

    if (!pendentes.length) {
        console.log('Migrações: nenhuma pendente.')
        return
    }

    for (const m of pendentes) {
        console.log(`Migração "${m.id}" iniciando…`)
        try {
            const resultado = await m.up(repo)
            await repo.registrarMigracao?.({ id: m.id, descricao: m.descricao, rodadoEm: new Date().toISOString() })
            console.log(`Migração "${m.id}" concluída: ${resultado}`)
        } catch (err) {
            console.error(`Migração "${m.id}" falhou:`, err.message)
            throw err
        }
    }
}
