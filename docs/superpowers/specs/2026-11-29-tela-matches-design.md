# Tela "Seus matches" (`/matches`) — design

Protótipo aprovado: https://claude.ai/artifact/C1yf4xfkCvPuFussNkHvvX (6 estados, mobile 375px e desktop ~1100px, anotações com tokens e strings exatas). Este documento só registra o que muda na implementação.

## Intenção

`/matches` é a tela de pouso após o login (`POST_LOGIN_PATH`) e hoje só tem um `<h1>`. Ela deve mostrar quem tem gosto parecido com o do usuário, usando o que a API já calcula.

## Metas / não-metas

- Meta: listar matches de `GET /affinity` com % de compatibilidade, filmes em comum e similaridade; filtro de mínimo (1, 2, 3, 5); estados vazio, filtro vazio, carregando e erro; link "Matches" ativo na topbar.
- Não-meta: perfil de outro usuário, avatar/foto/bio, ações no card (o card não é clicável), paginação, mudanças na API.
- Anti-meta: inventar dado que a API não entrega; criar componente sem story.

## Achado que muda o escopo

`GET /affinity` já existe (`apps/api/src/affinity`, protegido por `JwtAuthGuard`, coberto por teste unitário e por e2e) e devolve exatamente o que o design usa: `{ targetUserId, username, similarity, coverage, score, sharedMovies }`, ordenado por `score` desc, com `minSharedMovies` e `limit`. **Back-end: nenhuma mudança de código.** O trabalho é do front, mais a atualização do AGENTS.md (que ainda diz que a API só tem auth e login).

## Abordagens

1. **Container + view apresentacional (escolhida):** `MatchesPage` (client) busca e guarda estado; `MatchesView` recebe `status`, `items`, `min` e callbacks. É o padrão de `RatingHistory`/`HistoryView`, e permite uma story por estado sem mock de rede.
2. Server Component buscando a API: o token fica em `localStorage` (`tokenStorage`), então o servidor não consegue chamar `/affinity`. Descartada.
3. Biblioteca de dados (SWR/React Query): dependência nova para uma única chamada. Descartada.

## Decisões minhas (podem ser trocadas)

- Estado "filtro sem resultado" = lista vazia com `min > 1`; com `min = 1` vira "sem avaliações". Evita uma segunda chamada à API; o título "Ninguém com N filmes em comum ainda" é verdadeiro nos dois casos.
- A % exibida, o `aria-valuenow` e a regra de cor verde (≥80) usam o mesmo valor arredondado.
- Componentes enxutos: `MatchAvatar` e `CompatibilityBar` ficam dentro de `MatchCard.tsx` (cobertos pela story do card); a dica de rodapé é um parágrafo no `MatchesView`.
- Fonte: manter os pesos Inter 400/600 já carregados; o "bold" do protótipo vira 600.
- Breakpoint do layout: `@media (min-width: 700px)` (o protótipo usava container query só por estar numa moldura).
- Limite: a UI não envia `limit`, então vale o padrão da API (20 matches, sem paginação nem aviso de truncamento). Paginar fica para depois.
- Estado vazio com mínimo 1 (decidido após o review do PR 21): como ele também ocorre para quem avaliou filmes que ninguém mais avaliou, o texto é neutro: título "Ainda não encontramos pessoas com gosto parecido", corpo "Avalie mais filmes para aumentar as chances.", botão "Buscar filmes". Substitui o texto do protótipo.
