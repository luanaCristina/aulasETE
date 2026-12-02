import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SEMESTRE_INICIAL } from '../js/dados-iniciais.js'
import {
    criteriosDoModulo, gruposDoModulo, validarAvaliacao, salvarNaLista, resumoGrupo, ranking, publicar, visiveis,
    arquivados, validarSemestre, novoSemestreAPartirDe, mensagemLider, urlMailto, idGrupo, primeiroNome, soPrimeiroNome,
    professoresDoSemestre, mediaSelecionados, novoSemestreDeModulos, notasAv3, chaveProfessor,
} from '../js/regras.js'

const sem = structuredClone(SEMESTRE_INICIAL)
const av = (grupoId, professor, nota, valor = 3, extra = {}) => {
    const g = sem.grupos.find((x) => x.id === grupoId)
    const criterios = Object.fromEntries(criteriosDoModulo(sem, g.modulo).map((c) => [c.id, valor]))
    // also fill email to pass server validation
    const emailProfessor = professor.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '') + '@escola.com'
    return { semestreId: sem.id, grupoId, professor, emailProfessor, criterios, nota, sugestoes: '', ...extra }
}

test('dados do anexo: 5 grupos no módulo 1 e 5 no módulo 2', () => {
    assert.equal(gruposDoModulo(sem, 1).length, 5)
    assert.equal(gruposDoModulo(sem, 2).length, 5)
    assert.ok(sem.grupos.some((g) => g.id === 'm1-safe-woman'))
    assert.equal(sem.grupos.filter((g) => g.resumoLink).length, 8)
})

test('critérios: a–e nos dois módulos; g (CSS) só no módulo 2', () => {
    assert.deepEqual(criteriosDoModulo(sem, 1).map((c) => c.id), ['a', 'b', 'c', 'd', 'e', 'h', 'i', 'j'])
    assert.deepEqual(criteriosDoModulo(sem, 2).map((c) => c.id), ['a', 'b', 'c', 'd', 'e', 'g', 'h', 'i', 'j'])
})

test('validação: exige professor, uma opção de 1 a 4 em cada item e nota de 0 a 10', () => {
    assert.deepEqual(validarAvaliacao(sem, av('m1-safe-woman', 'Luana', 9)), [])
    const e = validarAvaliacao(sem, { semestreId: sem.id, grupoId: 'm2-guardalink', professor: ' ', criterios: { a: 4, b: 5 }, nota: 11 })
    assert.ok(e.includes('Informe o nome do professor(a).'))
    assert.ok(e.includes('Informe um e-mail válido do professor(a).'))
    assert.ok(e.some((x) => x.includes('item b)')))  // 5 não é opção válida
    assert.ok(e.some((x) => x.includes('item g)')))  // g é obrigatório no módulo 2
    assert.ok(e.includes('A nota deve ser um número de 0 a 10.'))
    assert.deepEqual(validarAvaliacao(sem, av('m1-safe-woman', 'Luana', 0)), [])
    assert.deepEqual(validarAvaliacao(sem, av('m1-safe-woman', 'Luana', 10)), [])
    assert.equal(validarAvaliacao(sem, av('m1-safe-woman', 'Luana', NaN)).length, 1)
})

test('o e-mail identifica o professor: mesmo e-mail substitui, e-mails diferentes somam', () => {
    let lista = salvarNaLista([], av('m1-safe-woman', 'Luana Cristina', 7, 3, { emailProfessor: 'Luana@Escola.com' }))
    lista = salvarNaLista(lista, av('m1-safe-woman', 'Profª Luana', 9, 3, { emailProfessor: ' luana@escola.com ' }))
    lista = salvarNaLista(lista, av('m1-safe-woman', 'Luana Cristina', 8, 3, { emailProfessor: 'outra.luana@escola.com' }))
    assert.equal(lista.length, 2)
    assert.equal(lista.find((a) => a.emailProfessor === 'luana@escola.com').nota, 9)
    assert.equal(validarAvaliacao(sem, av('m1-safe-woman', 'Luana', 8, 3, { emailProfessor: 'sem-arroba' })).length, 1)
})

test('seleção de professores: lista do semestre e média só dos escolhidos', () => {
    const lista = [av('m1-safe-woman', 'Ana', 10), av('m1-safe-woman', 'Bia', 7), av('m1-safe-woman', 'Caio', 4), av('m1-inclusitec', 'Bia', 6)]
    const profs = professoresDoSemestre(sem, lista)
    assert.deepEqual(profs.map((p) => p.nome), ['Ana', 'Bia', 'Caio'])
    const r = ranking(sem, lista, 1).find((x) => x.grupo.id === 'm1-safe-woman')
    assert.equal(r.notaMedia, 7)
    assert.equal(mediaSelecionados(r, null), 7)
    assert.equal(mediaSelecionados(r, [profs[0].chave, profs[1].chave]), 8.5)
    assert.equal(mediaSelecionados(r, []), null)
    const inc = ranking(sem, lista, 1).find((x) => x.grupo.id === 'm1-inclusitec')
    assert.equal(mediaSelecionados(inc, [profs[0].chave]), null) // Ana não avaliou a Inclusitec
})

