import type { MailService } from '../mail/mail.service';
import type { MovieSummary, TmdbClient } from '../movies/tmdb.client';
import { Rating } from '../ratings/rating.entity';
import { NotificationsService } from './notifications.service';

const movie = (id: number, genreIds: number[]): MovieSummary => ({
  id,
  title: `Filme ${id}`,
  year: 2026,
  posterUrl: null,
  rating: null,
  genreIds,
});
// O que é recomendado: o filme mais o gênero curtido que motivou a escolha.
const rec = (m: MovieSummary) => ({ ...m, genre: 'Ação' });

describe('NotificationsService', () => {
  const tmdb = {
    getMovie: jest.fn(),
    findGenreId: jest.fn(),
    nowPlaying: jest.fn(),
  };
  const mail = { sendNewReleasesEmail: jest.fn() };
  const service = new NotificationsService(
    tmdb as unknown as TmdbClient,
    mail as unknown as MailService,
  );

  // Filme 10 (Ação, id 28) avaliado com 5; os demais ficam por conta de cada teste.
  const liked = [new Rating('u1', 10, 5)];

  beforeEach(() => {
    jest.resetAllMocks();
    tmdb.getMovie.mockResolvedValue({ id: 10, genres: ['Ação'] });
    tmdb.findGenreId.mockResolvedValue(28);
  });

  it('sem avaliações altas não consulta o TMDB nem envia', async () => {
    const sent = await service.sendNewReleases('a@a.com', [
      new Rating('u1', 10, 3),
    ]);

    expect(sent).toBe(false);
    expect(tmdb.nowPlaying).not.toHaveBeenCalled();
    expect(mail.sendNewReleasesEmail).not.toHaveBeenCalled();
  });

  it('envia os lançamentos dos gêneros dos filmes bem avaliados', async () => {
    const acao = movie(1, [28]);
    tmdb.nowPlaying.mockResolvedValue([acao, movie(2, [99])]);

    const sent = await service.sendNewReleases('a@a.com', liked);

    expect(sent).toBe(true);
    expect(tmdb.findGenreId).toHaveBeenCalledWith('Ação');
    expect(mail.sendNewReleasesEmail).toHaveBeenCalledWith('a@a.com', [
      rec(acao),
    ]);
  });

  it('ignora filmes que o usuário já avaliou', async () => {
    const outro = movie(2, [28]);
    tmdb.nowPlaying.mockResolvedValue([movie(10, [28]), outro]);

    await service.sendNewReleases('a@a.com', liked);

    expect(mail.sendNewReleasesEmail).toHaveBeenCalledWith('a@a.com', [
      rec(outro),
    ]);
  });

  it('limita a 5 filmes', async () => {
    tmdb.nowPlaying.mockResolvedValue(
      [1, 2, 3, 4, 5, 6, 7].map((id) => movie(id, [28])),
    );

    await service.sendNewReleases('a@a.com', liked);

    const [, movies] = mail.sendNewReleasesEmail.mock.calls[0];
    expect(movies.map((m: MovieSummary) => m.id)).toEqual([1, 2, 3, 4, 5]);
  });

  it('ignora getMovie que falha e usa os gêneros do que resolveu', async () => {
    const ratings = [new Rating('u1', 10, 5), new Rating('u1', 11, 4)];
    tmdb.getMovie
      .mockRejectedValueOnce(new Error('TMDB fora'))
      .mockResolvedValueOnce({ id: 11, genres: ['Ação'] });
    const acao = movie(1, [28]);
    tmdb.nowPlaying.mockResolvedValue([acao]);

    const sent = await service.sendNewReleases('a@a.com', ratings);

    expect(sent).toBe(true);
    expect(mail.sendNewReleasesEmail).toHaveBeenCalledWith('a@a.com', [
      rec(acao),
    ]);
  });

  it('não envia quando nenhum gênero é resolvido', async () => {
    tmdb.getMovie.mockRejectedValue(new Error('TMDB fora'));

    const sent = await service.sendNewReleases('a@a.com', liked);

    expect(sent).toBe(false);
    expect(tmdb.nowPlaying).not.toHaveBeenCalled();
    expect(mail.sendNewReleasesEmail).not.toHaveBeenCalled();
  });

  it('não envia quando nenhum filme em cartaz bate com os gêneros', async () => {
    tmdb.nowPlaying.mockResolvedValue([movie(2, [99])]);

    const sent = await service.sendNewReleases('a@a.com', liked);

    expect(sent).toBe(false);
    expect(mail.sendNewReleasesEmail).not.toHaveBeenCalled();
  });

  it('recommendNewReleases devolve a lista com o gênero que motivou', async () => {
    tmdb.nowPlaying.mockResolvedValue([movie(1, [99, 28])]);

    expect(await service.recommendNewReleases(liked)).toEqual([
      rec(movie(1, [99, 28])),
    ]);
    expect(mail.sendNewReleasesEmail).not.toHaveBeenCalled();
  });
});
