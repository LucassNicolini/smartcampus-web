# Smart Campus Web

Front-end do Smart Campus em **Next.js (App Router) + TypeScript + shadcn/ui**, com autenticação **Auth.js (NextAuth v5)**, buscas via **TanStack Query** e atualização em tempo real por **WebSocket**.

A universidade vem do token da sessão e todas as telas exibem apenas os dados dela.

## Stack

| Camada       | Tecnologia                                                |
| ------------ | --------------------------------------------------------- |
| Framework    | Next.js 15 (App Router, Server e Client Components)       |
| UI           | shadcn/ui (new-york) + Tailwind CSS v4 + lucide-react     |
| Gráficos     | shadcn chart (Recharts)                                   |
| Autenticação | Auth.js v5 (Credentials + JWT) expirando à meia-noite     |
| Dados        | TanStack Query v5 (cache, invalidação, sem refetch à toa) |
| Formulários  | react-hook-form + Zod + combobox (Popover + cmdk)         |
| Tempo real   | WebSocket nativo + invalidação das queries                |
| Navegação    | shadcn sidebar (bloco `sidebar-07`, recolhe para ícones)  |

## Como rodar

```bash
cp .env.example .env.local
npm install
npm run dev
```

A API precisa estar rodando (`http://localhost:3334`, porta definida no `.env` dela). O front sobe em `http://localhost:3000`.

### Rodar o web com Docker

Requer Docker Engine/Docker Desktop com containers Linux e Docker Compose v2.
Primeiro suba a API e o banco pelo Compose do repositório `smartcampus-api`, que cria
a rede compartilhada `smartcampus-network`. Depois, dentro deste repositório:

```bash
cp .env.docker.example .env.docker
# Edite .env.docker e defina AUTH_SECRET.
docker compose --env-file .env.docker up -d --build --wait
```

No PowerShell, use `Copy-Item .env.docker.example .env.docker` para copiar o arquivo.
Para gerar um segredo, execute `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.

Abra `http://localhost:3000`. O Dockerfile gera o build de produção do Next.js em
modo `standalone`, incluindo os arquivos estáticos e `public`, e executa o servidor
como usuário sem privilégios. Não é necessário instalar Node.js no host.

`API_URL=http://api:3333/api/v1` é usada pelo servidor para autenticação e consultas
à API pela rede Docker. `NEXT_PUBLIC_API_URL` e `NEXT_PUBLIC_WS_URL` são usadas pelo
navegador; elas devem apontar para endereços acessíveis pelo usuário, como
`http://localhost:3333/api/v1` e `ws://localhost:3333/ws` no ambiente local.
Os dois repositórios devem usar o mesmo `DOCKER_NETWORK`.

Se usar outro domínio ou porta, ajuste `AUTH_URL`, as URLs públicas e o
`CORS_ORIGINS`/`PUBLIC_URL` da API. `WEB_PORT` controla a porta publicada do web.
As variáveis `NEXT_PUBLIC_*` são incorporadas durante o build: após alterá-las,
rode novamente `docker compose --env-file .env.docker up -d --build --wait`.
Para liberar o domínio do bucket no `next/image`, defina `NEXT_PUBLIC_R2_PUBLIC_URL`
antes do build. O build também precisa de acesso à internet para instalar as
dependências e baixar as fontes do Google usadas pelo projeto.

```bash
docker compose --env-file .env.docker logs -f web
docker compose --env-file .env.docker down
```

Pare o web antes de parar o Compose da API para liberar a rede compartilhada.

Variáveis:

| Variável                    | Uso                                                          |
| --------------------------- | ------------------------------------------------------------ |
| `NEXT_PUBLIC_API_URL`       | Base REST da API (`http://localhost:3334/api/v1`)            |
| `NEXT_PUBLIC_WS_URL`        | Endpoint do WebSocket (`ws://localhost:3334/ws`)             |
| `NEXT_PUBLIC_R2_PUBLIC_URL` | Domínio público do bucket R2 (libera o host em `next/image`) |
| `API_URL`                   | Base usada no servidor pelo Auth.js ao validar o login       |
| `AUTH_SECRET`               | Segredo do Auth.js (`npx auth secret`)                       |

## Rotas

### Autenticadas

