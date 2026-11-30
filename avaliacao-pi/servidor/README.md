# 🗄 Servidor da Avaliação do PI (Node.js + Express + MongoDB)

A página `avaliacao-pi/` é pública (GitHub Pages). Por isso, **nada secreto pode ficar nela**: nem a senha do banco, nem a senha da coordenação, nem os códigos dos professores. Este servidor guarda esses segredos no arquivo `.env` (que **não vai para o GitHub**) e é o único que conversa com o MongoDB.

```
Navegador (página pública)  ──HTTPS──▶  este servidor (.env)  ──▶  MongoDB Atlas
   formulário, relatório...              senha, códigos, regras        banco avaliacao_pi
```

---

## 📦 O que foi criado

### No MongoDB Atlas
Usa o **mesmo cluster** do projeto `api-crud-ete` (a mesma `DATABASE_URL`), mas em **outro banco**: `avaliacao_pi` (o api-crud-ete usa o banco `pessoa`). O banco e as coleções são criados sozinhos na primeira vez que o servidor liga.

| Coleção ("tabela") | O que guarda | Datas registradas |
|---|---|---|
| `semestres` | cada avaliação: título, ano, módulos, contexto, limitações, critérios, professores, grupos, **código de acesso** | `criadoEm`, `atualizadoEm`, `publicadoEm`, `arquivadoEm`, `codigoGeradoEm` |
| `avaliacoes` | uma por professor (e-mail) em cada grupo: notas de 1 a 4, sugestões, nota de 0 a 10 | `criadoEm` (primeiro envio) e `atualizadoEm` (último envio) |
| `envios` | histórico das mensagens aos líderes | `enviadoEm` |

As datas são marcadas **pelo servidor** (não pelo computador de quem usa), em UTC, e a página mostra no horário de Brasília.

### Arquivos
```
servidor/
├── .env.example      # modelo do .env (sem segredos) — este vai para o GitHub
├── .env              # o SEU arquivo com os segredos — NÃO vai para o GitHub
├── .gitignore        # garante que o .env e o node_modules fiquem fora do Git
├── package.json
├── src/
│   ├── index.js      # liga o servidor: lê o .env e conecta no banco
│   ├── app.js        # rotas da API e quem pode fazer o quê
│   ├── repositorio.js# MongoDB (e versão em memória para testes)
│   └── seguranca.js  # senha, códigos de acesso, token e limite de tentativas
└── tests/api.test.mjs
```

---

## 🔐 Como o acesso funciona

| Quem | Como entra | O que pode |
|---|---|---|
| Visitante (alunos) | sem login | ver relatório, dashboard e arquivados (sem sugestões, sem e-mails, sem códigos) |
| Professor(a) | **código de acesso** da avaliação | avaliar os grupos daquela avaliação e ver as sugestões |
| Coordenação | **senha** (`ADMIN_SENHA`) | criar, editar, publicar e excluir avaliações, gerar códigos, enviar resultados aos líderes |

**Código de acesso** (ex.: `PI-2026-2-K7QM-X4TB`)
- Toda avaliação nova **já nasce com um código**. Ele aparece em **⚙️ Gerenciar semestres**, com o botão **📋 Copiar**, para você enviar aos professores.
- **🔄 Gerar novo** cria outro código: o antigo para de funcionar na hora (inclusive para quem já tinha entrado).
- O código só abre a avaliação enquanto ela estiver **publicada**. Rascunho ou arquivada não aceita.
- Maiúsculas, minúsculas e espaços não fazem diferença na hora de digitar.

**Proteções**
- O acesso dura 12 horas na aba do navegador (depois pede de novo).
- 10 senhas ou códigos errados seguidos do mesmo endereço bloqueiam por 15 minutos.
- A API só aceita chamadas do site configurado em `ORIGENS_PERMITIDAS`.

> ⚠️ **Sobre a senha ser o seu e-mail:** funciona como você pediu, mas um e-mail é fácil de adivinhar (está em páginas, assinaturas, grupos). Recomendo trocar `ADMIN_SENHA` por uma frase que só você saiba (ex.: `MinhaAvaliacao#PI-2026!`). Basta mudar no `.env` (e no Render) e reiniciar o servidor.

---

## ⚙️ Configurar o `.env`

1. Na pasta `avaliacao-pi/servidor/`, copie o modelo:
   ```bash
   cp .env.example .env
   ```
2. Preencha cada linha:

| Variável | De onde pegar |
|---|---|
| `DATABASE_URL` | Copie a linha `DATABASE_URL=...` do arquivo **`api-crud-ete/.env`** (é a conexão do seu MongoDB Atlas). Outra forma: [cloud.mongodb.com](https://cloud.mongodb.com) → **Database** → **Connect** → **Drivers** → copie a *connection string* e troque `<password>` pela senha do usuário do banco. |
| `DB_NAME` | Deixe `avaliacao_pi` (fica separado do banco do api-crud-ete). |
| `ADMIN_SENHA` | A senha da coordenação. Hoje é o seu e-mail (veja o aviso acima). |
| `ADMIN_EMAIL` | O e-mail com que **você avalia** os grupos. A nota desse e-mail vale 80% na aba **Notas por Projeto**. Só quem entrou com a senha recebe esse e-mail do servidor. |
| `TOKEN_SEGREDO` | Um texto aleatório comprido. Gere com: `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"` |
| `ORIGENS_PERMITIDAS` | `https://luanacristina.github.io,http://localhost:4600` |
| `PORT` | `3333` |

> O `.env` **nunca** deve ir para o GitHub: o repositório aulasETE é público. Ele já está no `.gitignore` (da raiz e desta pasta). Para conferir antes de um commit: `git status` não pode listar `avaliacao-pi/servidor/.env`.
> Se a senha do MongoDB tiver `@`, `/`, `:` ou `#`, troque por `%40`, `%2F`, `%3A` e `%23` na `DATABASE_URL`.

---

## ▶️ Rodar no computador

```bash
cd avaliacao-pi/servidor
npm install
npm start            # API em http://localhost:3333
```

Em outro terminal, sirva a página:
```bash
cd aulasETE
python3 -m http.server 4600
# abra http://localhost:4600/avaliacao-pi/
```
No `localhost`, a página usa sozinha o servidor da porta 3333.

**Testar sem banco:** `BANCO=memoria npm start` (os dados somem quando desliga).

**Testes automáticos:** `npm test` (13 testes com banco em memória: senha, códigos, troca de código, datas, quem vê o quê, 3 semestres visíveis, CORS e bloqueio por tentativas).

---

## 🌐 Publicar no Render (para a página do GitHub funcionar)

A página pública precisa de um servidor ligado na internet. O [Render](https://render.com) tem plano gratuito.

1. Entre em [dashboard.render.com](https://dashboard.render.com) com a sua conta do GitHub.
2. **New → Blueprint** → escolha o repositório **aulasETE**. O Render lê o arquivo `render.yaml` da raiz e cria o serviço `avaliacao-pi-api`.
3. Ele vai pedir as variáveis marcadas como secretas. Cole os mesmos valores do seu `.env`: `DATABASE_URL`, `ADMIN_SENHA`, `TOKEN_SEGREDO` e `ADMIN_EMAIL`.
4. Aguarde o deploy e copie o endereço (ex.: `https://avaliacao-pi-api.onrender.com`). Teste: `https://avaliacao-pi-api.onrender.com/api/saude` deve mostrar `"ok":true`.
5. **Antes de abrir o acesso, troque a senha do usuário do banco por uma forte** (pelo menos 16 caracteres, com letras, números e símbolos): Atlas → **Database Access** → usuário → **Edit** → **Edit Password** → **Autogenerate Secure Password**. Depois atualize a `DATABASE_URL` no `api-crud-ete/.env`, no `servidor/.env` e no Render.
6. No MongoDB Atlas: **Network Access → Add IP Address → Allow access from anywhere (0.0.0.0/0)**. O Render não tem IP fixo no plano gratuito; a partir daí, **a única proteção do banco é a senha do usuário**, por isso o passo 5 é obrigatório.
7. Em `avaliacao-pi/js/config.js`, coloque o endereço:
   ```js
   const URL_PRODUCAO = 'https://avaliacao-pi-api.onrender.com'
   ```
8. Commit e push. A página pública passa a usar o servidor.

> No plano gratuito, o servidor "dorme" depois de 15 minutos sem uso. O primeiro acesso depois disso demora até ~1 minuto; depois fica rápido.

---

## 🔌 Rotas da API

| Método | Rota | Quem | Faz |
|---|---|---|---|
| GET | `/api/saude` | todos | confere se o servidor está ligado |
| GET | `/api/dados` | todos | semestres, avaliações e envios (filtrados por quem pede) |
| POST | `/api/login` | — | `{ senha }` → acesso da coordenação |
| POST | `/api/acesso` | — | `{ codigo }` → acesso do professor àquela avaliação |
| GET | `/api/sessao` | todos | diz quem está logado |
| POST | `/api/avaliacoes` | professor / coordenação | grava ou atualiza a avaliação (com data e hora) |
| POST | `/api/semestres` | coordenação | cria ou edita uma avaliação (nova já recebe código) |
| POST | `/api/semestres/:id/publicar` | coordenação | publica (e arquiva o mais antigo se passar de 3) |
| POST | `/api/semestres/:id/codigo` | coordenação | gera um novo código de acesso |
| DELETE | `/api/semestres/:id` | coordenação | exclui rascunho |
| POST | `/api/envios` | coordenação | registra o envio ao líder |

O acesso vai no cabeçalho `Authorization: Bearer <token>`.

## 📚 Referências
- MongoDB Node.js Driver: https://www.mongodb.com/docs/drivers/node/current/
- Atlas, lista de IPs (Network Access): https://www.mongodb.com/docs/atlas/security/ip-access-list/
- Express 5: https://expressjs.com/en/5x/api.html
- CORS no Express: https://expressjs.com/en/resources/middleware/cors.html
- dotenv: https://github.com/motdotla/dotenv
- Render, Blueprints (`render.yaml`): https://render.com/docs/blueprint-spec
- Node.js `crypto` (HMAC, `timingSafeEqual`, `randomInt`): https://nodejs.org/api/crypto.html
