import { Logger, NotFoundException } from '@nestjs/common';
import { Rating } from './rating.entity';
import type { TmdbClient } from '../movies/tmdb.client';
import type { NotificationsService } from '../notifications/notifications.service';
import type { RatingRepository } from './rating.repository';
import { RatingsService } from './ratings.service';
import { updateRatingSchema, upsertRatingSchema } from './ratings.schemas';

describe('RatingsService', () => {
  const repo = {
    find: jest.fn(),
    upsert: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    findByUser: jest.fn(),
  };
  const tmdb = { getMovie: jest.fn(), nowPlaying: jest.fn() };
  const notifications = {
    sendNewReleases: jest.fn(),
    recommendNewReleases: jest.fn(),
  };
  const service = new RatingsService(
    repo as unknown as RatingRepository,
    tmdb as unknown as TmdbClient,
    notifications as unknown as NotificationsService,
  );

  beforeEach(() => jest.resetAllMocks());

  describe('notifyIfLiked', () => {
    const user = { id: 'u1', email: 'a@a.com' };
    const flush = () => new Promise((r) => setImmediate(r));

    it('com nota 4 carrega as 20 últimas avaliações e envia ao e-mail do usuário', async () => {
      const ratings = [new Rating('u1', 10, 4)];
      repo.findByUser.mockResolvedValue(ratings);

      service.notifyIfLiked(user, 4);
      await flush();

      expect(repo.findByUser).toHaveBeenCalledWith('u1', 20);
      expect(notifications.sendNewReleases).toHaveBeenCalledWith(
        'a@a.com',
        ratings,
      );
    });

    it.each([3, undefined])('com nota %s não faz nada', async (value) => {
      service.notifyIfLiked(user, value);
      await flush();

      expect(repo.findByUser).not.toHaveBeenCalled();
      expect(notifications.sendNewReleases).not.toHaveBeenCalled();
    });

    it('registra um aviso e não rejeita quando o envio falha', async () => {
      const warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation();
      repo.findByUser.mockResolvedValue([]);
      notifications.sendNewReleases.mockRejectedValue(new Error('smtp fora'));

      expect(() => service.notifyIfLiked(user, 5)).not.toThrow();
      await flush();

      expect(warn).toHaveBeenCalledWith(expect.stringContaining('smtp fora'));
      warn.mockRestore();
    });

    it('registra um aviso mesmo quando a rejeição não é um Error', async () => {
      const warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation();
      repo.findByUser.mockResolvedValue([]);
      notifications.sendNewReleases.mockRejectedValue(undefined);

      service.notifyIfLiked(user, 5);
      await flush();

      expect(warn).toHaveBeenCalledTimes(1);
      warn.mockRestore();
    });
  });

  it('get devolve a avaliação do usuário', async () => {
    repo.find.mockResolvedValue(new Rating('u1', 10, 5, 'bom'));
    expect(await service.get('u1', 10)).toEqual({
      movieId: 10,
      value: 5,
      comment: 'bom',
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    });
    expect(repo.find).toHaveBeenCalledWith('u1', 10);
  });

  it('get lança NotFoundException sem avaliação', async () => {
    repo.find.mockResolvedValue(null);
    await expect(service.get('u1', 99)).rejects.toThrow(NotFoundException);
  });

  it('upsert grava e devolve a avaliação', async () => {
    repo.upsert.mockResolvedValue(new Rating('u1', 10, 4));
    expect(await service.upsert('u1', 10, { value: 4 })).toEqual({
      movieId: 10,
      value: 4,
      comment: null,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    });
    expect(repo.upsert).toHaveBeenCalledWith('u1', 10, { value: 4 });
  });

  it('update parcial só repassa o que veio e escopa pelo dono', async () => {
    repo.find.mockResolvedValue(new Rating('u1', 10, 3));
    repo.update.mockResolvedValue(new Rating('u1', 10, 3, 'ok'));
    expect(await service.update('u1', 10, { comment: 'ok' })).toEqual({
      movieId: 10,
      value: 3,
      comment: 'ok',
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    });
    expect(repo.find).toHaveBeenCalledWith('u1', 10);
    expect(repo.update).toHaveBeenCalledWith('u1', 10, { comment: 'ok' });
  });

  it('update lança NotFoundException se não for do usuário/inexistente', async () => {
    repo.find.mockResolvedValue(null);
    await expect(service.update('u2', 10, { value: 1 })).rejects.toThrow(
      NotFoundException,
    );
    expect(repo.update).not.toHaveBeenCalled();
  });

  it('remove apaga a avaliação do dono', async () => {
    repo.find.mockResolvedValue(new Rating('u1', 10, 3));
    await service.remove('u1', 10);
    expect(repo.delete).toHaveBeenCalledWith('u1', 10);
  });

  it('remove lança NotFoundException sem avaliação do usuário', async () => {
    repo.find.mockResolvedValue(null);
    await expect(service.remove('u2', 10)).rejects.toThrow(NotFoundException);
    expect(repo.delete).not.toHaveBeenCalled();
  });

  describe('getHistory', () => {
    const d1 = new Date('2026-01-02');
    const d2 = new Date('2026-01-01');

    it('mantém a ordem do repositório e anexa os dados do filme', async () => {
      repo.findByUser.mockResolvedValue([
        new Rating('u1', 2, 5, null, d1),
        new Rating('u1', 1, 3, null, d2),
      ]);
      tmdb.getMovie.mockImplementation(async (id: number) => ({
        id,
        title: `Filme ${id}`,
        year: 2020,
        posterUrl: null,
        overview: '',
        genres: [],
        cast: [],
      }));

      const history = await service.getHistory('u1');

      expect(history.map((h) => h.movieId)).toEqual([2, 1]);
      expect(history[0]).toEqual({
        movieId: 2,
        value: 5,
        comment: null,
        createdAt: d1,
        updatedAt: d1,
        movie: { id: 2, title: 'Filme 2', year: 2020, posterUrl: null },
      });
      expect(repo.findByUser).toHaveBeenCalledWith('u1', expect.any(Number));
    });

    it('devolve movie null quando o TMDB falha ou não encontra', async () => {
      repo.findByUser.mockResolvedValue([
        new Rating('u1', 1, 3, null, d1),
        new Rating('u1', 2, 4, null, d2),
      ]);
      tmdb.getMovie
        .mockRejectedValueOnce(new Error('TMDB indisponível'))
        .mockResolvedValueOnce(null);

      const history = await service.getHistory('u1');

      expect(history.map((h) => h.movie)).toEqual([null, null]);
      expect(history.map((h) => h.value)).toEqual([3, 4]);
    });
  });

  it('getMine devolve só id do filme e nota', async () => {
    repo.findByUser.mockResolvedValue([
      new Rating('u1', 10, 4, 'bom'),
      new Rating('u1', 11, 2),
    ]);
    expect(await service.getMine('u1')).toEqual([
      { movieId: 10, value: 4 },
      { movieId: 11, value: 2 },
    ]);
  });

  describe('getReleases', () => {
    const film = (id: number) => ({
      id,
      title: `Filme ${id}`,
      year: 2026,
      posterUrl: null,
      rating: null,
      genreIds: [28],
    });

    it('com recomendações personalizadas devolve personalized=true', async () => {
      repo.findByUser.mockResolvedValue([new Rating('u1', 10, 5)]);
      notifications.recommendNewReleases.mockResolvedValue([
        { ...film(1), genre: 'Ação' },
      ]);

      expect(await service.getReleases('u1')).toEqual({
        personalized: true,
        movies: [
          {
            id: 1,
            title: 'Filme 1',
            year: 2026,
            posterUrl: null,
            rating: null,
            genre: 'Ação',
          },
        ],
      });
      expect(tmdb.nowPlaying).not.toHaveBeenCalled();
    });

    it('sem recomendações mostra os lançamentos ainda não avaliados', async () => {
      repo.findByUser.mockResolvedValue([new Rating('u1', 2, 2)]);
      notifications.recommendNewReleases.mockResolvedValue([]);
      tmdb.nowPlaying.mockResolvedValue([1, 2, 3, 4, 5, 6, 7].map(film));

      const result = await service.getReleases('u1');

      expect(result.personalized).toBe(false);
      expect(result.movies.map((m) => m.id)).toEqual([1, 3, 4, 5, 6]);
      expect(result.movies[0]).not.toHaveProperty('genreIds');
    });
  });

  it.each([0, 6, 3.5, '4', undefined])('schema rejeita nota %j', (value) => {
    expect(upsertRatingSchema.safeParse({ value }).success).toBe(false);
  });

  it.each([1, 5])('schema aceita nota %j', (value) => {
    expect(upsertRatingSchema.safeParse({ value }).success).toBe(true);
  });

  it("schema converte comment '' em null", () => {
    expect(upsertRatingSchema.parse({ value: 3, comment: '  ' }).comment).toBe(
      null,
    );
    expect(updateRatingSchema.parse({ comment: '' })).toEqual({
      comment: null,
    });
  });

  it('PATCH aceita parcial e rejeita corpo vazio', () => {
    expect(updateRatingSchema.safeParse({ value: 2 }).success).toBe(true);
    expect(updateRatingSchema.safeParse({}).success).toBe(false);
    expect(updateRatingSchema.safeParse({ value: 9 }).success).toBe(false);
  });
});
