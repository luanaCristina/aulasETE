# 🏆 Avaliação do Projeto Integrador

Formulário de avaliação dos Projetos Integradores por módulo, com relatório, dashboard, envio do resultado aos líderes e gestão dos semestres.

**Endereço:** https://luanacristina.github.io/aulasETE/avaliacao-pi/ (no portal: seção **🏆 Avaliação segundo semestre 2026**).

| Aba | Para quê | Link direto |
|-----|----------|-------------|
| 📝 Avaliar | Formulário dos professores, separado por módulo | `#avaliar-1`, `#avaliar-2` |
| 📄 Relatório | Grupo com a maior nota e a classificação de cada módulo; imprimir e baixar CSV | `#relatorio` |
| 📊 Dashboard | Pódio, notas do melhor para o menor e a média de 1 a 4 em cada critério (para os alunos) | `#dashboard` |
| ✉️ Enviar ao líder | Mensagem pronta com nota, posição e sugestões, editável antes de enviar | `#enviar` |
| ⚙️ Gerenciar semestres | Criar, editar e publicar o próximo semestre | `#gerenciar` |
| 🗄 Arquivados | Lista suspensa com os semestres arquivados, para consultar | `#arquivados` |

---

## 📝 Como os professores avaliam

1. Abra **Avaliar**, digite seu **nome** e seu **e-mail** (ficam salvos no navegador) e escolha o módulo.
2. Clique no grupo. Aparecem o **Título do PI**, a **Turma**, os **Discentes** e o link do **Resumo**.
3. Em cada item, marque **uma única opção**: `1 - Insuficiente`, `2 - Regular`, `3 - Bom` ou `4 - Excelente`.
4. Escreva as **sugestões e anotações** (item f) e a **nota de 0 a 10**.
5. Clique em **Enviar avaliação**. O grupo passa a mostrar "✔ avaliado".

Cada professor tem **uma avaliação por grupo**: enviar de novo substitui a anterior. O **e-mail identifica o avaliador** (dois professores com o mesmo nome não se misturam) e não aparece para os alunos. A nota final do grupo é a **média das notas** de todos os professores.

### Itens avaliados

| Item | Pergunta | Módulo 1 | Módulo 2 |
|------|----------|:--:|:--:|
| a) | O cadastro, visualizar, editar e deletar estão funcionando (parte servidor)? | ✅ | ✅ |
| b) | O cadastro, leitura (read), edição e exclusão estão sendo refletidos no MongoDB? | ✅ | ✅ |
| c) | Tem um array no código? | ✅ | ✅ |
| d) | O cadastro está de acordo com o projeto PI? | ✅ | ✅ |
| e) | Está no GitHub? | ✅ | ✅ |
| f) | Sugestões e anotações do professor(a) (texto livre) | ✅ | ✅ |
| g) | O CSS está refletindo as cores e o padrão do projeto PI? | — | ✅ |
| Nota | 0 a 10 | ✅ | ✅ |

### Contexto (aparece no topo de cada módulo)
- **Módulo 1 (1º U - DS):** os arquivos `.ejs` foram usados para visualizar, criar, editar, ler e deletar os dados do cadastro, porque não houve acesso ao Postman. O banco foi o MongoDB porque não havia acesso ao MySQL.
- **Módulo 2 (2º U - DS):** os arquivos `.ejs` foram usados no lugar do HTML para facilitar o CRUD, pelos mesmos motivos (sem Postman e sem MySQL → MongoDB).

### Selecionar professores (Relatório e Dashboard)
No topo do Relatório e do Dashboard aparecem os professores que já avaliaram. Desmarque quem não quer considerar: a coluna **Média selec.** mostra a média das notas só dos professores marcados. A classificação continua pela média de todos. Os botões **Todos** e **Nenhum** marcam e desmarcam tudo, e a escolha vale para as duas abas (e para o CSV).

### Ordem do ranking
1. Maior **nota média**.
2. Empate → maior **média dos critérios** (1 a 4).
3. Empate nos dois → mesma posição (ex.: 1º, 2º, 2º, 4º).
Grupos ainda sem avaliação aparecem no fim, sem posição.

---

## ✉️ Enviar o resultado ao líder