test('resumo do grupo: médias por critério, nota média e sugestões', () => {
    const lista = [
        av('m2-seraph', 'A', 8, 4, { sugestoes: 'Melhorar o CSS' }),
        { ...av('m2-seraph', 'B', 6, 2), criterios: { a: 2, b: 2, c: 2, d: 2, e: 2, g: 1 } },
    ]
    const r = resumoGrupo(sem, sem.grupos.find((g) => g.id === 'm2-seraph'), lista)
    assert.equal(r.notaMedia, 7)
    assert.equal(r.mediasCriterios.a, 3)
    assert.equal(r.mediasCriterios.g, 2.5)
    assert.equal(r.avaliacoes, 2)
    assert.deepEqual(r.sugestoes, [{ professor: 'A', texto: 'Melhorar o CSS' }])
})

test('ranking por módulo: maior nota primeiro, empate divide a posição, sem avaliação no fim', () => {
    const lista = [
        av('m1-safe-woman', 'A', 9.5, 4),
        av('m1-inclusitec', 'A', 8, 3),
        av('m1-safemidia', 'A', 8, 3),
        av('m1-confia-autonomia-e-seguranca-digital', 'A', 8, 2),
        av('m2-guardalink', 'A', 10, 4), // outro módulo: não entra
    ]
    const r = ranking(sem, lista, 1)
    assert.deepEqual(r.map((x) => [x.grupo.titulo, x.posicao]), [
        ['SAFE WOMAN', 1],
        ['INCLUSITEC', 2],
        ['Safemidia', 2],
        ['CONFIA+ — Autonomia e Segurança Digital', 4], // mesma nota, média 1–4 menor
        ['Papo Reto: Conectar, Incluir e Transformar', null],
    ])
    assert.equal(ranking(sem, lista, null)[0].grupo.titulo, 'Guardalink') // geral
})

const s = (ano, periodo, status = 'publicado') => ({ ...structuredClone(sem), id: `${ano}-${periodo}`, ano, periodo, status })

test('publicar com 3 visíveis arquiva o mais antigo e mantém 3 visíveis', () => {
    const lista = [s(2025, 2), s(2026, 1), s(2026, 2), s(2027, 1, 'rascunho')]
    const r = publicar(lista, '2027-1', new Date('2027-02-01T10:00:00Z'))
    assert.deepEqual(r.arquivadosAgora, ['2025-2'])
    assert.deepEqual(visiveis(r.semestres).map((x) => x.id), ['2027-1', '2026-2', '2026-1'])
    assert.deepEqual(arquivados(r.semestres).map((x) => x.id), ['2025-2'])
    assert.equal(r.semestres.find((x) => x.id === '2025-2').arquivadoEm, '2027-02-01T10:00:00.000Z')
})

test('publicar com menos de 3 visíveis não arquiva nada', () => {
    const r = publicar([s(2026, 2), s(2027, 1, 'rascunho')], '2027-1')
    assert.deepEqual(r.arquivadosAgora, [])
    assert.equal(visiveis(r.semestres).length, 2)
})

test('republicar um arquivado antigo não tira os mais novos', () => {
    const lista = [s(2025, 1, 'arquivado'), s(2025, 2), s(2026, 1), s(2026, 2)]
    const r = publicar(lista, '2025-1')
    assert.deepEqual(r.arquivadosAgora, ['2025-1']) // continua arquivado: é o mais antigo
    assert.deepEqual(visiveis(r.semestres).map((x) => x.id), ['2026-2', '2026-1', '2025-2'])
})

test('novo semestre copia critérios, contexto e professores; grupos só se pedir', () => {
    const n = novoSemestreAPartirDe(sem, 2027, 1)
    assert.equal(n.id, '2027-1')
    assert.equal(n.titulo, 'Avaliação primeiro semestre 2027')
    assert.equal(n.status, 'rascunho')
    assert.equal(n.grupos.length, 0)
    assert.equal(n.criterios.length, 9)
    assert.equal(n.modulos[0].contexto, sem.modulos[0].contexto)
    n.criterios[0].modulos.push(9)
    assert.deepEqual(sem.criterios[0].modulos, [1, 2]) // cópia independente
    assert.equal(novoSemestreAPartirDe(sem, 2027, 1, true).grupos.length, 10)
})

