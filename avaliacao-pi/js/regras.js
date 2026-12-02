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
// Textos de critérios que mudaram: semestres antigos são atualizados ao carregar
const TEXTOS_NOVOS = {
    'Tem um array no código?': 'Tem um array ou lista no código?',
    'O CSS está refletindo as cores e o padrão do projeto PI?': 'O CSS está refletindo as cores e o padrão do projeto PI?', // sem mudança, mantém
}
export const atualizarTextos = (sem) => ({
    ...sem,
    criterios: (sem.criterios ?? []).map((c) => ({ ...c, texto: TEXTOS_NOVOS[c.texto] ?? c.texto })),
})
export const mesmoNome = (a, b) => chaveNome(a) === chaveNome(b)
export const emailValido = (e) => /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(String(e ?? '').trim())
export const normalizarEmail = (e) => String(e ?? '').trim().toLowerCase()

// Identifica o professor: pelo e-mail (quando existe) ou pelo nome.
// No modo compartilhado, quem não tem chave não recebe os e-mails: aí vale o nome.
export const chaveProfessor = (av) => (av.emailProfessor ? 'e:' + normalizarEmail(av.emailProfessor) : 'n:' + chaveNome(av.professor))
export const mesmoProfessor = (a, b) =>
    a.emailProfessor && b.emailProfessor ? normalizarEmail(a.emailProfessor) === normalizarEmail(b.emailProfessor) : mesmoNome(a.professor, b.professor)

export const criteriosDoModulo = (sem, modulo) => sem.criterios.filter((c) => c.modulos.includes(Number(modulo)))
export const gruposDoModulo = (sem, modulo) => sem.grupos.filter((g) => g.modulo === Number(modulo))
export const moduloDoSemestre = (sem, numero) => sem.modulos.find((m) => m.numero === Number(numero))

// ---------- Avaliação ----------
export function validarAvaliacao(sem, av) {
    const erros = []
    const grupo = sem.grupos.find((g) => g.id === av.grupoId)
    if (!grupo) return ['Grupo não encontrado neste semestre.']
    if (!normalizarNome(av.professor)) erros.push('Informe o nome do professor(a).')
    if (!emailValido(av.emailProfessor)) erros.push('Informe um e-mail válido do professor(a).')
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
    const igual = (x) => x.semestreId === av.semestreId && x.grupoId === av.grupoId && mesmoProfessor(x, av)
    const sem = lista.filter((x) => !igual(x))
    return [...sem, { ...av, professor: normalizarNome(av.professor), emailProfessor: normalizarEmail(av.emailProfessor) }]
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
        professores: avs.map((a) => ({ chave: chaveProfessor(a), professor: a.professor, email: a.emailProfessor ?? '', nota: a.nota, sugestoes: (a.sugestoes ?? '').trim(), enviadoEm: a.criadoEm ?? a.atualizadoEm ?? '', atualizadoEm: a.atualizadoEm ?? '' }))
            .sort((x, y) => x.professor.localeCompare(y.professor)),
        sugestoes: avs.filter((a) => normalizarNome(a.sugestoes)).map((a) => ({ professor: a.professor, texto: a.sugestoes.trim() })),
    }
}

// Professores que avaliaram neste semestre (para o filtro de seleção)
export function professoresDoSemestre(sem, avaliacoes) {
    const mapa = new Map()
    for (const a of avaliacoes.filter((x) => x.semestreId === sem.id)) {
        const k = chaveProfessor(a)
        if (!mapa.has(k)) mapa.set(k, { chave: k, nome: a.professor, email: a.emailProfessor ?? '' })
    }
    return [...mapa.values()].sort((a, b) => a.nome.localeCompare(b.nome))
}