1. Abra **Enviar ao líder** e escolha o grupo.
2. Preencha o **nome** e o **e-mail do líder** (com a opção marcada, ficam guardados no grupo para a próxima vez).
3. Na tabela **Professores que avaliaram este grupo** aparecem a nota e as sugestões de cada um. **Marque quem entra na mensagem.**
4. O **assunto** e a **mensagem** já vêm prontos: nota final, classificação, média de cada critério, os discentes e, **para cada professor marcado**, a nota e as sugestões. Se nem todos estiverem marcados, entra também a média dos professores selecionados. **Edite o que quiser.**
5. Clique em **Enviar**.
   - **Modo local:** abre o seu programa de e-mail (Gmail, Outlook…) com tudo preenchido. Confira e envie por lá.
   - **Modo compartilhado:** o e-mail sai direto pelo Gmail da conta dona da planilha (precisa da chave de coordenação).

Os envios ficam no **Histórico de envios**.

---

## ⚙️ Preparar o próximo semestre

1. Em **Gerenciar semestres → Preparar um novo semestre**, escolha **ano** e **semestre**.
2. Em **Copiar de**, marque os **módulos** que quer reaproveitar, de **qualquer semestre já criado** (pode marcar vários). Cada módulo traz a turma, o contexto, as limitações, os critérios e os professores. Em **Módulos em branco**, informe quantos módulos novos e vazios quer acrescentar.
   - Exemplo para o próximo semestre: marque **Módulo 1** e **Módulo 2** de 2026.2 e coloque **1** em branco → o rascunho terá **Módulos 1, 2 e 3**.
   - Cada módulo mantém o número original quando está livre; os em branco ganham os próximos números.
   - Marque **Copiar também os grupos dos módulos marcados** se quiser partir dos grupos atuais.
3. Clique em **Criar rascunho**. O editor permite preencher:
   - **Dados gerais:** ano, semestre, título da avaliação, professores (um por linha);
   - **Módulos/turmas:** número, turma, **contexto** e **limitações**;
   - **Critérios:** letra, pergunta e em quais módulos aparece (o campo de sugestões e a nota entram sempre). Os quadradinhos de módulos se atualizam quando você adiciona ou remove um módulo: no módulo em branco, marque os critérios que valem para ele;
   - **Grupos:** módulo, turma, **título do PI**, **discentes** (um por linha), **resumo** (texto e/ou link do Drive) e líder (nome e e-mail).
4. **Salvar** guarda como **rascunho** (não aparece para avaliação).
5. Na lista, clique em **🚀 Publicar**.

### Regra dos 3 semestres visíveis
- Ficam **visíveis no máximo 3** semestres publicados (no seletor "Semestre" do topo).
- Ao publicar um novo quando já houver 3, **o mais antigo é arquivado**. Antes, aparece uma confirmação dizendo qual será arquivado.
- Nada é apagado: os arquivados ficam na aba **🗄 Arquivados**. Escolha na lista suspensa para ver o resultado, o relatório e os grupos (somente leitura).
- Um arquivado pode ser **republicado**. Se ele for o mais antigo, continua arquivado (a regra dos 3 vale sempre).
- Só **rascunhos** podem ser excluídos.

**Cópia de segurança:** em Gerenciar semestres → **Exportar JSON**.

---

## 💾 Onde os dados ficam

| | Modo local (padrão) | Modo compartilhado |
|---|---|---|
| Configuração | nenhuma | Google Planilha + Apps Script (passo a passo abaixo) |
| Dados | só no navegador de quem usa | numa planilha Google, para todos |
| Avaliações de vários professores | ❌ cada um vê só as suas | ✅ somam no relatório e no dashboard |
| Dashboard para os alunos | ❌ só no seu computador | ✅ qualquer pessoa com o link |
| Envio ao líder | abre o programa de e-mail | e-mail enviado direto |
| Proteção | — | chave de professor e chave de coordenação |

O selo no topo da página mostra o modo atual. **Para usar com mais de um professor, ative o modo compartilhado.**

### Ativar o modo compartilhado (uma vez, ~10 minutos)

1. Crie uma **Planilha Google** nova (ex.: "Avaliação PI - ETE").
2. Na planilha: **Extensões → Apps Script**.
3. Apague o conteúdo de `Código.gs` e cole o conteúdo de [`apps-script/Codigo.gs`](apps-script/Codigo.gs).
4. Clique em **+ → Script**, crie o arquivo `SemestreInicial` e cole [`apps-script/SemestreInicial.gs`](apps-script/SemestreInicial.gs).
5. **⚙️ Configurações do projeto → Propriedades do script → Adicionar propriedade:**
   - `CHAVE_PROFESSOR` = uma senha para os professores (ex.: `ete-prof-2026`)
   - `CHAVE_ADMIN` = outra senha, só sua (publicar semestres e enviar e-mails)