| Rota                      | Tela                                                                           |
| ------------------------- | ------------------------------------------------------------------------------ |
| `/`                       | Dashboard da universidade: indicadores, gráficos, mapa e últimas movimentações |
| `/activity`               | Lista de atividades com busca, tipo, status e filtro por categoria             |
| `/activity/new`           | Cadastro de atividade: dados, link do projeto, pin no mapa, ODS e responsáveis |
| `/activity/[slug]`        | Tela da atividade: movimentações (ações), informações e local                  |
| `/activity/[slug]/edit`   | Edição da atividade                                                            |
| `/project-template`       | Template da página externa do projeto (pública, sem login)                     |
| `/movement`               | Todas as movimentações das ações, com filtros por nome, ação, usuário e data   |
| `/category`               | Grade com as categorias próprias + os 17 ODS padrão                            |
| `/category/new`           | Cadastro de categoria própria                                                  |
| `/category/[id]`          | Edição da categoria própria                                                    |
| `/category/[id]/activity` | Atividades vinculadas à categoria                                              |
| `/user`                   | Equipe com acesso e seus perfis                                                |
| `/user/new`               | Cadastro de usuário                                                            |
| `/user/[id]`              | Edição do usuário                                                              |
| `/university`             | Dados institucionais e imagem do mapa do campus                                |

### Públicas

| Rota                                   | Tela                                                                                                   |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `/login`                               | Entrada por e-mail e senha                                                                             |
| `/public/[university]/map`             | Mapa do campus com os pins das atividades, busca e filtros                                             |
| `/public/[university]/activity/[slug]` | Painel público da atividade; nas ações, total realizado e movimentações                                |
| `/map`                                 | Resolve as universidades pela API: uma redireciona direto para o mapa dela, mais de uma mostra a lista |

O `middleware.ts` protege tudo que não está em `/login`, `/map`, `/project-template` e `/public/*`, redirecionando para o login com `callbackUrl`.

## Autenticação (Auth.js)

- Provider **Credentials**: o formulário envia e-mail e senha, o `authorize` chama `POST /auth/login` na API e recebe o JWT.
- O token e os dados da universidade ficam no JWT da sessão (`strategy: 'jwt'`), acessíveis via `useSession()`.
- Todas as chamadas autenticadas usam `useApi()`, que injeta `Authorization: Bearer <token>`.
- Tipos da sessão estendidos em `types/next-auth.d.ts` (`role`, `universityId`, `universitySlug`, `accessToken`, `accessTokenExpiresAt`).

A sessão do front acompanha a expiração do token da API, que vence **à meia-noite do dia em que
foi criado** (fuso da universidade). O `expiresAt` devolvido pelo login vira o `expires` da sessão;
o callback `jwt` invalida a sessão quando esse horário passa e o `AppShell` manda o usuário para
`/login`. Não há renovação automática: depois da virada do dia é preciso entrar novamente.

Usuários criados pelo seed da API (mesma senha `smart@123456`):

| Usuário                    | Perfil                    |
| -------------------------- | ------------------------- |
| `admin@smartcampus.dev`    | Administrador             |
| `projetos@smartcampus.dev` | Gerenciamento de projetos |
| `acoes@smartcampus.dev`    | Gerenciamento de ações    |

O administrador acessa todos os cadastros e atividades da universidade. **Gerenciamento de ações**
cria ações, consulta e edita apenas aquelas em que é responsável e lança suas movimentações.
**Gerenciamento de projetos** cria projetos, consulta e edita apenas os projetos em que é responsável.
Novas atividades já vinculam o gestor que as criou. Somente administradores alteram responsáveis.
Para gestores, o dashboard, o mapa e o histórico mostram somente dados dessas atividades;
o grupo Cadastros fica oculto e suas páginas são protegidas também no servidor.
As quatro listagens usam páginas de 10 registros, reiniciando na primeira página ao filtrar.
O dashboard mostra até cinco últimas movimentações e mantém os botões de navegação nos rodapés
dos cards de categorias e movimentações. O usuário não tem campo de cargo.

## Tela de login

Baseada no bloco `login-04` do shadcn (`npx shadcn@latest add login-04`), com os ajustes do projeto:

- formulário à esquerda e, à direita, o logo da Unoesc sobre fundo `#E6E6E7`, separados por uma linha cinza (`border-l border-zinc-300`);
- logo do Smart Campus acima do título (`public/brand/smart-campus-logo.svg`);
- logo da Unoesc (`public/brand/unoesc-logo.png`) centralizado no painel, sem textos embaixo;
- sem login social (Apple, Google e Meta foram removidos);
- no lugar do "Sign up" fica o link **Ver o mapa público de projetos**;
- ao clicar em **Entrar** aparece um toast de carregamento que vira sucesso ou erro;
- o envio valida de verdade: além da resposta do `signIn`, o formulário confirma a sessão com
  `getSession()` antes de comemorar, e só então navega — com `window.location.assign`, e não com o
  roteador do Next, para não cair em RSC já cacheado e voltar para o login;
- validação com react-hook-form + Zod e mensagens em português.

## Navegação e cabeçalho

A navegação usa o bloco `sidebar-07` do shadcn (`npx shadcn@latest add sidebar-07`):

- `components/layout/app-sidebar.tsx` — `Sidebar collapsible="icon"`, com a marca no topo, os grupos
  **Acompanhamento** (dashboard, atividades, movimentações) e **Cadastros** (categorias, usuários, universidade), o
  atalho do mapa público e o menu do usuário no rodapé;
- o botão do cabeçalho (`SidebarTrigger`) recolhe a barra para uma faixa de ícones com tooltip (o
  logo e o avatar ficam com `shrink-0` e os textos com `group-data-[collapsible=icon]:hidden`, para o
  ícone não ser cortado), e a
  `SidebarRail` permite arrastar; no celular a barra abre como `Sheet`;
- `components/layout/app-shell.tsx` monta `SidebarProvider` + `SidebarInset` e mantém a assinatura do
  WebSocket (o status aparece no rodapé da barra).

O **título e a descrição de cada tela vivem no cabeçalho** (`PageShell` / `PageHeader` em
`components/shared/page-header.tsx`), junto das ações da tela — não dentro dos cards. Por exemplo, a
tela da universidade mostra "Configuração da universidade" e "Dados institucionais e o mapa do
campus usado para marcar as atividades" no cabeçalho, e o formulário abaixo só tem os campos.

## Tema

A aplicação tem **apenas o tema claro**: o `next-themes`, o botão de alternar tema e os tokens
`.dark` do `globals.css` foram removidos. O `dark` continua registrado como variante de classe
(`@custom-variant dark (&:is(.dark *))`), então nenhum utilitário `dark:` dos componentes shadcn é
aplicado, nem quando o sistema operacional está em modo escuro.

## Toasts

Todos os avisos aparecem **centralizados no topo da página**, logo abaixo do cabeçalho
(`components/ui/sonner.tsx`: `position="top-center"` com `offset` de 4.75rem, para não cobrir o
título da tela).

## Telas de cadastro

Nenhum cadastro acontece em modal: cada um tem a sua própria tela (`/category/new`, `/user/[id]`,
`/activity/new`, ...). O padrão de todas elas:

- **um único botão** — _Adicionar ..._ ou _Modificar ..._ — que grava tudo (dados, imagens,
  categorias, responsáveis, link do projeto) em uma só ação; não existe botão Cancelar nem salvamento
  em partes;
- o botão fica **no topo da tela**, no cabeçalho, e não no fim do formulário: ele é ligado ao
  `<form>` pelo atributo `form`, então funciona mesmo estando fora dele;
- o formulário não repete textos explicativos: o título e a descrição da tela ficam no **cabeçalho**;
- ao clicar, um **toast de carregamento** ("Cadastrando a categoria...") vira sucesso ou erro
  (`lib/feedback.ts`, `submitWithToast`);
- depois de gravar, o usuário **volta para a listagem** correspondente — a tela não fica aberta
  esperando um novo cadastro.

A tela **Universidade** segue a mesma regra: dados institucionais e mapa são gravados juntos
pelo botão _Modificar universidade_.

No formulário da atividade o campo **Link do projeto** só aparece quando o tipo é _Projeto_, e aí é
obrigatório (URL `http`/`https`, até 500 caracteres); ações são gravadas sem link.

### Exceção: movimentar ação

A **única exceção** à regra do modal é a movimentação de uma ação. O botão _Movimentar ação_ (na
grade de atividades e no topo da tela da atividade, só para os perfis que gerenciam ações) abre o
modal `components/activity/movement-dialog.tsx` com **Nome**, **Descrição**, **Quantidade** (maior
que zero, aceita decimais com vírgula) e **Data** (já vem com o dia de hoje). Ele segue o resto do
padrão: um único botão, _Adicionar movimentação_, com toast de carregamento que vira sucesso ou erro.
Movimentações não são editadas nem excluídas depois de lançadas.

