# Aula Interativa

Plataforma de apresentação interativa em sala de aula, ao estilo Mentimeter. O professor
projeta os slides e conduz a aula por um painel próprio; os estudantes participam ao vivo
pelo celular — sem instalar nada, sem criar conta, só escaneando um QR code.

> Este projeto é uma versão genérica, sem identidade institucional, pronta para ser adaptada
> ao logo/cores/conteúdo de qualquer escola, universidade ou curso.

## Funcionalidades

**Para o professor:**
- **Dashboard** — biblioteca de apresentações (as suas, criadas no próprio navegador, mais
  uma aula de exemplo incluída).
- **Editor** — cria e edita apresentações pela interface: lista de slides, prévia do slide
  projetado, tipo de widget, título e opção de mostrar resultados em tempo real.
- **Apresentação** — tela de projeção com três modos: Visão Professor, Visão Estudante
  (pré-visualização) e Lado a Lado. Navegação por slide, notas do apresentador, cronômetro,
  Q&A ao vivo com upvote, e um gerador de QR code para os estudantes entrarem.
- **Resumo em HTML** (`?view=resumo` ou tecla `R`) — gera automaticamente uma página
  imprimível/exportável em PDF a partir do deck ativo, com o conteúdo expositivo e o gabarito
  dos quizzes.
- Tema claro/escuro por dispositivo (cada pessoa escolhe o próprio, sem afetar as outras).

**Para o estudante:**
- Entra pelo QR code ou link direto (`?view=student`), sem login.
- Responde em tempo real: **enquete (poll)**, **nuvem de palavras**, **quiz com gabarito**,
  **escala de concordância (1–5)** e **mural de ideias com upvote**.

## Como funciona a sincronização

Cada dispositivo conectado consulta o servidor (`GET /api/state`) a cada 800ms, e toda
interação vira um `POST /api/state/action` — assim um voto no celular de um estudante aparece
na tela do professor, e trocar de slide chega em todos os celulares. Ações exclusivas do
professor (trocar slide, zerar votação, marcar pergunta como respondida) exigem um PIN
validado no servidor. O estado fica em memória no processo do servidor (sem banco de dados) —
reinicia limpo a cada deploy, o que é aceitável para o caso de uso (uma aula por vez).

Apresentações criadas no Editor ficam salvas no `localStorage` do navegador do professor (não
há conceito de login/múltiplos usuários neste app). Ao clicar "Apresentar", uma cópia
sanitizada é publicada no servidor (`POST /api/deck/:slug/publish`, também protegido por PIN)
para que os estudantes consigam buscar o conteúdo — mesma vida útil efêmera do resto do
estado.

## Segurança

- **PIN do professor** (`PRESENTER_PIN`): protege trocar de slide, zerar votação, marcar Q&A
  como respondida e publicar apresentações — rejeitado no servidor sem ele, mesmo chamando a
  API diretamente. Sem essa variável de ambiente definida, o servidor gera um PIN aleatório a
  cada reinício e mostra nos logs. O navegador do professor guarda o PIN após a primeira vez.
- **Conteúdo filtrado para estudantes**: a rota do estudante busca os slides via
  `/api/deck/:slug`, que remove notas do apresentador e gabarito (`isCorrect`/`explanation`)
  antes de responder — esse conteúdo nunca chega ao navegador do estudante, nem no
  código-fonte da página (a Visão Professor carrega os dados completos por um caminho de
  código separado, nunca baixado pelo estudante).
- Textos enviados por estudantes (nuvem de palavras, mural, Q&A) têm limite de tamanho e as
  listas têm um teto de itens, validados no servidor.

## Rodando localmente

Pré-requisitos: Node.js 20+ (ou Bun).

```bash
npm install    # ou: bun install
npm run dev    # ou: bun run dev
```

Acesse `http://localhost:3000`. Visão do estudante direta: `?view=student`.

### Build de produção

```bash
npm run build
npm run start
```

### Deploy no Render

O `render.yaml` incluído já configura o serviço (build, start, health check) e gera um
`PRESENTER_PIN` aleatório automaticamente no primeiro deploy — defina essa variável de
ambiente manualmente se quiser um PIN fixo.

## Personalizando

- **Logo**: `src/components/AppLogo.tsx` — troque o SVG/cores/texto pelo logo da sua
  instituição ou produto.
- **Cores e tipografia**: `src/index.css` — tokens centralizados (`--bg-base`,
  `--accent-primary`, etc.), com um segundo conjunto de valores para o tema claro. Todo o
  resto do app consome essas variáveis via utilitários Tailwind (`bg-bg-base`,
  `text-accent-primary`...), então trocar os valores já re-tematiza tudo.
- **Apresentações**: crie pela interface (Dashboard → Nova apresentação → Editor), ou adicione
  um arquivo em `src/data/decks/` seguindo o formato de `sampleLesson.ts` e registre em
  `src/data/decks/index.ts`.

## Estrutura do projeto

```
server.ts                     Express: API de estado, deck redigido p/ estudante, publish
src/App.tsx                   Roteamento por query string (?view=student | ?view=resumo | padrão)
src/components/AppShell.tsx   Shell do professor: abas Dashboard / Editor / Apresentação
src/components/dashboard/     Biblioteca de apresentações
src/components/editor/        Editor de slides
src/components/Presentation*  Tela de projeção, renderização de slide, widgets
src/components/Student*       Rota e tela do estudante (bundle separado, sem gabarito/notas)
src/data/decks/                Conteúdo das aulas (deck de exemplo incluso)
src/utils/votingEngine.ts     Sincronização cliente (BroadcastChannel + polling no servidor)
src/utils/userDecksStore.ts   CRUD local (localStorage) das apresentações do professor
```

## Licença

MIT — veja [LICENSE](./LICENSE).
