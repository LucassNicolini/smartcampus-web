# Smart Campus Web

Front-end do Smart Campus em **Next.js (App Router) + TypeScript + shadcn/ui**, com autenticação **Auth.js (NextAuth v5)**, buscas via **TanStack Query** e atualização em tempo real por **WebSocket**.

A aplicação é multi-institucional: a universidade vem do token da sessão e todas as telas exibem apenas os dados dela.

## Stack

| Camada        | Tecnologia                                             |
| ------------- | ------------------------------------------------------ |
| Framework     | Next.js 15 (App Router, Server e Client Components)     |
| UI            | shadcn/ui (new-york) + Tailwind CSS v4 + lucide-react    |
| Gráficos      | shadcn chart (Recharts)                                 |
| Autenticação  | Auth.js v5 com provider Credentials + JWT               |
| Dados         | TanStack Query v5 (cache, invalidação, sem refetch à toa) |
| Formulários   | react-hook-form + Zod                                   |
| Tempo real    | WebSocket nativo + invalidação das queries              |
| Tema          | next-themes (claro/escuro)                              |

## Como rodar

```bash
cp .env.example .env.local
npm install
npm run dev
```

A API precisa estar rodando (`http://localhost:3333`). O front sobe em `http://localhost:3000`.

Variáveis:

| Variável                         | Uso                                                        |
| -------------------------------- | ---------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`            | Base REST da API (`http://localhost:3333/api/v1`)          |
| `NEXT_PUBLIC_WS_URL`             | Endpoint do WebSocket (`ws://localhost:3333/ws`)           |
| `NEXT_PUBLIC_DEFAULT_UNIVERSITY` | Slug usado pelo atalho `/map`                               |
| `NEXT_PUBLIC_R2_PUBLIC_URL`      | Domínio público do bucket R2 (libera o host em `next/image`) |
| `API_URL`                        | Base usada no servidor pelo Auth.js ao validar o login      |
| `AUTH_SECRET`                    | Segredo do Auth.js (`npx auth secret`)                      |

## Rotas

### Autenticadas

| Rota               | Tela                                                                     |
| ------------------ | ------------------------------------------------------------------------ |
| `/`                | Dashboard da universidade: indicadores, gráficos, mapa e últimos registros |
| `/activity`        | Lista de atividades com busca, tipo, status e filtro por categoria        |
| `/activity/new`    | Cadastro de atividade: dados, pin no mapa, ODS e medições                 |
| `/activity/[slug]` | Painel da atividade (gráficos), registros, medições, local e edição       |
| `/category`        | Categorias próprias da universidade + os 17 ODS padrão                    |
| `/metric`          | Catálogo de tipos de medição (chuva, energia, vento, resíduos...)         |
| `/device`          | Tokens dos dispositivos IoT e exemplo de envio                            |
| `/user`            | Equipe com acesso e seus perfis                                           |
| `/university`      | Identidade da universidade e imagem do mapa do campus                     |

### Públicas

| Rota                                    | Tela                                                            |
| --------------------------------------- | --------------------------------------------------------------- |
| `/login`                                | Entrada por e-mail e senha                                      |
| `/public/[university]/map`              | Mapa do campus com os pins das atividades, busca e filtros       |
| `/public/[university]/activity/[slug]`  | Dashboard público da atividade com gráficos e registros          |
| `/map`                                  | Atalho que redireciona para o mapa da universidade padrão        |

O `middleware.ts` protege tudo que não está em `/login`, `/map` e `/public/*`, redirecionando para o login com `callbackUrl`.

## Autenticação (Auth.js)

- Provider **Credentials**: o formulário envia e-mail e senha, o `authorize` chama `POST /auth/login` na API e recebe o JWT.
- O token e os dados da universidade ficam no JWT da sessão (`strategy: 'jwt'`), acessíveis via `useSession()`.
- Todas as chamadas autenticadas usam `useApi()`, que injeta `Authorization: Bearer <token>`.
- Tipos da sessão estendidos em `types/next-auth.d.ts` (`role`, `universityId`, `universitySlug`, `accessToken`).

