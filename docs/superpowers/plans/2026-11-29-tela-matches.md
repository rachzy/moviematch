# Tela "Seus matches" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementar `/matches` conforme o protótipo aprovado, consumindo o `GET /affinity` que já existe.

**Architecture:** Nova feature `apps/www/features/matches` (`types.ts`, `api.ts`, `format.ts`, `ui/`). `MatchesPage` (client) busca e guarda estado; `MatchesView` é apresentacional (padrão `RatingHistory`/`HistoryView`). A topbar do layout privado vira o componente `PrivateNav` com link ativo. Back-end sem mudança de código.

**Tech Stack:** Next.js 16 (App Router), React 19, axios (`shared/lib/http.ts`), Vitest + Testing Library, Storybook (`@storybook/nextjs-vite`), Playwright (`e2e/`).

**Spec:** `docs/superpowers/specs/2026-11-29-tela-matches-design.md`. Protótipo: https://claude.ai/artifact/C1yf4xfkCvPuFussNkHvvX

## Global Constraints

- pt-BR, tema escuro único; usar só tokens de `apps/www/shared/styles/base.css` (`--bg --surface --surface-hover --border --focus --primary --primary-hover --link-dark --stars --success --error --error-bg --text --text-secondary --text-support`); nenhum hex novo, exceto os 6 pares do avatar abaixo.
- Strings exatas: `Seus matches`; `Pessoas com gosto parecido com o seu, a partir das notas que vocês deram aos mesmos filmes.`; `Mínimo de filmes em comum`; `Melhor match`; `de compatibilidade`; `N filmes em comum` / `1 filme em comum`; `Gostos parecidos: X%`; `Quanto mais filmes você avalia, mais precisos ficam seus matches.` + link `Avaliar mais filmes` → `/search`; `Ainda não há matches para você`; `Avalie alguns filmes e a gente encontra pessoas com gosto parecido.`; `Buscar filmes`; `Ninguém com N filmes em comum ainda`; `Reduzir o mínimo`; `Não foi possível carregar seus matches`; `Tente novamente em instantes.`; `Tentar novamente`; `Carregando seus matches` (só leitor de tela).
- Opções do filtro: `[1, 2, 3, 5]`, padrão 1. Parâmetro `minSharedMovies`; `limit` não é enviado (padrão da API, 20).
- Percentual = `Math.round(x * 100)`. Barra verde (`--success`) se o percentual arredondado ≥ 80, senão `--primary`.
- Avatar: inicial do username; 6 pares fundo/texto: `#2563eb/#ffffff`, `#60a5fa/#0b1220`, `#f59e0b/#0b1220`, `#22c55e/#0b1220`, `#f87171/#0b1220`, `#94a3b8/#0b1220`; índice = `hash(username) % 6`, com `hash = (h * 31 + charCode) >>> 0`.
- Card não clicável, sem botões. Alvos de toque ≥ 44px. Foco visível com `--focus`. Lista é `ul/li`; skeleton com `aria-busy="true"`; barra com `role="progressbar"`, `aria-valuemin=0`, `aria-valuemax=100`, `aria-valuenow`, `aria-valuetext="87% de compatibilidade"`, `aria-label="Compatibilidade com @username"`.
- Toda criação/alteração de componente de UI vem com `*.stories.tsx` ao lado; validar com `npm run build-storybook -w www` (AGENTS.md).
- Imports com alias `@/`; features não importam umas das outras; requisições só via `shared/lib/http.ts`.
- Rodar testes do www com `npm test -w www -- <arquivo>`; formatação com `npm run format`.

## Review Focus

