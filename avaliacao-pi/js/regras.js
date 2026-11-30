// ============================================================
// Regras puras da Avaliação do PI (sem DOM e sem rede): testadas em tests/
// ============================================================

export const ESCALA = [
    { valor: 1, rotulo: 'Insuficiente' },
    { valor: 2, rotulo: 'Regular' },
    { valor: 3, rotulo: 'Bom' },
    { valor: 4, rotulo: 'Excelente' },
]
export const MAX_VISIVEIS = 3

export const rotuloEscala = (v) => ESCALA.find((e) => e.valor === v)?.rotulo ?? ''
export const ordemSemestre = (s) => s.ano * 10 + s.periodo
export const idSemestre = (ano, periodo) => `${ano}-${periodo}`
export const normalizarNome = (n) => String(n ?? '').trim().replace(/\s+/g, ' ')
const chaveNome = (n) => normalizarNome(n).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
// Privacidade: a página é pública e os discentes são menores de idade,
// então guardamos e mostramos SÓ o primeiro nome.
export const primeiroNome = (n) => normalizarNome(n).split(' ')[0] ?? ''
export const soPrimeiroNome = (sem) => ({
    ...sem,
    grupos: (sem.grupos ?? []).map((g) => ({ ...g, discentes: (g.discentes ?? []).map(primeiroNome).filter(Boolean) })),
})
export const mesmoNome = (a, b) => chaveNome(a) === chaveNome(b)

export const criteriosDoModulo = (sem, modulo) => sem.criterios.filter((c) => c.modulos.includes(Number(modulo)))
export const gruposDoModulo = (sem, modulo) => sem.grupos.filter((g) => g.modulo === Number(modulo))
export const moduloDoSemestre = (sem, numero) => sem.modulos.find((m) => m.numero === Number(numero))

// ---------- Avaliação ----------
export function validarAvaliacao(sem, av) {
    const erros = []
    const grupo = sem.grupos.find((g) => g.id === av.grupoId)
    if (!grupo) return ['Grupo não encontrado neste semestre.']
    if (!normalizarNome(av.professor)) erros.push('Informe o nome do professor(a).')
    for (const c of criteriosDoModulo(sem, grupo.modulo)) {
        const v = av.criterios?.[c.id]
        if (![1, 2, 3, 4].includes(v)) erros.push(`Escolha uma opção de 1 a 4 no item ${c.id}).`)
    }
    const nota = av.nota
    if (typeof nota !== 'number' || Number.isNaN(nota) || nota < 0 || nota > 10) erros.push('A nota deve ser um número de 0 a 10.')
    return erros
}

// Um professor tem UMA avaliação por grupo: enviar de novo substitui a anterior
export function salvarNaLista(lista, av) {
    const igual = (x) => x.semestreId === av.semestreId && x.grupoId === av.grupoId && chaveNome(x.professor) === chaveNome(av.professor)
    const sem = lista.filter((x) => !igual(x))
    return [...sem, { ...av, professor: normalizarNome(av.professor) }]
}

const media = (nums) => (nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null)
export const arred = (n, casas = 2) => (n === null ? null : Math.round(n * 10 ** casas) / 10 ** casas)

export function resumoGrupo(sem, grupo, avaliacoes) {
    const avs = avaliacoes.filter((a) => a.semestreId === sem.id && a.grupoId === grupo.id)
    const criterios = criteriosDoModulo(sem, grupo.modulo)
    const mediasCriterios = {}
    for (const c of criterios) mediasCriterios[c.id] = arred(media(avs.map((a) => a.criterios?.[c.id]).filter((v) => v)))
    const todas = avs.flatMap((a) => criterios.map((c) => a.criterios?.[c.id]).filter((v) => v))
    return {
        grupo,
        avaliacoes: avs.length,
        notaMedia: arred(media(avs.map((a) => a.nota))),
        mediaCriterios: arred(media(todas)),
        mediasCriterios,
        professores: avs.map((a) => ({ professor: a.professor, nota: a.nota })),
        sugestoes: avs.filter((a) => normalizarNome(a.sugestoes)).map((a) => ({ professor: a.professor, texto: a.sugestoes.trim() })),
    }
}

