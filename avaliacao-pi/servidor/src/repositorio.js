// ============================================================
// Onde os dados ficam: MongoDB (de verdade) ou memória (para testes
// e para estudar sem banco). As duas versões têm as mesmas funções.
//
// Banco: DB_NAME (padrão "avaliacao_pi"). Coleções ("tabelas"):
//   semestres  → um documento por semestre (_id = "2026-2")
//   avaliacoes → uma avaliação por professor, grupo e semestre
//   envios     → histórico das mensagens enviadas aos líderes
// ============================================================
import { MongoClient } from 'mongodb'

const semId = ({ _id, ...resto }) => resto

export async function repositorioMongo(url, nomeBanco = 'avaliacao_pi') {
    const cliente = new MongoClient(url, { serverSelectionTimeoutMS: 15000 })
    await cliente.connect()
    const db = cliente.db(nomeBanco)
    const semestres = db.collection('semestres')
    const avaliacoes = db.collection('avaliacoes')
    const envios = db.collection('envios')
    // Garante uma avaliação por professor (e-mail) em cada grupo de cada semestre
    await avaliacoes.createIndex({ semestreId: 1, grupoId: 1, emailProfessor: 1 }, { unique: true, name: 'uma_por_professor' })
    await envios.createIndex({ semestreId: 1, enviadoEm: -1 })
    const migracoes = db.collection('migracoes')

    return {
        tipo: 'mongodb',
        nomeBanco,
        async listarSemestres() { return (await semestres.find().toArray()).map(semId) },
        async obterSemestre(id) { const d = await semestres.findOne({ _id: id }); return d ? semId(d) : null },
        async salvarSemestre(s) { await semestres.replaceOne({ _id: s.id }, { _id: s.id, ...s }, { upsert: true }) },
        async excluirSemestre(id) { await semestres.deleteOne({ _id: id }) },
        async renomearSemestre(de, para) { await avaliacoes.updateMany({ semestreId: de }, { $set: { semestreId: para } }); await envios.updateMany({ semestreId: de }, { $set: { semestreId: para } }) },
        async listarAvaliacoes() { return (await avaliacoes.find().toArray()).map(semId) },
        async salvarAvaliacao(av) {
            const filtro = { semestreId: av.semestreId, grupoId: av.grupoId, emailProfessor: av.emailProfessor }
            const { criadoEm, ...resto } = av
            await avaliacoes.updateOne(filtro, { $set: resto, $setOnInsert: { criadoEm } }, { upsert: true })
            return semId(await avaliacoes.findOne(filtro))
        },
        async listarEnvios() { return (await envios.find().sort({ enviadoEm: -1 }).toArray()).map(semId) },
        async registrarEnvio(e) { await envios.insertOne({ ...e }) },
        async listarMigracoes() { return migracoes.find().toArray() },
        async registrarMigracao(m) { await migracoes.insertOne(m) },
        async fechar() { await cliente.close() },
    }
}

export function repositorioMemoria() {
    let semestres = []
    let avaliacoes = []
    const envios = []
    const migMemoria = []
    const copia = (x) => structuredClone(x)
    const mesma = (a, b) => a.semestreId === b.semestreId && a.grupoId === b.grupoId && a.emailProfessor === b.emailProfessor
    return {
        tipo: 'memoria',
        nomeBanco: '(memória)',
        async listarSemestres() { return copia(semestres) },
        async obterSemestre(id) { const s = semestres.find((x) => x.id === id); return s ? copia(s) : null },
        async salvarSemestre(s) { semestres = [...semestres.filter((x) => x.id !== s.id), copia(s)] },
        async excluirSemestre(id) { semestres = semestres.filter((x) => x.id !== id) },
        async renomearSemestre(de, para) { for (const l of [avaliacoes, envios]) l.forEach((x) => { if (x.semestreId === de) x.semestreId = para }) },
        async listarAvaliacoes() { return copia(avaliacoes) },
        async salvarAvaliacao(av) {
            const antiga = avaliacoes.find((x) => mesma(x, av))
            const nova = { ...av, criadoEm: antiga?.criadoEm ?? av.criadoEm }
            avaliacoes = [...avaliacoes.filter((x) => !mesma(x, av)), nova]
            return copia(nova)
        },
        async listarEnvios() { return copia(envios).sort((a, b) => b.enviadoEm.localeCompare(a.enviadoEm)) },
        async registrarEnvio(e) { envios.push(copia(e)) },
        async listarMigracoes() { return copia(migMemoria) },
        async registrarMigracao(m) { migMemoria.push(copia(m)) },
        async fechar() {},
    }
}