## Mapa do campus e pins

- `components/map/campus-map.tsx` renderiza a imagem do mapa e posiciona os pins com `left: x%` / `top: y%`, o que mantém a marcação correta em qualquer resolução.
- `components/map/map-location-picker.tsx` abre o mapa em um diálogo; o clique converte a posição do cursor em porcentagem e mostra o pin de rascunho antes de confirmar.
- No cadastro da atividade o local é salvo junto (`mapX`, `mapY`, `locationLabel`); na tela da atividade é possível alterar o pin depois (`PUT /activities/:id/location`).
- A imagem de exemplo `public/campus-map.svg` (1600x1000) é usada enquanto a universidade não envia o mapa real. Prefira imagens em 16:10.

## Categorias e ODS

- Os 17 ODS chegam da API como categorias de sistema e cada um tem imagem vetorial própria em `public/sdg/sdg-1.svg` ... `sdg-17.svg`.
- Categorias próprias da universidade escolhem uma imagem da galeria (`public/icons/custom-*.svg`), uma URL ou um upload para o R2.
- `npm run generate:icons` regenera os SVGs dos ODS e da galeria (`scripts/generate-sdg-icons.mjs`).
- No mapa público o filtro de categorias fica na parte inferior: sem nenhuma selecionada aparecem todas as atividades da universidade; ao clicar, apenas as categorias marcadas.

## Tempo real

`hooks/use-realtime.ts` abre o WebSocket e, a cada evento, invalida somente as queries afetadas (`lib/query-keys.ts`):

- O painel administrativo assina `university:<id>` usando o JWT da sessão (assinatura feita no `AppShell`, valendo para todas as telas internas).
- As telas públicas assinam `activity:<id>` sem token, permitido porque a atividade é pública.
- Eventos: `record.created`, `record.updated`, `record.deleted`, `activity.*`, `metric.*`, `category.changed`, `university.updated`.
- Reconexão automática a cada 4 s se a conexão cair; o status aparece no rodapé da sidebar e no cabeçalho das páginas públicas.

Resultado: quando um sensor envia uma medição, o dashboard (interno e público) atualiza os números, os gráficos e a lista de registros sem reload.

## Cache das buscas

Todas as leituras passam pelo TanStack Query (`hooks/use-queries.ts`) com `staleTime` de 60 s e sem refetch ao focar a janela. As mutações e os eventos de WebSocket invalidam apenas os prefixos relacionados, evitando buscas desnecessárias.

## Upload de imagens (R2)

`lib/upload.ts` pede uma URL pré-assinada à API (`POST /uploads/presign`) e envia o arquivo direto para o bucket. Enquanto as variáveis `R2_*` não estiverem preenchidas na API, os campos de upload aparecem desabilitados com aviso e a aplicação segue usando URLs/imagens locais.

## Estrutura

```
app/
  (app)/                 telas autenticadas (dashboard, atividades, categorias, ...)
  public/[university]/   mapa público e dashboard público da atividade
  login/                 tela de login
  api/auth/[...nextauth] handlers do Auth.js
auth.ts                  configuração do Auth.js
middleware.ts            proteção de rotas
components/
  ui/                    componentes shadcn/ui
  layout/                shell, sidebar, header, tema
  map/                   mapa do campus e seletor de local
  charts/                gráficos de métrica, série e categorias
  activity/              formulário, medições e registros
  category/, auth/, filters/, shared/
hooks/                   use-api, use-queries, use-realtime
lib/                     cliente HTTP, tipos, formatação, query keys, upload
public/                  mapa de exemplo, ícones dos ODS e da galeria
scripts/                 gerador dos SVGs
```

## Scripts

| Script                    | Descrição                          |
| ------------------------- | ---------------------------------- |
| `npm run dev`             | Ambiente de desenvolvimento         |
| `npm run build`           | Build de produção                   |
| `npm start`               | Servidor de produção                |
| `npm run lint`            | ESLint (flat config) + Prettier      |
| `npm run typecheck`       | `tsc --noEmit`                       |
| `npm run generate:icons`  | Regenera os SVGs dos ODS e ícones    |