- Troca rápida do filtro (1 → 3 → 5) com respostas fora de ordem: a tela deve mostrar o resultado do último valor escolhido. Teste na Task 4.
- Username longo/sem espaços (ex.: 40 caracteres) não pode estourar o card nem a página. Story + `overflow-wrap: anywhere` na Task 2.
- Score que arredonda para ≥80 (ex.: `0.796` → 80%) deve ter barra verde e `aria-valuenow=80`. Teste na Task 2.
- Score muito baixo (`0.004` → 0%) renderiza barra de largura 0 sem quebrar e mantém o texto `0%`. Teste na Task 2.
- Falha da API (rede ou 500) mostra o estado de erro e "Tentar novamente" refaz a busca com o mesmo mínimo; desmontar durante a busca não atualiza estado. Teste na Task 4.

---

### Task 1: Tipos, API e funções de formatação

**Files:**
- Create: `apps/www/features/matches/types.ts`, `apps/www/features/matches/api.ts`, `apps/www/features/matches/format.ts`
- Test: `apps/www/features/matches/api.test.ts`, `apps/www/features/matches/format.test.ts`

**Interfaces:**
- Produces:
  - `type Match = { targetUserId: string; username: string; similarity: number; coverage: number; score: number; sharedMovies: number }`
  - `getAffinity(minSharedMovies: number): Promise<Match[]>` — `GET /affinity` com `params: { minSharedMovies }`.
  - `toPercent(n: number): number`
  - `sharedLabel(n: number): string`
  - `avatarColors(username: string): { background: string; color: string }`
  - `MIN_OPTIONS: readonly [1, 2, 3, 5]`

- [ ] **Step 1: Escrever `format.test.ts`**

Casos: `toPercent(0.92)` → 92; `toPercent(0.796)` → 80; `toPercent(0.004)` → 0; `sharedLabel(1)` → `'1 filme em comum'`; `sharedLabel(14)` → `'14 filmes em comum'`; `avatarColors('marina_cx')` devolve sempre o mesmo par (duas chamadas iguais) e o par pertence aos 6 das Global Constraints; `avatarColors('')` não lança.

- [ ] **Step 2: Escrever `api.test.ts`**

Com `vi.mock('@/shared/lib/http')`: `getAffinity(3)` chama `http.get` com `('/affinity', { params: { minSharedMovies: 3 } })` e devolve `data`; um erro de `http.get` propaga a rejeição.

- [ ] **Step 3: Rodar e ver falhar**

Run: `npm test -w www -- features/matches`
Expected: FAIL (módulos não existem).

- [ ] **Step 4: Implementar os três arquivos**

`format.ts` guarda a paleta de 6 pares e o hash descritos nas Global Constraints. `api.ts` segue o formato de `features/ratings/api.ts`.

- [ ] **Step 5: Rodar e ver passar**

Run: `npm test -w www -- features/matches`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add apps/www/features/matches
git commit -m "feat(www): api e formatação da feature matches"
```

### Task 2: MatchCard e MatchList

**Files:**
- Create: `apps/www/features/matches/ui/MatchCard.tsx`, `apps/www/features/matches/ui/MatchList.tsx`, `apps/www/features/matches/ui/matches.css`
- Test: `apps/www/features/matches/ui/MatchCard.test.tsx`
- Story: `apps/www/features/matches/ui/MatchCard.stories.tsx`, `apps/www/features/matches/ui/MatchList.stories.tsx`

**Interfaces:**
- Consumes: `Match`, `toPercent`, `sharedLabel`, `avatarColors` (Task 1).
- Produces:
  - `MatchCard({ match, best }: { match: Match; best?: boolean })` → `<li>`
  - `MatchList({ matches }: { matches: Match[] })` → `<ul aria-label="Lista de matches">`, o 1º item recebe `best`.
  - Classes CSS em `matches.css`: `.matches`, `.match-list`, `.match-card`, `.match-state` (usadas também nas Tasks 3 e 4). Layout: 1 coluna; a partir de `@media (min-width: 700px)`, grade de 2 colunas, gap 16px, padding do card 20px (mobile: gap 12px, padding 16px). Card: `--surface`, borda 1px `--border`, raio 12px. Percentual 36px peso 600; barra 6px de altura, trilho `--border`; selo com `--stars` e fundo `rgba(245,158,11,.12)`, borda `rgba(245,158,11,.4)`; "Gostos parecidos" 13px `--text-secondary`.

- [ ] **Step 1: Escrever `MatchCard.test.tsx`**

Asserts: com `{ username:'marina_cx', score:0.92, similarity:0.94, sharedMovies:14 }` aparece `@marina_cx`, `92%`, `de compatibilidade`, `14 filmes em comum`, `Gostos parecidos: 94%`; `sharedMovies:1` mostra `1 filme em comum`; sem `best` não existe `Melhor match`, com `best` existe; `getByRole('progressbar')` tem `aria-valuenow="92"` e `aria-valuetext="92% de compatibilidade"`; `score:0.796` → progressbar `aria-valuenow="80"` com classe `high`; `score:0.79` → sem classe `high`; `score:0.004` mostra `0%` e a barra preenche `0%` de largura.

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm test -w www -- features/matches/ui/MatchCard`
Expected: FAIL.

