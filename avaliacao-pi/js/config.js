// ============================================================
// CONFIGURAÇÃO: endereço do servidor (API) da Avaliação do PI.
//
// O servidor fica em avaliacao-pi/servidor/ e é o ÚNICO que conhece
// a senha do banco (MongoDB), a senha da coordenação e os códigos
// de acesso. Esta página é pública, por isso nada disso fica aqui.
//
// URL_PRODUCAO: cole o endereço do servidor publicado (ex.: Render)
//   Passo a passo: avaliacao-pi/servidor/README.md → "Publicar no Render"
// No computador (localhost), a página usa o servidor local na porta 3333.
// ============================================================
const URL_PRODUCAO = 'https://avaliacao-pi-api.onrender.com'

const noComputador = ['localhost', '127.0.0.1'].includes(location.hostname)
export const URL_API = noComputador ? 'http://localhost:3333' : URL_PRODUCAO