// Ranking: maior nota média primeiro; empate → maior média dos critérios → título.
// Empate total divide a posição (1º, 1º, 3º). Grupos sem avaliação ficam no fim, sem posição.
export function ranking(sem, avaliacoes, modulo = null) {
    const grupos = modulo ? gruposDoModulo(sem, modulo) : sem.grupos
    const resumos = grupos.map((g) => resumoGrupo(sem, g, avaliacoes))
    const com = resumos.filter((r) => r.avaliacoes > 0)
        .sort((a, b) => b.notaMedia - a.notaMedia || b.mediaCriterios - a.mediaCriterios || a.grupo.titulo.localeCompare(b.grupo.titulo))
    com.forEach((r, i) => {
        const ant = com[i - 1]
        r.posicao = ant && ant.notaMedia === r.notaMedia && ant.mediaCriterios === r.mediaCriterios ? ant.posicao : i + 1
    })
    const sem_ = resumos.filter((r) => r.avaliacoes === 0).sort((a, b) => a.grupo.titulo.localeCompare(b.grupo.titulo))
    sem_.forEach((r) => { r.posicao = null })
    return [...com, ...sem_]
}

// ---------- Semestres: publicar e arquivar ----------
export const visiveis = (semestres) => semestres.filter((s) => s.status === 'publicado').sort((a, b) => ordemSemestre(b) - ordemSemestre(a))
export const arquivados = (semestres) => semestres.filter((s) => s.status === 'arquivado').sort((a, b) => ordemSemestre(b) - ordemSemestre(a))
export const rascunhos = (semestres) => semestres.filter((s) => s.status === 'rascunho').sort((a, b) => ordemSemestre(b) - ordemSemestre(a))

// Publica um semestre. Se passar de 3 visíveis, os mais antigos vão para "arquivado".
export function publicar(semestres, id, agora = new Date()) {
    if (!semestres.some((s) => s.id === id)) throw new Error('Semestre não encontrado.')
    let lista = semestres.map((s) => (s.id === id ? { ...s, status: 'publicado', publicadoEm: agora.toISOString() } : s))
    const pub = visiveis(lista)
    const sobra = pub.slice(MAX_VISIVEIS).map((s) => s.id)
    lista = lista.map((s) => (sobra.includes(s.id) ? { ...s, status: 'arquivado', arquivadoEm: agora.toISOString() } : s))
    return { semestres: lista, arquivadosAgora: sobra }
}

// idOriginal: id do semestre que está sendo editado (null quando é novo)
export function validarSemestre(sem, todos = [], idOriginal = null) {
    const erros = []
    if (!Number.isInteger(sem.ano) || sem.ano < 2000 || sem.ano > 2100) erros.push('Ano inválido.')
    if (![1, 2].includes(sem.periodo)) erros.push('O semestre deve ser 1 ou 2.')
    if (!normalizarNome(sem.titulo)) erros.push('Informe o título da avaliação.')
    if (sem.id !== idOriginal && todos.some((s) => s.id === sem.id)) erros.push(`Já existe o semestre ${sem.id}.`)
    if (!sem.professores.length) erros.push('Informe pelo menos um professor(a).')
    if (!sem.modulos.length) erros.push('Informe pelo menos um módulo.')
    if (!sem.criterios.length) erros.push('Informe pelo menos um critério.')
    const idsCrit = sem.criterios.map((c) => c.id)
    if (new Set(idsCrit).size !== idsCrit.length) erros.push('Há critérios com a mesma letra.')
    sem.criterios.forEach((c) => {
        if (!normalizarNome(c.texto)) erros.push(`O critério ${c.id}) está sem texto.`)
        if (!c.modulos.length) erros.push(`O critério ${c.id}) não está marcado para nenhum módulo.`)
    })
    const numeros = sem.modulos.map((m) => m.numero)
    sem.grupos.forEach((g, i) => {
        if (!normalizarNome(g.titulo)) erros.push(`Grupo ${i + 1}: informe o título do PI.`)
        if (!numeros.includes(g.modulo)) erros.push(`Grupo "${g.titulo || i + 1}": módulo ${g.modulo} não existe neste semestre.`)
        if (!g.discentes.length) erros.push(`Grupo "${g.titulo || i + 1}": informe os discentes.`)
        if (g.lider?.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(g.lider.email)) erros.push(`Grupo "${g.titulo}": e-mail do líder inválido.`)
    })
    const idsGrupo = sem.grupos.map((g) => g.id)
    if (new Set(idsGrupo).size !== idsGrupo.length) erros.push('Há grupos repetidos (mesmo título no mesmo módulo).')
    return erros
}