- [ ] **Step 3: Implementar `MatchCard`, `MatchList` e `matches.css`**

`MatchAvatar` e `CompatibilityBar` são funções internas de `MatchCard.tsx` (sem export). Avatar 44px com `aria-hidden`. Username com `overflow-wrap: anywhere` e `min-width: 0` no container.

- [ ] **Step 4: Stories**

Via skill `storybook-stories`. `MatchCard`: `Padrao`, `MelhorMatch`, `UmFilme`, `Alta` (≥80), `UsernameLongo` (40 caracteres sem espaço). `MatchList`: `Cheia` (6 matches: 92%/14, 82%/11, 69%/8, 56%/5, 43%/2, 35%/1) e `UmItem`. Importar `./matches.css`; decorator `<main className="matches">`.

- [ ] **Step 5: Verificar**

Run: `npm test -w www -- features/matches/ui/MatchCard` → PASS; `npm run build-storybook -w www` → conclui sem erro.

- [ ] **Step 6: Commit**

```bash
git add apps/www/features/matches/ui
git commit -m "feat(www): MatchCard e MatchList"
```

### Task 3: Filtro, skeleton, vazio e erro

**Files:**
- Create: `apps/www/features/matches/ui/MinSharedFilter.tsx`, `MatchSkeleton.tsx`, `MatchesEmpty.tsx`, `MatchesError.tsx`
- Modify: `apps/www/features/matches/ui/matches.css`
- Test: `apps/www/features/matches/ui/states.test.tsx`
- Story: uma `*.stories.tsx` ao lado de cada componente

**Interfaces:**
- Consumes: classes CSS da Task 2; `MIN_OPTIONS` (Task 1).
- Produces:
  - `MinSharedFilter({ value, onChange, disabled? }: { value: number; onChange: (n: number) => void; disabled?: boolean })` — `<label htmlFor>` "Mínimo de filmes em comum" + `<select>` com `MIN_OPTIONS`, altura 44px.
  - `MatchSkeleton({ count = 4 }: { count?: number })` — `<ul aria-busy="true">` com `count` `<li aria-hidden>` no mesmo layout do card, shimmer 1,4s; `@media (prefers-reduced-motion: reduce)` desliga a animação; contém `<span role="status" class="sr-only">Carregando seus matches</span>`.
  - `MatchesEmpty({ variant, min, onReduceMin }: { variant: 'no-ratings' | 'filtered'; min?: number; onReduceMin?: () => void })` — `no-ratings`: ícone filme/estrela (`--stars`), título, texto e `<Link href="/search" className="btn btn-primary">Buscar filmes</Link>`; `filtered`: título `Ninguém com {min} filmes em comum ainda` e `<button className="btn btn-secondary">Reduzir o mínimo</button>`. Títulos em `<h2>`.
  - `MatchesError({ onRetry }: { onRetry: () => void })` — `role="alert"`, ícone de alerta `--error` sobre `--error-bg`, textos e botão `btn btn-primary` "Tentar novamente".