test('validação do semestre', () => {
    assert.deepEqual(validarSemestre(sem, [sem], '2026-2'), [])
    const n = novoSemestreAPartirDe(sem, 2026, 2)
    assert.ok(validarSemestre(n, [sem], null).includes('Já existe o semestre 2026-2.'))
    const ruim = { ...structuredClone(sem), id: '2027-1', ano: 2027, periodo: 1, criterios: [{ id: 'a', texto: '', modulos: [] }, { id: 'a', texto: 'x', modulos: [1] }] }
    ruim.grupos[0].lider.email = 'sem-arroba'
    const e = validarSemestre(ruim, [sem], null)
    assert.ok(e.includes('Há critérios com a mesma letra.'))
    assert.ok(e.some((x) => x.includes('sem texto')))
    assert.ok(e.some((x) => x.includes('e-mail do líder inválido')))
})

test('id do grupo sem acentos e símbolos', () => {
    assert.equal(idGrupo(1, 'CONFIA+ — Autonomia e Segurança Digital'), 'm1-confia-autonomia-e-seguranca-digital')
})

test('mensagem para o líder traz nota, posição, critérios e sugestões', () => {
    const g = sem.grupos.find((x) => x.id === 'm1-safe-woman')
    const r = resumoGrupo(sem, { ...g, lider: { nome: 'Alice', email: 'a@b.com' } }, [av('m1-safe-woman', 'Luana', 9.5, 4, { sugestoes: 'Ótimo CRUD' })])
    const m = mensagemLider(sem, r, 1, 5)
    assert.equal(m.assunto, 'Resultado do PI — SAFE WOMAN (Avaliação segundo semestre 2026)')
    assert.match(m.corpo, /^Olá, Alice!/)
    assert.match(m.corpo, /Nota final \(média dos professores\): 9,5/)
    assert.match(m.corpo, /Classificação no módulo: 1º lugar entre 5 grupos avaliados/)
    assert.match(m.corpo, /Média: 4 de 4 \(Excelente\)/)
    assert.match(m.corpo, /• Luana — nota 9,5\n    Sugestões: Ótimo CRUD/)
    assert.doesNotMatch(m.corpo, /CSS está refletindo/) // g não é do módulo 1
    assert.equal(urlMailto('a@b.com', 'Oi', 'x y'), 'mailto:a%40b.com?subject=Oi&body=x%20y')
})

test('privacidade: só o primeiro nome dos discentes', () => {
    assert.ok(sem.grupos.every((g) => g.discentes.every((d) => !d.includes(' '))))
    assert.deepEqual(sem.grupos.find((g) => g.id === 'm1-safe-woman').discentes, ['Alice', 'Gabriel', 'Isabella', 'Thiago'])
    assert.equal(primeiroNome('  Ana Kalini Maria  '), 'Ana')
    const antigo = { ...sem, grupos: [{ ...sem.grupos[0], discentes: ['Maria Exemplo da Silva', ' '] }] }
    assert.deepEqual(soPrimeiroNome(antigo).grupos[0].discentes, ['Maria'])
})

test('mensagem para o líder só com os professores escolhidos', () => {
    const g = sem.grupos.find((x) => x.id === 'm1-safe-woman')
    const lista = [av('m1-safe-woman', 'Ana', 10, 4, { sugestoes: 'Excelente' }), av('m1-safe-woman', 'Bia', 6, 2, { sugestoes: 'Falta o GitHub' })]
    const r = resumoGrupo(sem, g, lista)
    const ana = r.professores.find((p) => p.professor === 'Ana').chave
    const m = mensagemLider(sem, r, 1, 5, [ana])
    assert.match(m.corpo, /• Ana — nota 10\n    Sugestões: Excelente/)
    assert.doesNotMatch(m.corpo, /Falta o GitHub/)
    assert.match(m.corpo, /Média dos professores selecionados \(Ana\): 10/)
    assert.match(m.corpo, /Nota final \(média dos professores\): 8/)
    const todos = mensagemLider(sem, r, 1, 5, null)
    assert.match(todos.corpo, /Falta o GitHub/)
    assert.doesNotMatch(todos.corpo, /selecionados/)
})