export function idGrupo(modulo, titulo) {
    return `m${modulo}-` + String(titulo).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

// Novo semestre (rascunho) copiando critérios, módulos e professores
export function novoSemestreAPartirDe(base, ano, periodo, copiarGrupos = false) {
    const nomePeriodo = periodo === 1 ? 'primeiro' : 'segundo'
    return {
        id: idSemestre(ano, periodo), ano, periodo,
        titulo: `Avaliação ${nomePeriodo} semestre ${ano}`,
        status: 'rascunho',
        professores: [...base.professores],
        criterios: base.criterios.map((c) => ({ ...c, modulos: [...c.modulos] })),
        modulos: base.modulos.map((m) => ({ ...m })),
        grupos: copiarGrupos ? base.grupos.map((g) => ({ ...g, discentes: [...g.discentes], lider: { ...g.lider } })) : [],
    }
}

// ---------- Mensagem para o líder ----------
export function mensagemLider(sem, resumo, posicao, total) {
    const g = resumo.grupo
    const mod = moduloDoSemestre(sem, g.modulo)
    const linhas = criteriosDoModulo(sem, g.modulo).map((c) => {
        const m = resumo.mediasCriterios[c.id]
        const texto = m === null ? 'sem avaliação' : `${m.toLocaleString('pt-BR')} de 4${Number.isInteger(m) ? ` (${rotuloEscala(m)})` : ''}`
        return `  ${c.id}) ${c.texto}\n     Média: ${texto}`
    })
    const sugest = resumo.sugestoes.length
        ? resumo.sugestoes.map((s) => `  • ${s.professor}: ${s.texto}`).join('\n')
        : '  (sem sugestões registradas)'
    const nota = resumo.notaMedia === null ? '—' : resumo.notaMedia.toLocaleString('pt-BR')
    const lider = normalizarNome(g.lider?.nome)
    return {
        assunto: `Resultado do PI — ${g.titulo} (${sem.titulo})`,
        corpo: `Olá${lider ? ', ' + lider : ''}!

Segue o resultado da avaliação do Projeto Integrador do grupo ${g.titulo} (${mod?.turma ?? g.turma}, Módulo ${g.modulo}).

Nota final (média dos professores): ${nota}
Classificação no módulo: ${posicao ? `${posicao}º lugar entre ${total} grupos avaliados` : 'sem classificação'}
Avaliações recebidas: ${resumo.avaliacoes}

Critérios (1 Insuficiente · 2 Regular · 3 Bom · 4 Excelente):
${linhas.join('\n')}

Sugestões e anotações dos professores:
${sugest}

Discentes: ${g.discentes.join(', ')}

Parabéns pelo trabalho! Qualquer dúvida, procure os professores.
${sem.professores.join(', ')}
ETE Pernambuco — Desenvolvimento de Sistemas`,
    }
}

export const urlMailto = (para, assunto, corpo) =>
    `mailto:${encodeURIComponent(para)}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`