- [ ] **Step 1: Escrever `states.test.tsx`**

Asserts: `MinSharedFilter` tem as opções `1, 2, 3, 5`, `getByLabelText('Mínimo de filmes em comum')` e `userEvent.selectOptions(..., '3')` chama `onChange(3)` (número); `MatchSkeleton` tem `aria-busy="true"` e 4 itens por padrão, `count={2}` tem 2; `MatchesEmpty variant="no-ratings"` tem o link `Buscar filmes` com `href="/search"`; `variant="filtered" min={5}` mostra `Ninguém com 5 filmes em comum ainda` e clicar em `Reduzir o mínimo` chama `onReduceMin`; `MatchesError` tem `role="alert"` e clicar em `Tentar novamente` chama `onRetry`.

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm test -w www -- features/matches/ui/states`
Expected: FAIL.

- [ ] **Step 3: Implementar os 4 componentes e o CSS**

Estado vazio/erro: bloco centralizado, `--surface` com borda `--border`, raio 12px, padding 40px 20px (64px 24px em ≥700px), gap 12px, ícone em círculo de 64px (`--surface-hover`, borda `--border`), título 20px peso 600, texto 15px `--text-secondary` máx. 40ch. Botões usam `.btn`/`.btn-primary`/`.btn-secondary` existentes; `.btn-primary` tem `width: 100%`, então no bloco centralizado use `width: auto; padding: 0 20px` via `.match-state .btn`.

- [ ] **Step 4: Stories**

Via skill `storybook-stories`: `MinSharedFilter` (Padrao, Valor5, Desabilitado), `MatchSkeleton` (Padrao), `MatchesEmpty` (SemAvaliacoes, FiltroAtivo), `MatchesError` (Padrao).

- [ ] **Step 5: Verificar**

Run: `npm test -w www -- features/matches/ui/states` → PASS; `npm run build-storybook -w www` → sem erro.

- [ ] **Step 6: Commit**

```bash
git add apps/www/features/matches/ui
git commit -m "feat(www): filtro, skeleton, vazio e erro da tela de matches"
```

### Task 4: MatchesView e MatchesPage

**Files:**
- Create: `apps/www/features/matches/ui/MatchesView.tsx`, `apps/www/features/matches/ui/MatchesPage.tsx`
- Test: `apps/www/features/matches/ui/MatchesPage.test.tsx`
- Story: `apps/www/features/matches/ui/MatchesView.stories.tsx`

**Interfaces:**
- Consumes: `getAffinity`, `Match`, todos os componentes das Tasks 2 e 3.
- Produces:
  - `type MatchesStatus = 'loading' | 'error' | 'done'`
  - `MatchesView({ status, matches, min, onMinChange, onRetry }: { status: MatchesStatus; matches: Match[]; min: number; onMinChange: (n: number) => void; onRetry: () => void })` — renderiza `<section className="matches">` com `h1` "Seus matches", subtítulo e, por status:
    - `loading`: `MinSharedFilter disabled` + `MatchSkeleton`;
    - `error`: `MatchesError` (sem filtro);
    - `done` e lista vazia: `min === 1` → `MatchesEmpty no-ratings` (sem filtro); `min > 1` → filtro + `MatchesEmpty filtered` com `onReduceMin` = `onMinChange(` opção anterior de `MIN_OPTIONS` `)`;
    - `done` com itens: filtro + `MatchList` + `<p>` "Quanto mais filmes você avalia, mais precisos ficam seus matches." com `<Link href="/search">Avaliar mais filmes</Link>`.
    - Resultado dentro de contêiner `aria-live="polite"`.
  - `MatchesPage()` (`'use client'`) — estado `min` (1), `matches`, `status`, `attempt`; `useEffect` em `[min, attempt]` chama `getAffinity(min)`, ignora resposta se o efeito foi limpo (flag `cancelled`), seta `loading` ao iniciar; `onRetry` incrementa `attempt`.

- [ ] **Step 1: Escrever `MatchesPage.test.tsx`**

Com `vi.mock('../api')` e `next/link` padrão: (a) lista chega → aparecem `@marina_cx` e `Melhor match`; (b) resposta `[]` com mínimo 1 → `Ainda não há matches para você` e não existe o select; (c) escolher `5` no select e resposta `[]` → `Ninguém com 5 filmes em comum ainda`; clicar `Reduzir o mínimo` → select passa a `3` e `getAffinity` foi chamada com `3`; (d) `getAffinity` rejeita → `Não foi possível carregar seus matches`; `Tentar novamente` chama `getAffinity` de novo com o mesmo mínimo e mostra a lista quando resolve; (e) Review Focus: trocar 1 → 3 → 5 com a resposta de `3` resolvendo depois da de `5` mantém a tela com o resultado de `5`; (f) desmontar com a promessa pendente não gera erro nem warning de `act`.

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm test -w www -- features/matches/ui/MatchesPage`
Expected: FAIL.