## Grades, filtros e exclusão

- Em toda grade a **primeira coluna é Editar**, com o link para a tela de edição do item.
- Na grade de atividades a coluna seguinte é **Ação**: em projeto mostra o botão _Abrir projeto_
  (abre o link em nova aba; projeto antigo, ainda sem link, mostra _Sem link_) e em ação mostra
  _Movimentar ação_ (só para os perfis que gerenciam ações). A coluna **Movimentado** mostra a soma
  das quantidades movimentadas (`-` nos projetos).
- Toda grade é **paginada em 10 linhas** (`components/shared/data-pagination.tsx`, em cima do
  `pagination` do shadcn): o rodapé mostra "Página X de Y · N itens" e os números com _Anterior_ /
  _Próxima_; com 10 itens ou menos aparece só a contagem.
  - **Paginação na API** (`page` + `perPage`) em atividades, movimentações da atividade, usuários e
    atividades da categoria — o banco devolve só a página pedida;
  - **Paginação no cliente** (`hooks/use-paged-list.ts`) nas listas que a API devolve inteiras, como
    a de categorias;
  - mudar um filtro ou a busca volta para a página 1.
- Toda grade tem uma barra de filtros (`components/shared/filter-bar.tsx`):

| Tela          | Filtros                                                                                                              |
| ------------- | -------------------------------------------------------------------------------------------------------------------- |
| Atividades    | nome, tipo (projeto/ação), status, categorias (combobox de seleção múltipla), início a partir de, encerramento até   |
| Categorias    | nome, situação, uso (todas / apenas com atividades / apenas sem atividades), tipo (padrão ODS / criadas manualmente) |
| Usuários      | nome, perfil, situação                                                                                               |
| Movimentações | nome (também busca na descrição e no título da ação), ação, lançado por, data da movimentação (período)              |

- **Não existe exclusão** em nenhuma tela: categorias, usuários, atividades e movimentações não podem
  ser apagados (a API também não expõe rotas `DELETE` para eles), e movimentações também não são
  editadas. Para retirar algo de circulação use _Usuário ativo_ / _Categoria ativa_ ou o status da
  atividade.
- As 17 categorias dos ODS aparecem como **Padrão** na coluna Editar: são do sistema e não podem ser
  alteradas — apenas consultadas em _Atividades_.

## Limites do dashboard

O dashboard mostra só as primeiras linhas de cada bloco e oferece um caminho para o resto:

| Bloco                    | Mostra          | Botão                                      |
| ------------------------ | --------------- | ------------------------------------------ |
| Atividades recentes      | 5 atividades    | _Ver as N atividades_ → `/activity`        |
| Últimas movimentações    | 6 movimentações | _Ver todas as movimentações_ → `/movement` |
| Atividades por categoria | 5 categorias    | _Ver as N categorias em uso_ → `/category` |

Além dos blocos, o dashboard tem o card **Movimentações no período** e o gráfico **Movimentações
lançadas** (`components/charts/movements-timeline-chart.tsx`, pela data de cada movimentação); a
grade de atividades recentes mostra a coluna **Movimentado**.

Cada categoria do bloco _Atividades por categoria_ (barra do gráfico ou etiqueta) abre
`/category/[id]/activity`, com todos os projetos e ações vinculados a ela.

## Materiais do projeto

Quando a atividade é um **projeto**, o formulário (depois do card _Local no campus_) e a aba
_Informações_ da tela do projeto mostram o card **Materiais do projeto**
(`components/activity/project-kit.tsx`):

- **Baixar imagem da atividade no mapa** — só aparece quando o pin já está marcado. Gera no navegador um
  PNG com a imagem do mapa da universidade no tamanho original e o pin na cor da primeira categoria
  (`lib/map-pin-image.ts`, via canvas). No formulário vale o local escolhido na hora, mesmo antes de
  salvar. A imagem do mapa vem da API, que libera CORS para o front; se o mapa estiver num bucket R2 sem
  CORS, a geração falha com um aviso.
- **Abrir template de página** — abre `/project-template` em nova aba: o mesmo formato da antiga tela
  de projeto (cabeçalho, card de dados, indicadores, gráfico anual, últimos registros, local no campus e
  sobre o projeto), com áreas pontilhadas indicando onde fica cada informação. O gráfico contém
  dados de exemplo identificados, 12 meses e um seletor de ano; o mesmo componente é usado pelo
  repositório Vite `project-template`.
  A rota é pública (`middleware.ts`) para quem monta a página do projeto fora do sistema.

