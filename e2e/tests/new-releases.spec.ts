import { expect, test } from '@playwright/test';
import { waitForEmailHtml } from '../support/mailpit';
import { loginAndGoto, newUser, seedRating } from '../support/user';

// Filme que o TMDB falso (support/fake-tmdb.mjs) conhece, do gênero Ação.
const LIKED_MOVIE_ID = 990001;

test('avaliar bem um filme envia lançamentos do mesmo gênero por e-mail', async ({
  page,
}) => {
  const user = newUser();
  await loginAndGoto(page, user, '/matches');

  await seedRating(page, LIKED_MOVIE_ID, 5);

  const html = await waitForEmailHtml(user.email, 'lançamentos');
  expect(html).toContain('Lançamento de Ação');
  expect(html).not.toContain('Lançamento de Drama');
});

test('nota baixa não envia e-mail de lançamentos', async ({ page }) => {
  const user = newUser();
  await loginAndGoto(page, user, '/matches');

  await seedRating(page, LIKED_MOVIE_ID, 2);

  await expect(waitForEmailHtml(user.email, 'lançamentos')).rejects.toThrow(
    'não chegou',
  );
});