// Média das notas só dos professores escolhidos (null = todos). Sem nenhum escolhido que avaliou → null.
export function mediaSelecionados(resumo, chaves = null) {
    const notas = resumo.professores.filter((p) => !chaves || chaves.includes(p.chave)).map((p) => p.nota)
    return arred(media(notas))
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
// chaves: professores escolhidos para entrar na mensagem (null = todos)
export function mensagemLider(sem, resumo, posicao, total, chaves = null) {
    const g = resumo.grupo
    const mod = moduloDoSemestre(sem, g.modulo)
    const linhas = criteriosDoModulo(sem, g.modulo).map((c) => {
        const m = resumo.mediasCriterios[c.id]
        const texto = m === null ? 'sem avaliação' : `${m.toLocaleString('pt-BR')} de 4${Number.isInteger(m) ? ` (${rotuloEscala(m)})` : ''}`
        return `  ${c.id}) ${c.texto}\n     Média: ${texto}`
    })
    const escolhidos = resumo.professores.filter((p) => !chaves || chaves.includes(p.chave))
    const porProfessor = escolhidos.length
        ? escolhidos.map((p) => `  • ${p.professor} — nota ${p.nota.toLocaleString('pt-BR')}\n    Sugestões: ${p.sugestoes || '(sem sugestões)'}`).join('\n\n')
        : '  (nenhum professor selecionado)'
    const mediaSel = mediaSelecionados(resumo, chaves)
    const linhaSel = chaves && escolhidos.length !== resumo.professores.length
        ? `\nMédia dos professores selecionados (${escolhidos.map((p) => p.professor).join(', ')}): ${mediaSel === null ? '—' : mediaSel.toLocaleString('pt-BR')}`
        : ''
    const nota = resumo.notaMedia === null ? '—' : resumo.notaMedia.toLocaleString('pt-BR')
    const lider = normalizarNome(g.lider?.nome)
    return {
        assunto: `Resultado do PI — ${g.titulo} (${sem.titulo})`,
        corpo: `Olá${lider ? ', ' + lider : ''}!

Segue o resultado da avaliação do Projeto Integrador do grupo ${g.titulo} (${mod?.turma ?? g.turma}, Módulo ${g.modulo}).

Nota final (média dos professores): ${nota}${linhaSel}
Classificação no módulo: ${posicao ? `${posicao}º lugar entre ${total} grupos avaliados` : 'sem classificação'}
Avaliações recebidas: ${resumo.avaliacoes}

Critérios (1 Insuficiente · 2 Regular · 3 Bom · 4 Excelente):
${linhas.join('\n')}

Avaliação e sugestões de cada professor:
${porProfessor}

Discentes: ${g.discentes.join(', ')}

Parabéns pelo trabalho! Qualquer dúvida, procure os professores.
${sem.professores.join(', ')}
ETE Pernambuco — Desenvolvimento de Sistemas`,
    }
}

export const urlMailto = (para, assunto, corpo) =>
    `mailto:${encodeURIComponent(para)}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`

// Monta um rascunho a partir de MÓDULOS escolhidos (de qualquer semestre) + módulos em branco.
// fontes: [{ semestreId, modulo }]; emBranco: quantos módulos vazios acrescentar.
// Cada módulo mantém o número original se estiver livre; os em branco pegam os próximos números.
export function novoSemestreDeModulos(semestres, fontes, emBranco, ano, periodo, copiarGrupos = false) {
    const base = novoSemestreAPartirDe({ professores: [], criterios: [], modulos: [], grupos: [] }, ano, periodo)
    const usados = new Set()
    const proximoLivre = (n) => { while (usados.has(n)) n++; usados.add(n); return n }
    const LETRAS = 'abcdeghijklmnopqrstuvwxyz'.split('') // "f" fica para as sugestões
    for (const f of fontes) {
        const origem = semestres.find((s) => s.id === f.semestreId)
        const mod = origem && moduloDoSemestre(origem, f.modulo)
        if (!mod) continue
        const numero = proximoLivre(mod.numero)
        base.modulos.push({ ...mod, numero })
        for (const p of origem.professores) if (!base.professores.some((x) => mesmoNome(x, p))) base.professores.push(p)
        for (const c of criteriosDoModulo(origem, mod.numero)) {
            const igual = base.criterios.find((x) => normalizarNome(x.texto).toLowerCase() === normalizarNome(c.texto).toLowerCase())
            if (igual) { if (!igual.modulos.includes(numero)) igual.modulos.push(numero); continue }
            const id = base.criterios.some((x) => x.id === c.id) ? LETRAS.find((l) => !base.criterios.some((x) => x.id === l)) : c.id
            base.criterios.push({ id, texto: c.texto, modulos: [numero] })
        }
        if (copiarGrupos) {
            for (const g of gruposDoModulo(origem, mod.numero)) {
                base.grupos.push({ ...g, id: idGrupo(numero, g.titulo), modulo: numero, discentes: [...g.discentes], lider: { ...g.lider } })
            }
        }
    }
    for (let i = 0; i < emBranco; i++) {
        base.modulos.push({ numero: proximoLivre(1), turma: '', contexto: '', limitacoes: '' })
    }
    base.modulos.sort((a, b) => a.numero - b.numero)
    base.criterios.sort((a, b) => a.id.localeCompare(b.id)).forEach((c) => c.modulos.sort((a, b) => a - b))
    return base
}

// ---------- Avaliação 3: Notas por Projeto ----------
// Nota da coordenação vale 80% (10 → 8) e a média dos professores escolhidos vale 20% (10 → 2).
export const PESO_COORDENACAO = 0.8
export const PESO_PROFESSORES = 0.2

// chaveCoord: professor cuja nota vale 80%. chavesProfs: professores da média de 20% (null = todos menos a coordenação).
export function notasAv3(sem, avaliacoes, chaveCoord, chavesProfs = null, modulo = null) {
    const grupos = modulo ? gruposDoModulo(sem, modulo) : sem.grupos
    const linhas = grupos.map((g) => {
        const r = resumoGrupo(sem, g, avaliacoes)
        const coord = r.professores.find((p) => p.chave === chaveCoord)
        const outros = r.professores.filter((p) => p.chave !== chaveCoord && (!chavesProfs || chavesProfs.includes(p.chave)))
        const notaCoord = coord ? coord.nota : null
        const mediaProfs = outros.length ? arred(media(outros.map((p) => p.nota))) : null
        const parteCoord = notaCoord === null ? null : arred(notaCoord * PESO_COORDENACAO)
        const parteProfs = mediaProfs === null ? null : arred(mediaProfs * PESO_PROFESSORES)
        const total = parteCoord === null && parteProfs === null ? null : arred((parteCoord ?? 0) + (parteProfs ?? 0))
        return { grupo: g, notaCoord, parteCoord, mediaProfs, parteProfs, professores: outros, total, completa: parteCoord !== null && parteProfs !== null }
    })
    const com = linhas.filter((l) => l.total !== null).sort((a, b) => b.total - a.total || a.grupo.titulo.localeCompare(b.grupo.titulo))
    com.forEach((l, i) => { l.posicao = i && com[i - 1].total === l.total ? com[i - 1].posicao : i + 1 })
    const sem_ = linhas.filter((l) => l.total === null).sort((a, b) => a.grupo.titulo.localeCompare(b.grupo.titulo))
    sem_.forEach((l) => { l.posicao = null })
    return [...com, ...sem_]
}