## Tela da atividade

`/activity/[slug]` tem no topo os botões _Página pública_, _Editar_ e, conforme o tipo, _Abrir
projeto_ (projeto, abre o link em nova aba) ou _Movimentar ação_ (ação, abre o modal). As abas são:

- **Movimentações** (só em ações): cards _Total realizado_ e _Movimentações_, um gráfico de área
  _Movimentações por mês_ do shadcn chart (`components/charts/movement-charts.tsx`), com os totais
  de janeiro a dezembro e seletor de ano, e a tabela com data, nome, descrição, quantidade e quem
  lançou, paginada em 10;
- **Informações**: dados da atividade, com o link do projeto (projetos) ou o total realizado (ações);
- **Local**: o pin no mapa do campus.

## Responsáveis da atividade

Uma atividade pode ter **vários responsáveis**. O campo funciona igual ao de categorias
(`components/activity/user-combobox.tsx`): abre um combobox com busca por nome ou e-mail,
marca com check quem já foi escolhido e lista os selecionados como etiquetas removíveis abaixo do
campo. A tela da atividade mostra os responsáveis em etiquetas com o nome de cada um.

No banco existe a tabela de junção `ActivityResponsible`; a API recebe e devolve
`responsibleIds` / `responsibles`.

## Modal do mapa público

Ao clicar em um pin, o modal mostra cada informação com o seu rótulo:
**Título**, **Descrição**, **Categorias**, **Tipo**, **Situação**, **Local**, **Início** e
**Movimentações** (quantidade lançada). O botão _Ver informações gerais_ abre o link do projeto em nova aba quando a
atividade é um projeto; ações (e projetos antigos ainda sem link) vão para a página pública da
atividade (`/public/[university]/activity/[slug]`), que usa os mesmos rótulos. Os cartões abaixo do
mapa têm só o botão _Informações gerais_, com o mesmo destino; para ver a atividade no mapa, clique no
pin. A regra do destino fica em `lib/activity-links.ts`.

## Informações gerais da atividade (pública)

A página `/public/[university]/activity/[slug]` mantém o layout original da tela (card de dados
no topo, bloco de dois terços ao lado do _Local no campus_ e _Sobre a atividade_ no fim). No card de
dados, **Registros** e **Medições** viraram **Movimentações** e **Total realizado**; o seletor de
agrupamento e os gráficos de medição saíram, e no lugar deles, nas ações, fica o gráfico anual
_Movimentações por mês_ (`components/charts/movement-charts.tsx`); e o bloco que listava os últimos registros agora lista as
movimentações da ação (`components/activity/movement-list.tsx`: tabela no desktop, cartões no
celular), atualizadas em tempo real.

O gráfico soma todas as movimentações por mês, independentemente da paginação da lista, e exibe
zero nos meses sem registros. O seletor começa no ano da data de início da atividade; sem essa
data, usa o ano de criação. A soma mensal não é acumulada entre meses. A regra e os testes ficam
em `lib/monthly-movements.ts` e `tests/monthly-movements.test.mjs` (`npm run test:charts`).

## Limite dos textos

| Campo                                                                                                  | Limite         |
| ------------------------------------------------------------------------------------------------------ | -------------- |
| Título da atividade, nome de pessoa, categoria e referência do local                                   | 50 caracteres  |
| Resumo e descrição da atividade, descrição de categoria, descrição da movimentação e descrição do mapa | 400 caracteres |
| Nome da universidade e nome da movimentação                                                            | 80 caracteres  |
| Link do projeto                                                                                        | 500 caracteres |

Os campos têm `maxLength`, então o navegador já impede passar do limite, e a API valida de novo com
Zod (devolve `422` se alguém tentar por fora da tela).

## Nomes longos

Nome de atividade, categoria, usuário ou movimentação não estoura mais o layout:

- nas grades o texto ocupa no máximo duas linhas (`line-clamp-2`) dentro de uma célula com largura
  máxima, com reticências no fim;
- no cabeçalho das telas o título e a descrição também vão até duas linhas;
- no balão do pin do mapa e no modal do mapa público o texto quebra dentro da caixa;
- a quebra usa `wrap-anywhere`, porque um nome sem espaços (`testeeee...`) não quebra com
  `break-words` — ele continuaria esticando o container.

## Datas e imagens nos formulários