- [ ] **Step 3: Implementar `MatchesView` e `MatchesPage`**

Seguir o padrão de `RatingHistory.tsx` (view exportada + container).

- [ ] **Step 4: Story `MatchesView.stories.tsx`**

Via skill `storybook-stories`: `Lista`, `SemAvaliacoes`, `FiltroSemResultado` (min 5), `Carregando`, `Erro`; `parameters: { layout: 'fullscreen' }`. Rodar a story também em viewport mobile (parameter `viewport`) para a lista.

- [ ] **Step 5: Verificar**

Run: `npm test -w www -- features/matches` → PASS; `npm run build-storybook -w www` → sem erro.

- [ ] **Step 6: Commit**

```bash
git add apps/www/features/matches
git commit -m "feat(www): MatchesView e MatchesPage com estados"
```

### Task 5: Topbar com "Matches" ativo e ligação da rota

**Files:**
- Create: `apps/www/features/auth/ui/PrivateNav.tsx`, `apps/www/features/auth/ui/PrivateNav.stories.tsx`
- Modify: `apps/www/app/(private)/layout.tsx`, `apps/www/app/(private)/matches/page.tsx`, `apps/www/app/globals.css` (`.topbar`, `.topnav`)
- Test: `apps/www/features/auth/ui/PrivateNav.test.tsx`

**Interfaces:**
- Consumes: `MatchesPage` (Task 4); `LogoutButton` existente.
- Produces: `PrivateNav()` (`'use client'`) — `<header className="topbar">` com a marca (`Movie<span className="brand-accent">Match</span>`), `<nav aria-label="Principal" className="topnav">` com `Matches` (`/matches`), `Buscar` (`/search`), `Histórico` (`/history`) nesta ordem, e `LogoutButton`. O link cuja rota é o `usePathname()` (igualdade exata) recebe `aria-current="page"`.

Nota de dependência: `features/auth/ui` já abriga o `LogoutButton` da topbar; manter `PrivateNav` ali evita que `app/` concentre lógica e respeita "features não importam umas das outras" (não importa `features/matches`).

- [ ] **Step 1: Escrever `PrivateNav.test.tsx`**

