# SCRUM-22 — Novidades de lançamentos por e-mail (design)

## Intenção

Ao avaliar bem um filme, o usuário recebe por e-mail filmes em cartaz dos gêneros que ele mais gostou. É o mínimo para cumprir "receber atualizações de novos lançamentos em cartaz de acordo com minha atividade no app", reaproveitando o sistema de avaliação que já existe.

## Metas / não-metas

- Meta: ciclo completo sem tela nova: avaliar (nota ≥ 4) → e-mail com até 5 lançamentos.
- Não-meta: cron/envio periódico, opt-out, preferências, tela ou botão, Storybook (sem mudança de UI).
- Anti-meta: a avaliação falhar ou ficar lenta por causa do e-mail.
- Fora do escopo: SCRUM-91 (design), SCRUM-92 (UI) e SCRUM-93 (endpoint de lançamentos). A SCRUM-97 passa a ser o gatilho ao avaliar, não um endpoint.

## Restrições

- `Rating.value` é 1..5; "gostou" = nota ≥ 4 (escolha minha).
- O e-mail vem do JWT (`AuthUser.email`); login já exige e-mail verificado.
- `TmdbClient` é o único ponto que fala com o TMDB; `MailService` é o único que envia e-mail.
- `getMovie` devolve gêneros por nome; `MovieSummary` traz `genreIds` numéricos. A conversão usa `findGenreId` (lista de gêneros em cache).
- `RatingsModule` não pode importar módulo que importe `RatingsModule` (ciclo): por isso o serviço de recomendação recebe as avaliações por parâmetro.

## Abordagens

1. **Endpoint manual** `POST /notifications/new-releases`: menor, mas o usuário comum não tem como acionar sem tela.
2. **Enviar ao salvar avaliação ≥ 4 (escolhida pelo usuário):** sem tela nem endpoint novo; custo: um e-mail a cada nota alta.
3. **Botão numa tela existente:** exigiria componente e story.

## Desenho

- `TmdbClient.nowPlaying(): Promise<MovieSummary[]>` (`/movie/now_playing`).
- `MailService.sendNewReleasesEmail(email, movies)`: HTML simples (título, ano, pôster), com escape do HTML dos títulos.
- Módulo novo `notifications/` só com `NotificationsService.sendNewReleases(email, ratings)`: pega as avaliações com nota ≥ 4, busca os gêneros (`getMovie`, ignorando falhas), converte para ids, filtra `nowPlaying()` por esses gêneros, descarta filmes já avaliados, limita a 5 e envia. Sem resultado, não envia.
- `RatingsService.notifyIfLiked(user, value)`: se `value >= 4`, em segundo plano (sem `await`): carrega as 20 últimas avaliações e chama `sendNewReleases`; qualquer erro só é logado. O `RatingsController` chama depois de `PUT` e `PATCH`.
- E2E: avaliar 3 filmes com nota 5 e ler o e-mail no Mailpit.

## Deixado para quem implementa

Texto exato do assunto/corpo do e-mail e estilo do HTML.

## Riscos conhecidos

- Reavaliar o mesmo filme com nota alta reenvia o e-mail (sem deduplicação, de propósito).
- O e2e depende do TMDB real ter lançamentos de gêneros comuns (Ação/Drama) em cartaz.
- `@Patch()` e `@Delete()` do `RatingsController` não têm `:id` no caminho (provável bug existente, não tratado aqui).