6. Volte ao editor, escolha a função **`configurarPlanilha`** e clique em **▶ Executar**. Autorize o acesso (planilha e Gmail). As abas `Semestres`, `Avaliacoes` e `Envios` aparecem na planilha.
7. **Implantar → Nova implantação → ⚙️ → App da Web**:
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa** (o site precisa chamar a API; as chaves protegem o que grava)
8. Copie a **URL do app da Web** (termina em `/exec`) e cole em [`js/config.js`](js/config.js):
   ```js
   export const URL_API = 'https://script.google.com/macros/s/AKfy.../exec'
   ```
9. Faça commit e push. Na página aparece "● Modo compartilhado" e o campo **Chave de acesso**.
10. Passe a `CHAVE_PROFESSOR` aos professores. Eles digitam a chave, clicam em **Entrar** e avaliam.

**Quem vê o quê no modo compartilhado:**
- **Sem chave** (alunos): semestres publicados e arquivados, notas, relatório e dashboard. **Não** veem as sugestões nem os e-mails dos professores, nem os rascunhos.
- **Chave de professor:** tudo acima + avaliar + ver as sugestões.
- **Chave de coordenação:** tudo + criar, editar e publicar semestres + enviar e-mails + histórico de envios.

> Ao mudar o `Codigo.gs`, publique de novo em **Implantar → Gerenciar implantações → ✏️ → Nova versão** (a URL continua a mesma).
> O Gmail gratuito envia até cerca de 100 e-mails por dia pelo Apps Script.

---

## 🧪 Testes

```bash
cd avaliacao-pi
npm test
```

26 testes com `node:test` (sem instalar nada):
- `tests/regras.test.mjs`: dados do anexo, critérios por módulo, validação (e-mail do professor, uma opção de 1 a 4, nota de 0 a 10), substituição da avaliação pelo e-mail, média dos professores selecionados, novo semestre a partir de módulos (1 + 2 + em branco = 1, 2 e 3), médias, ranking com empate, regra dos 3 visíveis, novo semestre, mensagem do líder.
- `tests/apps-script.test.mjs`: roda o `Codigo.gs` de verdade com uma planilha e um Gmail simulados (chaves, sugestões escondidas do público, publicar/arquivar, envio de e-mail).

Se mudar os grupos em `js/dados-iniciais.js`, rode `npm run gerar-gs` para atualizar o `apps-script/SemestreInicial.gs`.

---

## 📁 Arquivos

```
avaliacao-pi/
├── index.html                 # a página (6 abas)
├── css/avaliacao.css          # tema escuro do portal
├── js/
│   ├── config.js              # URL_API (vazia = modo local)
│   ├── dados-iniciais.js      # semestre 2026.2 com os grupos do anexo
│   ├── regras.js              # regras puras (testadas)
│   ├── armazenamento.js       # modo local (localStorage) e compartilhado (Apps Script)
│   └── app.js                 # telas e eventos
├── apps-script/
│   ├── Codigo.gs              # backend (Planilha + Gmail)
│   └── SemestreInicial.gs     # gerado por npm run gerar-gs
├── scripts/gerar-semestre-gs.mjs
└── tests/
```

---

## ⚠️ Observações
- Os **resumos** são links do Google Drive que pedem login. O formulário mostra o link; dá para colar um resumo curto em texto no editor do semestre.
- **Privacidade:** a página é pública e os discentes são menores de idade, por isso aparece **só o primeiro nome** de cada um (grupos do anexo *Projeto Integrador 2026.2*). A regra é automática: se alguém digitar o nome completo no editor, só o primeiro nome é salvo, tanto no modo local quanto na planilha.
- O anexo não informa os **líderes**: preencha nome e e-mail na aba Enviar ao líder ou no editor.
- A página é pública. No modo compartilhado, as sugestões dos professores só aparecem para quem tem chave.

## 📚 Referências
- Google Apps Script, Web Apps: https://developers.google.com/apps-script/guides/web
- Planilhas (`SpreadsheetApp`): https://developers.google.com/apps-script/reference/spreadsheet
- E-mail (`MailApp`): https://developers.google.com/apps-script/reference/mail/mail-app
- Propriedades do script: https://developers.google.com/apps-script/guides/properties
- Trava para gravações simultâneas (`LockService`): https://developers.google.com/apps-script/reference/lock
- Cotas do Apps Script: https://developers.google.com/apps-script/guides/services/quotas
- Elemento `<input type="radio">` (MDN, em inglês): https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/radio
- `localStorage` (MDN): https://developer.mozilla.org/pt-BR/docs/Web/API/Window/localStorage
