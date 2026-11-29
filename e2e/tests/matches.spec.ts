import { expect, test } from '@playwright/test';
import {
  API_URL,
  getToken,
  loginAndGoto,
  newUser,
  seedRating,
} from '../support/user';

test('página de matches carrega após o login', async ({ page }) => {
  await loginAndGoto(page, newUser(), '/matches');
  await expect(
    page.getByRole('heading', { name: 'Seus matches' }),
  ).toBeVisible();
});

test('/matches sem login volta para /', async ({ page }) => {
  await page.goto('/matches');
  await expect(page).toHaveURL(/\/$/);
});

test('menu leva a Buscar e Histórico', async ({ page }) => {
  await loginAndGoto(page, newUser(), '/matches');
  await page.getByRole('link', { name: 'Buscar', exact: true }).click();
  await expect(page).toHaveURL(/\/search$/);
  await page.getByRole('link', { name: 'Histórico', exact: true }).click();
  await expect(page).toHaveURL(/\/history$/);
  await expect(
    page.getByRole('heading', { name: 'Histórico de avaliações' }),
  ).toBeVisible();
});

test('GET /affinity encontra quem avaliou os mesmos filmes igual', async ({
  browser,
}) => {
  const a = await (await browser.newContext()).newPage();
  const userA = newUser();
  await loginAndGoto(a, userA, '/matches');
  const b = await (await browser.newContext()).newPage();
  const userB = newUser();
  await loginAndGoto(b, userB, '/matches');

  for (const page of [a, b]) {
    await seedRating(page, 603, 5);
    await seedRating(page, 27205, 4);
  }

  const res = await a.request.get(
    `${API_URL}/affinity?minSharedMovies=2&limit=100`,
    {
      headers: { Authorization: `Bearer ${await getToken(a)}` },
    },
  );
  expect(res.ok()).toBeTruthy();
  const match = (await res.json()).find(
    (m: { username: string }) => m.username === userB.username,
  );
  expect(match).toMatchObject({ sharedMovies: 2, similarity: 1 });
});

test('GET /affinity sem avaliações devolve lista vazia', async ({ page }) => {
  await loginAndGoto(page, newUser(), '/matches');
  const res = await page.request.get(`${API_URL}/affinity`, {
    headers: { Authorization: `Bearer ${await getToken(page)}` },
  });
  expect(await res.json()).toEqual([]);
});

test('GET /affinity sem token é recusado', async ({ request }) => {
  expect((await request.get(`${API_URL}/affinity`)).status()).toBe(401);
});

test('usuário novo vê o estado vazio e vai buscar filmes', async ({ page }) => {
  await loginAndGoto(page, newUser(), '/matches');
  await expect(
    page.getByText('Ainda não encontramos pessoas com gosto parecido'),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Buscar filmes' }).click();
  await expect(page).toHaveURL(/\/search$/);
});

test('matches lista quem tem o mesmo gosto e o filtro reduz', async ({
  browser,
}) => {
  const a = await (await browser.newContext()).newPage();
  await loginAndGoto(a, newUser(), '/matches');
  const b = await (await browser.newContext()).newPage();
  const userB = newUser();
  await loginAndGoto(b, userB, '/matches');
  for (const page of [a, b]) {
    await seedRating(page, 603, 5);
    await seedRating(page, 27205, 4);
  }

  await a.goto('/matches');
  const card = a
    .getByRole('listitem')
    .filter({ hasText: `@${userB.username}` });
  await expect(card).toBeVisible();
  await expect(card.getByText('100%', { exact: true })).toBeVisible();
  await expect(card.getByText('2 filmes em comum')).toBeVisible();
  // só o 1º card leva o selo (vários usuários podem empatar em 100%)
  await expect(a.getByText('Melhor match')).toHaveCount(1);

  await a.getByLabel('Mínimo de filmes em comum').selectOption('5');
  await expect(
    a.getByText('Ninguém com 5 filmes em comum ainda'),
  ).toBeVisible();
  // 5 -> 3 (ainda sem match) -> 2
  for (const min of ['3', '2']) {
    await a.getByRole('button', { name: 'Reduzir o mínimo' }).click();
    await expect(a.getByLabel('Mínimo de filmes em comum')).toHaveValue(min);
  }
  await expect(a.getByText(`@${userB.username}`)).toBeVisible();
});

test('link Matches fica ativo em /matches', async ({ page }) => {
  await loginAndGoto(page, newUser(), '/matches');
  await expect(
    page.getByRole('link', { name: 'Matches', exact: true }),
  ).toHaveAttribute('aria-current', 'page');
});
