# SCRUM-22 Novidades por e-mail — Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ao salvar uma avaliação com nota ≥ 4, enviar ao usuário um e-mail com até 5 filmes em cartaz dos gêneros que ele mais gostou.

**Architecture:** `TmdbClient.nowPlaying()` + `MailService.sendNewReleasesEmail()` + `NotificationsService` (recebe as avaliações por parâmetro, evitando ciclo de módulos) + gatilho em segundo plano no `RatingsService`, chamado pelo `RatingsController`.

**Tech Stack:** NestJS 11, Jest, nodemailer, TMDB, Playwright + Mailpit (e2e).

**Spec:** `docs/superpowers/specs/2026-11-29-scrum-22-novidades-por-email-design.md`

## Global Constraints

- Branch nova `feat/scrum-22-novidades-email`, criada a partir do HEAD atual (o e2e vive nesta linha de commits).
- Sem mudança em `apps/www` (nada de componente/story). Sem migration (Prisma intocado).
- Só o `TmdbClient` fala com o TMDB; só o `MailService` envia e-mail.
- Textos e comentários em pt-BR; formatar com `npm run format`.
- Nota "gostou" = `value >= 4` (`LIKE_THRESHOLD`); no máximo 5 filmes no e-mail.
- Teste unitário: `docker compose -f docker/compose.yaml run --rm --no-deps api npm exec -w api -- jest <arquivo>`.

## Review Focus

- Título de filme com HTML (`<script>`) → escapado no e-mail (Task 2).
- TMDB lento/fora do ar ao avaliar → a resposta da avaliação segue normal, erro só logado (Task 4).
- Nota < 4, ou `PATCH` só com `comment` → nenhum e-mail (Task 4).
- Filme em cartaz que o usuário já avaliou → não aparece no e-mail (Task 3).
- Nenhum gênero resolvido (`getMovie` nulo) ou nenhum filme em cartaz do gênero → não envia e-mail vazio (Task 3).

---

### Task 1: `TmdbClient.nowPlaying` (SCRUM-94)

**Files:**
- Modify: `apps/api/src/movies/tmdb.client.ts`
- Test: `apps/api/src/movies/tmdb.client.spec.ts`

**Interfaces:**
- Produces: `nowPlaying(): Promise<MovieSummary[]>`

- [ ] **Step 1:** `git switch -c feat/scrum-22-novidades-email`.
- [ ] **Step 2: Teste** `describe('nowPlaying')`: `'chama /movie/now_playing e traduz o resultado'` — com `fetchFn` devolvendo `{ results: [movie] }`, `calledUrl().pathname` é `/3/movie/now_playing` e o resultado é o mesmo `MovieSummary` esperado em `searchByTitle`; `'devolve [] em 404'`.
- [ ] **Step 3:** Rodar o spec; esperado: FAIL (`nowPlaying is not a function`).
- [ ] **Step 4:** Implementar `nowPlaying()` como `return this.list('/movie/now_playing', {})`.
- [ ] **Step 5:** Rodar o spec; esperado: PASS.
- [ ] **Step 6:** Commit `feat(api): filmes em cartaz no TmdbClient`.

### Task 2: `MailService.sendNewReleasesEmail` (SCRUM-96)

**Files:**
- Modify: `apps/api/src/mail/mail.service.ts`
- Test: `apps/api/src/mail/mail.service.spec.ts`

**Interfaces:**
- Consumes: `MovieSummary` de `../movies/tmdb.client`.
- Produces: `sendNewReleasesEmail(email: string, movies: MovieSummary[]): Promise<void>`

- [ ] **Step 1: Testes** (seguir o padrão do spec existente, com `sendMail` mockado):
  - `'envia para o e-mail com assunto de lançamentos e título, ano e pôster de cada filme'`: `sendMail` chamado com `to: email`, `subject` contendo `lançamentos`, e `html` contendo `Amélie`, `2001` e a `posterUrl`.
  - `'escapa HTML no título'`: filme com título `<script>x</script>` → `html` não contém `<script>` e contém `&lt;script&gt;`.
  - `'ano e pôster nulos não quebram o e-mail'`: `year: null`, `posterUrl: null` → `html` não contém `null` nem `undefined`.
- [ ] **Step 2:** Rodar; esperado: FAIL.
- [ ] **Step 3:** Implementar o método em `mail.service.ts` (mesmo `from` do e-mail de verificação) com uma função `escapeHtml` local; pôster só renderiza se `posterUrl` existir.
- [ ] **Step 4:** Rodar; esperado: PASS.
- [ ] **Step 5:** Commit `feat(api): e-mail de novidades de lançamentos`.

### Task 3: `NotificationsService` (SCRUM-95)

**Files:**
- Create: `apps/api/src/notifications/notifications.service.ts`, `notifications.module.ts`, `notifications.service.spec.ts`
- Modify: `apps/api/src/ratings/rating.entity.ts` (exportar `LIKE_THRESHOLD = 4`)

**Interfaces:**
- Consumes: `TmdbClient.getMovie(id)`, `findGenreId(name)`, `nowPlaying()`; `MailService.sendNewReleasesEmail`; entity `Rating` (`movieId`, `value`).
- Produces: `NotificationsService.sendNewReleases(email: string, ratings: Rating[]): Promise<boolean>` (true se enviou); `NotificationsModule` exporta `NotificationsService` e importa só `MoviesModule` e `MailModule`.

