// ============================================================
// Semestre inicial: Avaliação do segundo semestre de 2026.
// Grupos copiados do anexo "Projeto Integrador 2026.2".
// Depois do primeiro uso, edite pela aba "Gerenciar semestres".
// ============================================================

const DRIVE = (id) => `https://drive.google.com/open?id=${id}`

const CONTEXTO_M1 = 'A gente usou os arquivos .ejs para visualizar, criar, editar, ler e deletar os dados do cadastro porque não tivemos acesso ao Postman, que é a ferramenta utilizada para o backend. Também foi usado o banco de dados MongoDB porque não tínhamos acesso ao MySQL e por isso criamos no MongoDB.'
const CONTEXTO_M2 = 'A gente usou os arquivos .ejs no lugar do HTML para facilitar a manipulação e a visualização do criar, editar, ler e deletar os dados do cadastro porque não tivemos acesso ao Postman, que é a ferramenta utilizada para o backend. Também foi usado o banco de dados MongoDB porque não tínhamos acesso ao MySQL e por isso criamos no MongoDB.'
const LIMITACOES = 'Sem acesso ao Postman: as operações do CRUD foram testadas pelas telas .ejs.\nSem acesso ao MySQL: o banco usado foi o MongoDB.'

export const CRITERIOS_PADRAO = [
    { id: 'a', texto: 'O cadastro, visualizar, editar e deletar estão funcionando (parte servidor)?', modulos: [1, 2] },
    { id: 'b', texto: 'O cadastro, leitura (read), edição e exclusão estão sendo refletidos no MongoDB?', modulos: [1, 2] },
    { id: 'c', texto: 'Tem um array no código?', modulos: [1, 2] },
    { id: 'd', texto: 'O cadastro está de acordo com o projeto PI?', modulos: [1, 2] },
    { id: 'e', texto: 'Está no GitHub?', modulos: [1, 2] },
    { id: 'g', texto: 'O CSS está refletindo as cores e o padrão do projeto PI?', modulos: [2] },
]

const grupo = (modulo, turma, titulo, discentes, driveId) => ({
    id: `m${modulo}-` + titulo.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    modulo, turma, titulo, discentes, resumo: '', resumoLink: driveId ? DRIVE(driveId) : '', lider: { nome: '', email: '' },
})

export const SEMESTRE_INICIAL = {
    id: '2026-2',
    ano: 2026,
    periodo: 2,
    titulo: 'Avaliação segundo semestre 2026',
    status: 'publicado',
    publicadoEm: '2026-11-27T12:00:00.000Z',
    professores: ['Luana Cristina'],
    criterios: CRITERIOS_PADRAO,
    modulos: [
        { numero: 1, turma: '1º U - DS', contexto: CONTEXTO_M1, limitacoes: LIMITACOES },
        { numero: 2, turma: '2º U - DS', contexto: CONTEXTO_M2, limitacoes: LIMITACOES },
    ],
    grupos: [
        grupo(1, '1º U - DS', 'Papo Reto: Conectar, Incluir e Transformar', ['Bruno Matheus Suprino Gomes', 'Celina Santos de Freitas', 'Elysa Pereira Amazonas de Almeida', 'Kaed Luis Pereira de Lima'], '1QmKAxUnECvl7ExjEGBeh9eQNGgZ_O1tk'),
        grupo(1, '1º U - DS', 'INCLUSITEC', ['Anderson Gabriel da Silva', 'Gleydson Lucas Alves da Silva', 'José Arthur de Albuquerque', 'Kauã Lucas Lima da Silva', 'Wellington Vinícius Clemente de Moura'], '1syg0BZvRa0Gfpd3W6WwsEMvrzO8VIly6'),
        grupo(1, '1º U - DS', 'CONFIA+ — Autonomia e Segurança Digital', ['Gabriel Sales Alves', 'Luiz Henrique Barbosa da Silva', 'Rhuan Victor Araujo Costa', 'Wesley Nascimento Silva Oliveira'], '1ca2UGhwh3iuEtvIxNfHSYZmWdHGUk6M8'),
        grupo(1, '1º U - DS', 'Safemidia', ['Denison Nascimento', 'Djair Neto', 'Flavio Danilo', 'Josenilson Santos', 'Miqueias Oliveira'], '1LvdztjK8SJPmAjJcFpek1QTaJJIb1Rla'),
        grupo(1, '1º U - DS', 'SAFE WOMAN', ['Alice Vitória Fernandes da Silva', 'Gabriel Valentim da Silva Rocha', 'Isabella Layla dos Santos Sena', 'Thiago Gabriel de Lima Souza'], '1eYe6c-mXRIWRwJ8exnYLjh564XTo-5iQ'),
        grupo(2, '2º U - DS', 'DESCONECTA+', ['Ana Kalini Maria Lupicinio Gentil', 'Carla Karine Gomes Galvão', 'Hugo Micael Lourenço Alves', 'Wilson Pereira da Silva'], '1jrgCPVmY86gqNlkvACtdXrzC4S3ELWDF'),
        grupo(2, '2º U - DS', 'Guardalink', ['Guilherme de Souza', 'Pedro Dias', 'Rodrigo'], '1ibtOT4OGW1D93iG7-AV3lR3nJk461kHq'),
        grupo(2, '2º U - DS', 'INFO-AULA', ['Gabriel Ferreira', 'Herbert Gomes', 'José Ricardo', 'João Marcos'], '1d_qrqAYwZETu5UnN_VEeEMtTtvArXB8h'),
        grupo(2, '2º U - DS', 'EXTRACURRICULAR', ['Pedro Paulo Matsui', 'Gabriel Dias Alves'], ''),
        grupo(2, '2º U - DS', 'SERAPH', ['Kelvin Maia Mariano de Lima', 'Wesley'], ''),
    ],
}
