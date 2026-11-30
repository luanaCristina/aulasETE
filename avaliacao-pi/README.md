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
| 🧮 Notas por Projeto | Avaliação 3: nota da coordenação (80%) + média dos professores escolhidos (20%). **Só aparece para a coordenação** | `#notas` |

---

## 📝 Como os professores avaliam

1. Abra **Avaliar** e digite o **código de acesso** que a coordenação enviou (ex.: `PI-2026-2-K7QM-X4TB`). Sem o código, o formulário não aparece.
2. Digite seu **nome** e seu **e-mail** (ficam salvos no navegador) e escolha o módulo.
3. Clique no grupo. Aparecem o **Título do PI**, a **Turma**, os **Discentes** e o link do **Resumo**.
4. Em cada item, marque **uma única opção**: `1 - Insuficiente`, `2 - Regular`, `3 - Bom` ou `4 - Excelente`.
5. Escreva as **sugestões e anotações** (item f) e a **nota de 0 a 10**.
6. Clique em **Enviar avaliação**. O grupo passa a mostrar "✔ avaliado", com a **data e hora do envio** (e da última alteração, se enviar de novo). As datas também aparecem no Relatório e ficam guardadas no banco.

Cada professor tem **uma avaliação por grupo**: enviar de novo substitui a anterior. O **e-mail identifica o avaliador** (dois professores com o mesmo nome não se misturam) e não aparece para os alunos. A nota final do grupo é a **média das notas** de todos os professores.

### Itens avaliados

| Item | Pergunta | Módulo 1 | Módulo 2 |
|------|----------|:--:|:--:|
| a) | O cadastro, visualizar, editar e deletar estão funcionando (parte servidor)? | ✅ | ✅ |
| b) | O cadastro, leitura (read), edição e exclusão estão sendo refletidos no MongoDB? | ✅ | ✅ |
| c) | Tem um array ou lista no código? | ✅ | ✅ |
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
   Abre o seu programa de e-mail (Gmail, Outlook…) com tudo preenchido. Confira e envie por lá. O envio fica registrado no banco com data e hora.

Os envios ficam no **Histórico de envios**.

---

## ⚙️ Preparar o próximo semestre

Esta aba (e **Enviar ao líder**) só abre com a **senha da coordenação**. Toda avaliação criada **já recebe o seu código de acesso** e a **data e hora de criação**; os dois aparecem na tabela, com os botões **📋 Copiar** (para mandar aos professores) e **🔄 Gerar novo** (o código antigo para de funcionar).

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

## 🧮 Notas por Projeto (Avaliação 3)

Aba exclusiva da coordenação: só aparece depois de entrar com a **senha da coordenação**. Para quem não entrou, `#notas` pede a senha.

| Coluna | Como é calculada |
|---|---|
| Projeto e Alunos | título do PI e primeiro nome dos discentes |
| **Coordenação (80%)** | a nota que a coordenação deu ao projeto × 0,8. Quem recebeu **10** fica com **8** |
| **Média dos professores (20%)** | a média das notas dos professores **marcados** na aba × 0,2. Média **10** vira **2** |
| **Avaliação 3** | soma das duas colunas. Ex.: 10 da coordenação (8) + média 10 dos professores (2) = **10** |

- A nota da coordenação é a avaliação feita com o e-mail configurado em `ADMIN_EMAIL` no servidor (o seu). Dá para trocar no campo **"Nota da coordenação (80%) vem de"**.
- Marque ou desmarque os professores que entram na média de 20%. A coordenação nunca entra nessa média.
- Se faltar uma das duas notas, a linha aparece como **incompleta** e o total mostra só a parte que existe.
- A explicação completa aparece na legenda no topo da aba. Também há **Imprimir / PDF** e **Baixar CSV**.

---

## 💾 Onde os dados ficam

Num **servidor Node.js** (pasta [`servidor/`](servidor/)) ligado ao **MongoDB Atlas**, no banco `avaliacao_pi` (o mesmo cluster do projeto api-crud-ete, em outro banco). A página é pública e **não guarda nenhum segredo**: a senha do banco, a senha da coordenação e os códigos ficam só no `.env` do servidor, que não vai para o GitHub.

**Tudo sobre o servidor, o `.env` e como publicar: [`servidor/README.md`](servidor/README.md).**

| Quem | Como entra | Vê / faz |
|---|---|---|
| Alunos e visitantes | sem login | relatório, dashboard e arquivados (sem sugestões, sem e-mails, sem códigos) |
| Professores | código de acesso da avaliação | avaliam e veem as sugestões |
| Coordenação | senha | criam e publicam avaliações, geram códigos, enviam resultados |

O selo no topo mostra quem está conectado: **Visitante**, **Professor(a) · 2026-2** ou **Coordenação**. O botão **Sair** encerra o acesso nesta aba.

Enquanto o servidor não estiver publicado (endereço vazio em [`js/config.js`](js/config.js)), a página mostra "Servidor da avaliação não configurado".

### No celular
A página se ajusta à tela: as abas rolam para o lado, cada item do formulário vira um bloco com as 4 opções lado a lado, e as tabelas grandes rolam dentro do próprio quadro.

---

## 🧪 Testes

```bash
cd avaliacao-pi
npm test
```

- `tests/regras.test.mjs` (19 testes, sem instalar nada): dados do anexo, critérios por módulo, validação (e-mail do professor, uma opção de 1 a 4, nota de 0 a 10), substituição da avaliação pelo e-mail, média dos professores selecionados, novo semestre a partir de módulos, regra dos 3 visíveis, mensagem do líder, primeiro nome, Avaliação 3 (80% + 20%).
- `servidor/tests/api.test.mjs` (13 testes, banco em memória): senha da coordenação, código de acesso, troca de código, datas de criação e envio, quem vê o quê, CORS e bloqueio por tentativas erradas.

O comando acima roda os dois (o servidor precisa de `npm install` em `servidor/` antes).

---

## 📁 Arquivos

```
avaliacao-pi/
├── index.html                 # a página (6 abas)
├── css/avaliacao.css          # tema escuro do portal
├── js/
│   ├── config.js              # endereço do servidor (URL_PRODUCAO)
│   ├── dados-iniciais.js      # semestre 2026.2 com os grupos do anexo
│   ├── regras.js              # regras puras (testadas)
│   ├── armazenamento.js       # conversa com o servidor (API)
│   └── app.js                 # telas e eventos
├── servidor/                  # API Node + MongoDB (README próprio; .env fora do Git)
└── tests/
```

---

## ⚠️ Observações
- Os **resumos** são links do Google Drive que pedem login. O formulário mostra o link; dá para colar um resumo curto em texto no editor do semestre.
- **Privacidade:** a página é pública e os discentes são menores de idade, por isso aparece **só o primeiro nome** de cada um (grupos do anexo *Projeto Integrador 2026.2*). A regra é automática: se alguém digitar o nome completo no editor, só o primeiro nome é salvo, tanto na página quanto no servidor.
- O anexo não informa os **líderes**: preencha nome e e-mail na aba Enviar ao líder ou no editor.
- A página é pública. As sugestões e os e-mails dos professores só aparecem para quem entrou com código ou senha.

## 📚 Referências
- Servidor, banco e publicação: veja as referências em [`servidor/README.md`](servidor/README.md)
- Elemento `<input type="radio">` (MDN, em inglês): https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/radio
- `localStorage` (MDN): https://developer.mozilla.org/pt-BR/docs/Web/API/Window/localStorage