- [ ] **Step 1: Testes** (mocks de `TmdbClient` e `MailService`; `ratings` são `new Rating(userId, movieId, value)`):
  - `'sem avaliações altas não consulta o TMDB nem envia'` → `false`, `nowPlaying` e `sendNewReleasesEmail` não chamados.
  - `'envia os lançamentos dos gêneros dos filmes bem avaliados'`: avaliação 5 do filme 10 com gêneros `['Ação']`, `findGenreId('Ação')` → `28`, `nowPlaying` → filmes A (`[28]`) e B (`[99]`) → envia só `[A]` e devolve `true`.
  - `'ignora filmes que o usuário já avaliou'` (o filme A já está em `ratings`) → não entra no e-mail.
  - `'limita a 5 filmes'` com 7 candidatos.
  - `'ignora getMovie que falha ou devolve null'`: um filme falha e outro resolve → usa só os gêneros do que resolveu; todos falhando → `false`.
  - `'não envia quando nenhum filme em cartaz bate com os gêneros'` → `false`.
- [ ] **Step 2:** Rodar; esperado: FAIL (módulo não existe).
- [ ] **Step 3:** Implementar `sendNewReleases`: filtra `value >= LIKE_THRESHOLD`; `Promise.all` de `getMovie` com `.catch(() => null)`; nomes únicos → `findGenreId` → ids (descarta `null`); sem ids → `false`; `nowPlaying()`; filtra por interseção de `genreIds` e `id` fora dos já avaliados; `slice(0, 5)`; vazio → `false`; envia e devolve `true`. `NotificationsModule` com `imports: [MoviesModule, MailModule]`, `providers/exports: [NotificationsService]`.
- [ ] **Step 4:** Rodar; esperado: PASS.
- [ ] **Step 5:** Commit `feat(api): recomendar lançamentos pelos gêneros avaliados`.

### Task 4: Gatilho ao avaliar (SCRUM-97)

**Files:**
- Modify: `apps/api/src/ratings/ratings.service.ts`, `ratings.controller.ts`, `ratings.module.ts`
- Test: `apps/api/src/ratings/ratings.service.spec.ts`

**Interfaces:**
- Consumes: `NotificationsService.sendNewReleases(email, ratings)`; `RatingRepository.findByUser(userId, take)`; `AuthUser` de `../auth/current-user.decorator`.
- Produces: `RatingsService.notifyIfLiked(user: AuthUser, value: number): void` (nunca lança; não é `async`); construtor de `RatingsService` passa a ser `(ratings, tmdb, notifications)`.

- [ ] **Step 1: Testes** (atualizar a construção do serviço no spec com um `notifications = { sendNewReleases: jest.fn() }`):
  - `'notifyIfLiked com nota 4 carrega as 20 últimas avaliações e chama sendNewReleases com o e-mail do usuário'` (aguardar a microtask com `await new Promise(setImmediate)`).
  - `'notifyIfLiked com nota 3 não faz nada'` (`findByUser` e `sendNewReleases` não chamados).
  - `'notifyIfLiked não lança nem rejeita quando sendNewReleases falha'`.
- [ ] **Step 2:** Rodar; esperado: FAIL.
- [ ] **Step 3:** Implementar `notifyIfLiked`: se `value < LIKE_THRESHOLD` retorna; senão `this.ratings.findByUser(user.id, HISTORY_LIMIT).then((r) => this.notifications.sendNewReleases(user.email, r)).catch((err) => this.logger.warn(...))`, sem `await`. No controller, `upsert` e `update` guardam o resultado, chamam `this.ratings.notifyIfLiked(user, result.value)` e retornam o resultado. `RatingsModule` passa a importar `NotificationsModule`.
- [ ] **Step 4:** Rodar o spec de ratings e toda a suíte da api (`jest`); esperado: PASS.
- [ ] **Step 5:** Commit `feat(api): enviar lançamentos por e-mail ao avaliar bem um filme`.

### Task 5: E2E (SCRUM-98)

**Files:**
- Modify: `e2e/support/mailpit.ts` (helper `waitForEmail(to: string, subjectIncludes: string): Promise<{ Subject: string; HTML: string }>`, mesmo polling de 30 × 500 ms)
- Create: `e2e/tests/new-releases.spec.ts`

- [ ] **Step 1: Teste** `'avaliar bem filmes envia e-mail de lançamentos'`: `loginAndGoto(page, user, '/matches')`; `seedRating` nota 5 para 603, 238 e 13 (gêneros comuns: Ação/Ficção, Drama/Crime, Comédia/Drama); `waitForEmail(user.email, 'lançamentos')` e verificar que o HTML contém ao menos um título.
- [ ] **Step 2:** `make e2e`; esperado: o novo teste e os existentes PASS (os testes que já avaliam com nota 5 passam a disparar o e-mail em segundo plano; não podem quebrar).
- [ ] **Step 3:** `npm run format`; commit `test(e2e): e-mail de lançamentos ao avaliar`.
