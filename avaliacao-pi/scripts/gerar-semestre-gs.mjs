// Gera apps-script/SemestreInicial.gs a partir de js/dados-iniciais.js,
// para o Apps Script começar com os mesmos grupos do site.
// Uso: npm run gerar-gs
import { writeFile } from 'node:fs/promises'
import { SEMESTRE_INICIAL } from '../js/dados-iniciais.js'

const gs = `// ARQUIVO GERADO por scripts/gerar-semestre-gs.mjs a partir de js/dados-iniciais.js.
// Usado só pela função configurarPlanilha() (Codigo.gs) na primeira configuração.
var SEMESTRE_INICIAL = ${JSON.stringify(SEMESTRE_INICIAL, null, 2)};
`
await writeFile(new URL('../apps-script/SemestreInicial.gs', import.meta.url), gs)
console.log('apps-script/SemestreInicial.gs gerado')
