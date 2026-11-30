import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SEMESTRE_INICIAL } from '../js/dados-iniciais.js'
import {
    criteriosDoModulo, gruposDoModulo, validarAvaliacao, salvarNaLista, resumoGrupo, ranking, publicar, visiveis,
    arquivados, validarSemestre, novoSemestreAPartirDe, mensagemLider, urlMailto, idGrupo, primeiroNome, soPrimeiroNome,
} from '../js/regras.js'

const sem = structuredClone(SEMESTRE_INICIAL)
const av = (grupoId, professor, nota, valor = 3, extra = {}) => {
    const g = sem.grupos.find((x) => x.id === grupoId)
    const criterios = Object.fromEntries(criteriosDoModulo(sem, g.modulo).map((c) => [c.id, valor]))
    return { semestreId: sem.id, grupoId, professor, criterios, nota, sugestoes: '', ...extra }
}

test('dados do anexo: 5 grupos no módulo 1 e 5 no módulo 2', () => {
    assert.equal(gruposDoModulo(sem, 1).length, 5)
    assert.equal(gruposDoModulo(sem, 2).length, 5)
    assert.ok(sem.grupos.some((g) => g.id === 'm1-safe-woman'))
    assert.equal(sem.grupos.filter((g) => g.resumoLink).length, 8)
})

test('critérios: a–e nos dois módulos; g (CSS) só no módulo 2', () => {
    assert.deepEqual(criteriosDoModulo(sem, 1).map((c) => c.id), ['a', 'b', 'c', 'd', 'e'])
    assert.deepEqual(criteriosDoModulo(sem, 2).map((c) => c.id), ['a', 'b', 'c', 'd', 'e', 'g'])
})

test('validação: exige professor, uma opção de 1 a 4 em cada item e nota de 0 a 10', () => {
    assert.deepEqual(validarAvaliacao(sem, av('m1-safe-woman', 'Luana', 9)), [])
    const e = validarAvaliacao(sem, { semestreId: sem.id, grupoId: 'm2-guardalink', professor: ' ', criterios: { a: 4, b: 5 }, nota: 11 })
    assert.ok(e.includes('Informe o nome do professor(a).'))
    assert.ok(e.some((x) => x.includes('item b)')))  // 5 não é opção válida
    assert.ok(e.some((x) => x.includes('item g)')))  // g é obrigatório no módulo 2
    assert.ok(e.includes('A nota deve ser um número de 0 a 10.'))
    assert.deepEqual(validarAvaliacao(sem, av('m1-safe-woman', 'Luana', 0)), [])
    assert.deepEqual(validarAvaliacao(sem, av('m1-safe-woman', 'Luana', 10)), [])
    assert.equal(validarAvaliacao(sem, av('m1-safe-woman', 'Luana', NaN)).length, 1)
})

test('mesmo professor (sem diferença de acento/maiúscula) substitui a própria avaliação', () => {
    let lista = salvarNaLista([], av('m1-safe-woman', 'Luana Cristina', 7))
    lista = salvarNaLista(lista, av('m1-safe-woman', 'luana  cristina', 9))
    lista = salvarNaLista(lista, av('m1-safe-woman', 'José', 8))
    assert.equal(lista.length, 2)
    assert.equal(lista.find((a) => a.professor === 'luana cristina').nota, 9)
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
    assert.equal(n.criterios.length, 6)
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
    assert.match(m.corpo, /• Luana: Ótimo CRUD/)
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