Com `vi.mock('next/navigation', () => ({ usePathname: () => path }))` e `vi.mock('./AuthContext')` como em `ProtectedRoute.test.tsx`: os links aparecem na ordem Matches, Buscar, Histórico; com `path = '/matches'` só `Matches` tem `aria-current="page"`; com `'/history'` só `Histórico`; com `'/search'` só `Buscar`; existe o botão `Sair`.

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm test -w www -- features/auth/ui/PrivateNav`
Expected: FAIL.

- [ ] **Step 3: Implementar `PrivateNav` e atualizar CSS**

Estilo: link ativo com `--text`, peso 600 e sublinhado de 2px `--primary`; inativos `--text-support`, hover `--surface-hover`; cada link com `min-height: 44px` e padding horizontal 12px. Abaixo de 700px a `.topbar` quebra em duas linhas (marca + Sair em cima, nav embaixo, `flex-wrap: wrap` com `.topnav` ocupando 100%); a partir de 700px, tudo em uma linha com `gap: 32px`.

- [ ] **Step 4: Ligar `layout.tsx` e `matches/page.tsx`**

`layout.tsx` troca o `<header>` inline por `<PrivateNav />`; `matches/page.tsx` renderiza `<MatchesPage />` (sem lógica, como `history/page.tsx`).

- [ ] **Step 5: Story**

Via skill `storybook-stories`: `PrivateNav` com `Matches`, `Buscar` e `Historico` ativos, usando `parameters.nextjs.navigation.pathname`; `layout: 'fullscreen'`.

- [ ] **Step 6: Verificar**

Run: `npm test -w www` → toda a suíte PASS; `npm run build-storybook -w www` → sem erro; `npm run build -w www` → sem erro de tipos.

- [ ] **Step 7: Commit**

```bash
git add apps/www
git commit -m "feat(www): link Matches ativo na topbar e tela /matches"
```

### Task 6: E2E e documentação

**Files:**
- Modify: `e2e/tests/matches.spec.ts`, `AGENTS.md`

**Interfaces:**
- Consumes: helpers `newUser`, `loginAndGoto`, `seedRating`, `getToken` de `e2e/support/user.ts`; o teste existente que cria dois usuários com as notas de TMDB 603 e 27205.

- [ ] **Step 1: Estender `matches.spec.ts`**

Novos testes (mantendo os existentes; o de menu continua válido): (a) usuário novo sem avaliações vê `Ainda não há matches para você` e o link `Buscar filmes` leva a `/search`; (b) dois usuários com as mesmas duas notas: o usuário A vê `@<username de B>`, `100%`, `2 filmes em comum` e o selo `Melhor match`; (c) com o mesmo cenário, escolher `5` em `Mínimo de filmes em comum` mostra `Ninguém com 5 filmes em comum ainda` e `Reduzir o mínimo` volta a mostrar B; (d) o link `Matches` tem `aria-current="page"` em `/matches`. O teste do menu passa a clicar em `Buscar` e `Histórico` como hoje (sem mudança de comportamento).

- [ ] **Step 2: Rodar**

Run: `make e2e`
Expected: todos os testes de `matches.spec.ts` passam.

- [ ] **Step 3: Atualizar `AGENTS.md`**

Seção "Estrutura": `apps/www` agora tem login, cadastro, busca, histórico e `/matches`; `apps/api` lista auth, movies, ratings, affinity e notifications. Seção "Arquitetura da API": uma linha para `affinity/` (`GET /affinity`, calcula `score = similarity × coverage` a partir de `RatingRepository.findSharedRatings`).

- [ ] **Step 4: Commit**

```bash
git add e2e/tests/matches.spec.ts AGENTS.md
git commit -m "test(e2e): tela de matches; docs: atualizar AGENTS.md"
```

---

## Self-review

- Cobertura do spec: cabeçalho, card, selo, filtro, dica, 5 estados e topbar estão nas Tasks 2–5; e2e e docs na 6; back-end explicitamente sem mudança.
- Nomes consistentes entre tasks: `Match`, `getAffinity`, `toPercent`, `sharedLabel`, `avatarColors`, `MIN_OPTIONS`, `MatchesView`/`MatchesStatus`, `PrivateNav`.
- Proporção: o plano traz assinaturas, asserts e strings fixadas; os corpos dos componentes ficam para quem implementa.