test('novo semestre a partir de módulos: Módulo 1 + Módulo 2 + 1 em branco = Módulos 1, 2 e 3', () => {
    const n = novoSemestreDeModulos([sem], [{ semestreId: '2026-2', modulo: 1 }, { semestreId: '2026-2', modulo: 2 }], 1, 2027, 1)
    assert.equal(n.id, '2027-1')
    assert.equal(n.status, 'rascunho')
    assert.deepEqual(n.modulos.map((m) => [m.numero, m.turma]), [[1, '1º U - DS'], [2, '2º U - DS'], [3, '']])
    assert.equal(n.modulos[0].contexto, sem.modulos[0].contexto)
    assert.deepEqual(n.criterios.map((c) => [c.id, c.modulos]), [['a', [1, 2]], ['b', [1, 2]], ['c', [1, 2]], ['d', [1, 2]], ['e', [1, 2]], ['g', [2]], ['h', [1, 2]], ['i', [1, 2]], ['j', [1, 2]]])
    assert.deepEqual(n.professores, sem.professores)
    assert.equal(n.grupos.length, 0)
    assert.deepEqual(validarSemestre(n, [sem], null), [])
})

test('novo semestre: só o módulo 2, com grupos; números repetidos ganham o próximo livre', () => {
    const n = novoSemestreDeModulos([sem], [{ semestreId: '2026-2', modulo: 2 }], 0, 2027, 1, true)
    assert.deepEqual(n.modulos.map((m) => m.numero), [2])
    assert.equal(n.grupos.length, 5)
    assert.ok(n.grupos.every((g) => g.modulo === 2 && g.id.startsWith('m2-')))
    // o mesmo módulo de dois semestres diferentes
    const outro = { ...structuredClone(sem), id: '2027-1', ano: 2027, periodo: 1, criterios: [{ id: 'a', texto: 'Tem testes?', modulos: [1] }] }
    const d = novoSemestreDeModulos([sem, outro], [{ semestreId: '2026-2', modulo: 1 }, { semestreId: '2027-1', modulo: 1 }], 0, 2027, 2, true)
    assert.deepEqual(d.modulos.map((m) => m.numero), [1, 2])
    const testes = d.criterios.find((c) => c.texto === 'Tem testes?')
    assert.notEqual(testes.id, 'a')     // letra "a" já estava em uso
    assert.notEqual(testes.id, 'f')     // "f" fica para as sugestões
    assert.deepEqual(testes.modulos, [2])
    assert.equal(d.grupos.filter((g) => g.modulo === 2).length, 5)
    assert.deepEqual(validarSemestre(d, [sem, outro], null), [])
    // só em branco
    const b = novoSemestreDeModulos([sem], [], 3, 2028, 1)
    assert.deepEqual(b.modulos.map((m) => m.numero), [1, 2, 3])
    assert.equal(b.criterios.length, 0)
})

test('Avaliação 3: coordenação vale 80% e a média dos professores escolhidos vale 20%', () => {
    const lista = [
        av('m1-safe-woman', 'Coord', 10), av('m1-safe-woman', 'Ana', 10), av('m1-safe-woman', 'Bia', 10),
        av('m1-inclusitec', 'Coord', 9), av('m1-inclusitec', 'Ana', 6), av('m1-inclusitec', 'Bia', 8),
        av('m1-safemidia', 'Coord', 7),              // sem nota dos professores
        av('m1-papo-reto-conectar-incluir-e-transformar', 'Ana', 10), // sem nota da coordenação
    ]
    const coord = chaveProfessor(lista[0])
    const r = notasAv3(sem, lista, coord, null, 1)
    const sw = r.find((l) => l.grupo.id === 'm1-safe-woman')
    assert.deepEqual([sw.notaCoord, sw.parteCoord, sw.mediaProfs, sw.parteProfs, sw.total, sw.completa, sw.posicao], [10, 8, 10, 2, 10, true, 1])
    const inc = r.find((l) => l.grupo.id === 'm1-inclusitec')
    assert.deepEqual([inc.parteCoord, inc.mediaProfs, inc.parteProfs, inc.total], [7.2, 7, 1.4, 8.6])
    const sm = r.find((l) => l.grupo.id === 'm1-safemidia')
    assert.deepEqual([sm.parteCoord, sm.parteProfs, sm.total, sm.completa], [5.6, null, 5.6, false])
    const pr = r.find((l) => l.grupo.titulo.startsWith('Papo'))
    assert.deepEqual([pr.parteCoord, pr.parteProfs, pr.total, pr.completa], [null, 2, 2, false])
    assert.equal(r.at(-1).posicao, null) // CONFIA+ sem nenhuma nota
    // só a Bia na média dos professores
    const bia = chaveProfessor(lista[2])
    const soBia = notasAv3(sem, lista, coord, [bia], 1).find((l) => l.grupo.id === 'm1-inclusitec')
    assert.deepEqual([soBia.mediaProfs, soBia.parteProfs, soBia.total], [8, 1.6, 8.8])
    // a coordenação nunca entra na média dos 20%, mesmo marcada
    const comCoord = notasAv3(sem, lista, coord, [coord, bia], 1).find((l) => l.grupo.id === 'm1-inclusitec')
    assert.equal(comCoord.mediaProfs, 8)
})