- Nenhum campo de data usa o seletor nativo do navegador: filtros de período usam o **Range Calendar**
  e campos de uma data usam o **Calendar** do shadcn, em português
  (`components/shared/date-range-picker.tsx` e `components/shared/date-picker.tsx`, sobre
  `components/ui/calendar.tsx`). No modal de movimentação a data vem do Calendar, já preenchida com
  o dia de hoje.
- Nenhum campo de imagem pede caminho: `components/shared/image-upload-field.tsx` mostra a prévia,
  e é a **própria prévia que abre o seletor de arquivos** do computador — não há botão de trocar. Ao
  escolher, o arquivo sobe na hora (`POST /uploads/file`) com toast de carregamento e a URL devolvida
  é gravada no cadastro. Para tirar a imagem existe um **X no canto superior direito** do quadro, que
  deixa o cadastro sem imagem. Vale para o mapa da universidade e para a imagem da
  categoria — e funciona sem o R2 configurado, porque a API grava em disco e serve em `/uploads`.
- Na tela **Universidade** a imagem do mapa fica no card _Imagem do mapa_, e o mapa é
  exibido depois, em miniatura: **clicar nele abre o mapa em tela cheia** num diálogo responsivo (com
  os pins das atividades). As dimensões da imagem do mapa são medidas automaticamente no envio, então
  não existem mais campos de largura e altura — e essas colunas também saíram do banco: o `CampusMap`
  mede a proporção da própria imagem quando ela carrega.

## Mapa do campus e pins

- `components/map/campus-map.tsx` renderiza a imagem do mapa e posiciona os pins com `left: x%` / `top: y%`, o que mantém a marcação correta em qualquer resolução.
- `components/map/map-location-picker.tsx` abre o mapa em um diálogo; o clique converte a posição do cursor em porcentagem e mostra o pin de rascunho antes de confirmar.
- No cadastro da atividade o local é salvo junto (`mapX`, `mapY`, `locationLabel`); na tela da atividade é possível alterar o pin depois (`PUT /activities/:id/location`).
- A imagem de exemplo `public/campus-map.svg` (1600x1000) é usada enquanto a universidade não envia o mapa real. Prefira imagens em 16:10.
- No mapa público a descrição do mapa aparece **acima da imagem**, logo abaixo do campo de busca por nome.
- Ao lado da busca por nome fica o select **Tipo** (_Todos_, _Projetos_, _Ações_). Como a linha da busca quebra quando falta espaço, no celular ele desce para baixo do campo. O valor vai como `kind` para a lista de atividades e para a de categorias.
- O mapa público e a página pública da atividade mantêm o layout original, centralizado em até 1280 px (`mx-auto max-w-7xl`).
- **Zoom**: os mapas grandes (mapa público, dashboard, local da atividade e o diálogo de marcar o pin) têm dois botões no canto superior direito da imagem, _Aumentar zoom_ e _Diminuir zoom_, de 100% até 300% de 50% em 50%. Ao aproximar, a imagem passa a rolar dentro do quadro (o quadro não muda de tamanho) e o zoom mantém o centro do que estava na tela. Os pins continuam em porcentagem da imagem, então acompanham o zoom sem sair do lugar, e o clique para marcar o local continua exato em qualquer aproximação. Trocar a imagem do mapa volta o zoom para 100%.

## Categorias e ODS

- Os 17 ODS chegam da API como categorias de sistema e cada um tem imagem vetorial própria em `public/sdg/sdg-1.svg` ... `sdg-17.svg`.
- No cadastro da atividade as categorias são escolhidas em um **combobox de seleção múltipla** (`components/activity/category-combobox.tsx`): quando a universidade não tem categorias próprias aparecem apenas os 17 ODS; ao criar categorias elas entram em um segundo grupo, abaixo dos ODS. O combobox tem busca, marca as escolhidas com check e lista as selecionadas como etiquetas removíveis.
- Categorias próprias da universidade escolhem a imagem no cartão **Imagem vetorial** do cadastro:
  - no topo, uma amostra grande da imagem sobre a cor escolhida, com o nome da opção e as três medidas usadas no sistema (32, 24 e 18 px), para conferir antes de salvar;
  - abaixo, a **galeria** (`public/icons/custom-*.svg`) em cartões com a imagem sobre a cor da categoria e o nome de cada uma; a escolhida fica com borda destacada e um check no canto;
  - por último, **Imagem própria**, para enviar um arquivo do computador (SVG, PNG ou WEBP), que substitui a opção da galeria.
