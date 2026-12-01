# AGENTS.md

MovieMatch: plataforma (projeto de faculdade) que conecta pessoas por similaridade de gosto em filmes e séries. Prioridade: **simplicidade e o mínimo de código**; evite overengineering.

## Estrutura

Monorepo NX com npm workspaces. NX infere os targets a partir dos `scripts` de cada `apps/*/package.json` (não há `project.json`).

- `apps/www` — Next.js (App Router) + React, porta 3000. Telas: login (`/`), cadastro (`/register`), busca (`/search`, com filtros e "Em cartaz"), filme (`/movies/:id`, avaliar/editar/excluir), histórico (`/history`), perfil (`/profile`) e `/matches`.
- `apps/api` — NestJS (Express) + Prisma, porta 3001. Módulos: auth, movies, ratings, affinity e notifications.
- PostgreSQL 17 via Docker.

## Comandos

Tudo roda via Docker; o `Makefile` é a interface principal, mas o repo também deve funcionar sem ele (comandos `docker compose -f docker/...` no README). Mantenha os dois em sincronia. Scripts do root (`dev`, `build`, `start`, `test`) apenas disparam `nx run-many -t <target>`.

- Formatação: Prettier (`.prettierrc`), via `npm run format` / `make format` (roda no host, não no Docker).
- E2E (Playwright): `make e2e` (ou `npm run e2e`) sobe uma stack isolada (`docker/compose.e2e.yaml`, project `moviematch-e2e`) e roda `e2e/` num container; o login exige e-mail verificado, então os testes leem o link no Mailpit. `e2e/` fica fora dos workspaces de propósito (o `npm ci` do Dockerfile só conhece api/www).
- Storybook (UI): `npm run storybook -w www` (porta 6006, roda no host); stories ficam ao lado dos componentes (`*.stories.tsx`) e em `apps/www/stories`.
- Logs: `make dev` sobe em background; use `make logs s=api|www|db` para acompanhar um serviço.
- Teste único: `docker compose -f docker/compose.yaml run --rm --no-deps api npm exec -w api -- jest -t "nome do teste"`
- Nova migration: `make migrate name=...` (commite a pasta gerada em `apps/api/prisma/migrations`).

## Arquitetura da API (`apps/api`)

Exemplo de referência: `auth` + `users`. Fluxo: controller → service → repository → Prisma.

- `<módulo>/` — controller (HTTP), service (regras), `*.schemas.ts` (zod; validação do body via `common/zod-validation.pipe.ts`).
- `users/` — `user.entity.ts` (entity de domínio) e `user.repository.ts` (único ponto que usa o `PrismaService`; devolve entities, nunca o tipo do Prisma).
- `movies/` — busca de filmes via TMDB (`GET /movies`, `GET /movies/studios`, `GET /movies/:id`, protegidas por `JwtAuthGuard`). `GET /movies`: `q` procura só no título; `genre`, `actor` e `studio` (id de `GET /movies/studios`) são filtros combináveis; sem nada devolve os populares. Sem Prisma: `tmdb.client.ts` é o único ponto que fala com o TMDB; o `id` do filme é o `tmdbId`. Exige `TMDB_READ_ACCESS_TOKEN`.
- `ratings/` — avaliação do usuário por filme (`GET/PUT/PATCH/DELETE /movies/:id/rating`, nota 1–5 + comentário opcional; uma por usuário e filme), histórico (`GET /ratings/history`), notas do usuário para os cartões da busca (`GET /ratings/mine`) e lançamentos em cartaz para a busca (`GET /releases`, mesma regra do e-mail de `notifications/`).
- `affinity/` — `GET /affinity` (matches): `score = similarity × coverage`, calculado a partir de `RatingRepository.findSharedRatings`.
- `prisma/` — `PrismaModule` global.

## Arquitetura do front (`apps/www`): Feature-Based Layered Architecture

- `app/` — só rotas/layout do Next; compõe features, sem lógica de negócio.
- `features/<nome>/` — um diretório por funcionalidade, com suas camadas: `types.ts` (modelos), `api.ts` (acesso à API, via axios) e `ui/` (componentes/hooks). Referência: `features/auth`.
- `shared/` — código sem dono de feature (ex.: `shared/lib/http.ts`, a instância única do axios; `shared/ui/Logo.tsx` e `shared/ui/TopNav.tsx`).
- Dependências só descem: `app` → `features/*/ui` → `features/*/api` → `shared`. Features não importam umas das outras; se algo for comum, vai para `shared`.
- Imports usam o alias `@/` (raiz de `apps/www`). Para novas requisições, sempre use `shared/lib/http.ts`.
- A API libera CORS (`app.enableCors()`) porque o browser chama `NEXT_PUBLIC_API_URL` (padrão `http://localhost:3001`) direto.

## UI e Storybook (obrigatório para qualquer agente)

Toda criação ou alteração de componente de UI em `apps/www` (`features/*/ui`, `shared`, estilos em `app/globals.css`) **deve** vir acompanhada da story correspondente (`*.stories.tsx` ao lado do componente). Delegue isso à skill `storybook-stories` (`.claude/skills/storybook-stories/SKILL.md`): invoque-a antes de dar a tarefa de UI por concluída, e valide com `npm run build-storybook -w www`.

## Docker

- Tudo em `docker/`: um único `Dockerfile` (contexto de build = raiz do repo) com targets `dev` (usado por `compose.yaml`), `api` e `www` (usados por `compose.prod.yaml`). A `.env` de produção fica em `docker/.env`.
- Dev monta `./apps` no container; mudanças em `package.json`/dependências exigem rebuild (`make dev` já usa `--build`).
- O script `dev`/`start` da api roda `prisma migrate deploy` antes de subir.

## Versões fixadas de propósito

- **Nest 11** (não 12): o 12 é ESM-only e quebra Jest/CommonJS sem configuração extra.
- **Prisma 6** (não 7): o 7 exige `prisma.config.ts` e driver adapters.
- `apps/api/tsconfig.json` declara `types: ["node", "jest"]` explicitamente (o TS atual não inclui `@types/*` automaticamente).
