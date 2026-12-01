import { expect, test, type Page } from '@playwright/test';
import { mockMovies, type MockMovie } from '../support/movies';
import { loginAndGoto, newUser } from '../support/user';

const MOVIES: MockMovie[] = [
  { id: 603, title: 'The Matrix', year: 1999, posterUrl: null },
  {
    id: 624860,
    title: 'The Matrix Resurrections',
    year: 2021,
    posterUrl: null,
  },
  { id: 27205, title: 'A Origem', year: 2010, posterUrl: null },
];

async function openSearch(page: Page, movies = MOVIES, status?: number) {
  await mockMovies(page, movies, { status });
  await loginAndGoto(page, newUser(), '/search');
}

const searchFor = async (page: Page, term: string) => {
  await page.getByLabel('Buscar filmes pelo nome').fill(term);
  await page.getByRole('button', { name: 'Buscar', exact: true }).click();
};

// Escolhe uma opção num dos filtros (Gênero ou Estúdio).
const pick = async (page: Page, filter: string, option: string) => {
  await page.getByRole('button', { name: filter }).click();
  await page
    .getByRole('group', { name: filter })
    .getByRole('button', { name: option, exact: true })
    .click();
};

test('estado inicial mostra os filmes populares', async ({ page }) => {
  await openSearch(page);
  await expect(
    page.getByRole('heading', { name: 'Buscar filmes' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Populares agora' }),
  ).toBeVisible();
  await expect(page.locator('.movie-card')).toHaveCount(3);
});

test('busca por título lista os filmes', async ({ page }) => {
  await openSearch(page);
  await searchFor(page, 'matrix');
  await expect(
    page.getByRole('heading', { name: '2 filmes com “matrix” no título' }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: /The Matrix Resurrections/ }),
  ).toHaveAttribute('href', '/movies/624860');
});

test('filtros de gênero, estúdio e ator vão juntos na busca', async ({
  page,
}) => {
  await openSearch(page);
  await pick(page, 'Gênero', 'Drama');
  await pick(page, 'Estúdio', 'A24');

  const request = page.waitForRequest(
    (r) => r.url().includes('/movies?') && r.url().includes('actor='),
  );
  await page.getByRole('button', { name: 'Ator' }).click();
  await page.getByLabel('Nome do ator ou atriz').fill('keanu');
  await page.getByRole('button', { name: 'Aplicar' }).click();
  const url = new URL((await request).url());
  expect(url.searchParams.get('genre')).toBe('Drama');
  expect(url.searchParams.get('studio')).toBe('41077');
  expect(url.searchParams.get('actor')).toBe('keanu');

  const chips = page.getByRole('list', { name: 'Filtros ativos' });
  await expect(chips).toContainText('Drama');
  await expect(chips).toContainText('A24');
  await expect(chips).toContainText('keanu');
});

test('sem resultados mostra o estado vazio e permite limpar', async ({
  page,
}) => {
  await openSearch(page);
  await searchFor(page, 'xyzxyz');
  await expect(
    page.getByRole('heading', { name: 'Nenhum filme encontrado' }),
  ).toBeVisible();
  await expect(page.getByText('Não achamos resultados para')).toContainText(
    'xyzxyz',
  );
  await page
    .locator('.empty-state')
    .getByRole('button', { name: 'Limpar busca' })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Populares agora' }),
  ).toBeVisible();
});

test('erro da API mostra a mensagem de falha', async ({ page }) => {
  await openSearch(page, MOVIES, 502);
  await searchFor(page, 'matrix');
  await expect(
    page.getByRole('heading', { name: 'Não foi possível buscar' }),
  ).toBeVisible();
});

test('"Limpar filtros" tira todos os filtros', async ({ page }) => {
  await openSearch(page);
  await pick(page, 'Gênero', 'Drama');
  await pick(page, 'Estúdio', 'A24');
  await page.getByRole('button', { name: 'Limpar filtros' }).click();
  await expect(page.getByRole('list', { name: 'Filtros ativos' })).toHaveCount(
    0,
  );
  await expect(
    page.getByRole('heading', { name: 'Populares agora' }),
  ).toBeVisible();
});

test('clicar em um filme abre a página de avaliação', async ({ page }) => {
  await openSearch(page);
  await searchFor(page, 'matrix');
  await page.getByRole('link', { name: /^The Matrix(?! Res)/ }).click();
  await expect(page).toHaveURL(/\/movies\/603$/);
  await expect(
    page.getByRole('heading', { name: 'Sua avaliação' }),
  ).toBeVisible();
});

test('/search sem login volta para /', async ({ page }) => {
  await page.goto('/search');
  await expect(page).toHaveURL(/\/$/);
});