- `npm run generate:icons` regenera os SVGs dos ODS e da galeria (`scripts/generate-sdg-icons.mjs`).
- No mapa público o filtro de categorias fica **abaixo do mapa** e lista **apenas as categorias que têm atividade** naquele mapa — categoria sem atividade não aparece (nem os ODS não usados). Sem nenhuma selecionada aparecem todas as atividades da universidade; ao clicar, apenas as categorias marcadas. Quando nenhuma categoria tem atividade, a barra não é exibida.
- A barra (`components/filters/category-filter-bar.tsx`) mostra **só o ícone** de cada categoria (44 px), com o nome em tooltip ao passar o mouse, e os ícones quebram linha quando não cabem. Um badge vermelho redondo no canto superior direito do ícone mostra quantas atividades a categoria tem (acima de 99 mostra `99+`).
- Os totais respeitam o filtro **Tipo**: com _Projetos_ ou _Ações_ selecionado, a contagem considera só as atividades daquele tipo, e as categorias que ficam com zero somem da barra e saem da seleção. A busca por nome e a seleção de categorias não mudam a lista, então dá para trocar a seleção sem perder as opções.
- A tela administrativa de atividades continua com todas as categorias no filtro, inclusive as sem uso.

## Tempo real

`hooks/use-realtime.ts` abre o WebSocket e, a cada evento, invalida somente as queries afetadas (`lib/query-keys.ts`):

- O painel administrativo assina `university:<id>` usando o JWT da sessão (assinatura feita no `AppShell`, valendo para todas as telas internas).
- A página pública da atividade assina `activity:<id>` sem token, permitido porque a atividade é pública.
- O mapa público assina `public-university:<id>` (só com o slug, sem token): ação nova, pin movido e
  movimentação lançada aparecem no mapa, nos cartões e nos contadores das categorias sem F5.
- Eventos: `movement.created`, `activity.created`, `activity.updated`, `category.changed`, `university.updated`.
- Reconexão automática a cada 4 s se a conexão cair (sem indicador na tela: a atualização acontece em silêncio).

Resultado: quando alguém lança uma movimentação, o dashboard interno e a página pública da ação atualizam os totais, o gráfico e a lista de movimentações sem reload.

## Cache das buscas

Todas as leituras passam pelo TanStack Query (`hooks/use-queries.ts`) com `staleTime` de 60 s e sem refetch ao focar a janela. As mutações e os eventos de WebSocket invalidam apenas os prefixos relacionados, evitando buscas desnecessárias.

## Upload de imagens

`lib/upload.ts` manda o arquivo escolhido para `POST /uploads/file` e recebe a URL pública. Com as
variáveis `R2_*` preenchidas na API o arquivo vai para o bucket Cloudflare R2; sem elas, a própria API
grava em disco e serve em `/uploads`, então o upload funciona em desenvolvimento sem configuração
nenhuma.

## Estrutura

```
app/
  (app)/                 telas autenticadas (dashboard, atividades, categorias, ...)
  public/[university]/   mapa público e informações gerais da atividade
  login/                 tela de login
  api/auth/[...nextauth] handlers do Auth.js
auth.ts                  configuração do Auth.js
middleware.ts            proteção de rotas
components/
  ui/                    componentes shadcn/ui
  layout/                shell (SidebarProvider) e sidebar
  map/                   mapa do campus e seletor de local
  charts/                movements-timeline-chart e category-distribution-chart
  activity/              formulário, tabela, comboboxes, modal e lista de movimentações
  category/, user/, auth/, filters/, shared/
hooks/                   use-api, use-queries, use-realtime
lib/                     cliente HTTP, tipos, formatação, query keys, upload, toasts de salvamento,
                         links da atividade
public/                  mapa de exemplo, ícones dos ODS e da galeria, marca de exemplo (brand/)
scripts/                 gerador dos SVGs
```

## Scripts

| Script                   | Descrição                         |
| ------------------------ | --------------------------------- |
| `npm run dev`            | Ambiente de desenvolvimento       |
| `npm run build`          | Build de produção                 |
| `npm start`              | Servidor de produção              |
| `npm run lint`           | ESLint (flat config) + Prettier   |
| `npm run typecheck`      | `tsc --noEmit`                    |
| `npm run generate:icons` | Regenera os SVGs dos ODS e ícones |
