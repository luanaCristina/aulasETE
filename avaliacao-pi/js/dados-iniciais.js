// ============================================================
// Semestre inicial: Avaliação do segundo semestre de 2026.
// Grupos copiados do anexo "Projeto Integrador 2026.2".
// Por privacidade (a página é pública e os alunos são menores), só o PRIMEIRO NOME dos discentes.
// Depois do primeiro uso, edite pela aba "Gerenciar semestres".
// ============================================================

const DRIVE = (id) => `https://drive.google.com/open?id=${id}`

const CONTEXTO_M1 = 'A gente usou os arquivos .ejs para visualizar, criar, editar, ler e deletar os dados do cadastro porque não tivemos acesso ao Postman, que é a ferramenta utilizada para o backend. Também foi usado o banco de dados MongoDB porque não tínhamos acesso ao MySQL e por isso criamos no MongoDB.'
const CONTEXTO_M2 = 'A gente usou os arquivos .ejs no lugar do HTML para facilitar a manipulação e a visualização do criar, editar, ler e deletar os dados do cadastro porque não tivemos acesso ao Postman, que é a ferramenta utilizada para o backend. Também foi usado o banco de dados MongoDB porque não tínhamos acesso ao MySQL e por isso criamos no MongoDB.'
const LIMITACOES = 'Sem acesso ao Postman: as operações do CRUD foram testadas pelas telas .ejs.\nSem acesso ao MySQL: o banco usado foi o MongoDB.'

export const CRITERIOS_PADRAO = [
    // Lógica e PNT (a–e)
    { id: 'a', texto: 'O cadastro, visualizar, editar e deletar estão funcionando (parte servidor)?', modulos: [1, 2], grupo: 'Lógica e PNT' },
    { id: 'b', texto: 'O cadastro, leitura (read), edição e exclusão estão sendo refletidos no MongoDB?', modulos: [1, 2], grupo: 'Lógica e PNT' },
    { id: 'c', texto: 'Tem um array ou lista no código?', modulos: [1, 2], grupo: 'Lógica e PNT' },
    { id: 'd', texto: 'O cadastro está de acordo com o projeto PI?', modulos: [1, 2], grupo: 'Lógica e PNT' },
    { id: 'e', texto: 'Está no GitHub?', modulos: [1, 2], grupo: 'Lógica e PNT' },
    // CSS – só módulo 2 (f)
    { id: 'g', texto: 'O CSS está refletindo as cores e o padrão do projeto PI?', modulos: [2], grupo: 'Lógica e PNT' },
    // Banco de dados (g–h) – ambos os módulos
    { id: 'h', texto: 'Banco de dados: Modelo Lógico', modulos: [1, 2], grupo: 'Banco de dados' },
    { id: 'i', texto: 'Banco de dados: Modelo Relacional', modulos: [1, 2], grupo: 'Banco de dados' },
    // PI (j)
    { id: 'j', texto: 'Google Sites atualizado', modulos: [1, 2], grupo: 'PI' },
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
        grupo(1, '1º U - DS', 'Papo Reto: Conectar, Incluir e Transformar', ['Bruno', 'Celina', 'Elysa', 'Kaed'], '1QmKAxUnECvl7ExjEGBeh9eQNGgZ_O1tk'),
        grupo(1, '1º U - DS', 'INCLUSITEC', ['Anderson', 'Gleydson', 'José', 'Kauã', 'Wellington'], '1syg0BZvRa0Gfpd3W6WwsEMvrzO8VIly6'),
        grupo(1, '1º U - DS', 'CONFIA+ — Autonomia e Segurança Digital', ['Gabriel', 'Luiz', 'Rhuan', 'Wesley'], '1ca2UGhwh3iuEtvIxNfHSYZmWdHGUk6M8'),
        grupo(1, '1º U - DS', 'Safemidia', ['Denison', 'Djair', 'Flavio', 'Josenilson', 'Miqueias'], '1LvdztjK8SJPmAjJcFpek1QTaJJIb1Rla'),
        grupo(1, '1º U - DS', 'SAFE WOMAN', ['Alice', 'Gabriel', 'Isabella', 'Thiago'], '1eYe6c-mXRIWRwJ8exnYLjh564XTo-5iQ'),
        grupo(2, '2º U - DS', 'DESCONECTA+', ['Ana', 'Carla', 'Hugo', 'Wilson'], '1jrgCPVmY86gqNlkvACtdXrzC4S3ELWDF'),
        grupo(2, '2º U - DS', 'Guardalink', ['Guilherme', 'Pedro', 'Rodrigo'], '1ibtOT4OGW1D93iG7-AV3lR3nJk461kHq'),
        grupo(2, '2º U - DS', 'INFO-AULA', ['Gabriel', 'Herbert', 'José', 'João'], '1d_qrqAYwZETu5UnN_VEeEMtTtvArXB8h'),
        grupo(2, '2º U - DS', 'EXTRACURRICULAR', ['Pedro', 'Gabriel'], ''),
        grupo(2, '2º U - DS', 'SERAPH', ['Kelvin', 'Wesley'], ''),
    ],
}
