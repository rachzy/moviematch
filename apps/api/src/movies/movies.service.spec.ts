import { NotFoundException } from '@nestjs/common';
import { MoviesService } from './movies.service';
import type { MovieSummary, TmdbClient } from './tmdb.client';

const m = (id: number, genreIds: number[] = []): MovieSummary => ({
  id,
  title: `Filme ${id}`,
  year: 2000,
  posterUrl: null,
  rating: 4.2,
  genreIds,
});

describe('MoviesService', () => {
  const tmdb = {
    searchByTitle: jest.fn(),
    findPersonId: jest.fn(),
    discover: jest.fn(),
    findGenreId: jest.fn(),
    genreName: jest.fn(),
    popular: jest.fn(),
    getMovie: jest.fn(),
  };
  const service = new MoviesService(tmdb as unknown as TmdbClient);

  beforeEach(() => {
    jest.resetAllMocks();
    tmdb.searchByTitle.mockResolvedValue([]);
    tmdb.genreName.mockImplementation(async (id?: number) =>
      id === 28 ? 'Ação' : null,
    );
  });

  describe('search', () => {
    it.each([{}, { q: '' }, { q: '   ' }])(
      'sem texto nem filtros devolve os populares (%j)',
      async (dto) => {
        tmdb.popular.mockResolvedValue([m(7, [28])]);
        expect(await service.search(dto)).toEqual([
          {
            id: 7,
            title: 'Filme 7',
            year: 2000,
            posterUrl: null,
            rating: 4.2,
            genre: 'Ação',
          },
        ]);
        expect(tmdb.searchByTitle).not.toHaveBeenCalled();
        expect(tmdb.discover).not.toHaveBeenCalled();
      },
    );

    it('q procura só no título', async () => {
      tmdb.searchByTitle.mockResolvedValue([m(1), m(2)]);
      const result = await service.search({ q: 'x' });
      expect(result.map((r) => r.id)).toEqual([1, 2]);
      expect(tmdb.searchByTitle).toHaveBeenCalledWith('x');
      expect(tmdb.discover).not.toHaveBeenCalled();
    });

    it('q + genre mantém só filmes do gênero', async () => {
      tmdb.findGenreId.mockResolvedValue(28);
      tmdb.searchByTitle.mockResolvedValue([m(1, [28]), m(2, [35])]);
      const result = await service.search({ q: 'x', genre: 'acao' });
      expect(result.map((r) => r.id)).toEqual([1]);
    });

    it('só genre usa o discover com o gênero', async () => {
      tmdb.findGenreId.mockResolvedValue(28);
      tmdb.discover.mockResolvedValue([m(1, [28])]);
      expect(await service.search({ genre: 'acao' })).toHaveLength(1);
      expect(tmdb.discover).toHaveBeenCalledWith({
        genreId: 28,
        personId: undefined,
        companyId: undefined,
      });
    });

    it('ator, estúdio e gênero vão juntos para o discover', async () => {
      tmdb.findGenreId.mockResolvedValue(28);
      tmdb.findPersonId.mockResolvedValue(99);
      tmdb.discover.mockResolvedValue([m(1, [28])]);
      await service.search({ genre: 'acao', actor: 'Helena', studio: 174 });
      expect(tmdb.discover).toHaveBeenCalledWith({
        genreId: 28,
        personId: 99,
        companyId: 174,
      });
    });

    it('com filtro de ator, q filtra o título sem acento', async () => {
      tmdb.findPersonId.mockResolvedValue(99);
      tmdb.discover.mockResolvedValue([
        { ...m(1), title: 'Coração Valente' },
        { ...m(2), title: 'Outro' },
      ]);
      const result = await service.search({ q: 'coracao', actor: 'Mel' });
      expect(result.map((r) => r.id)).toEqual([1]);
      expect(tmdb.searchByTitle).not.toHaveBeenCalled();
    });

    it('ator desconhecido devolve []', async () => {
      tmdb.findPersonId.mockResolvedValue(null);
      expect(await service.search({ actor: 'ninguém' })).toEqual([]);
      expect(tmdb.discover).not.toHaveBeenCalled();
    });

    it('gênero desconhecido devolve []', async () => {
      tmdb.findGenreId.mockResolvedValue(null);
      expect(await service.search({ genre: 'xyz' })).toEqual([]);
      expect(await service.search({ q: 'x', genre: 'xyz' })).toEqual([]);
    });

    it('limita a 50 e não expõe genreIds', async () => {
      tmdb.searchByTitle.mockResolvedValue(
        Array.from({ length: 60 }, (_, i) => m(i, [1])),
      );
      const result = await service.search({ q: 'x' });
      expect(result).toHaveLength(50);
      expect(result[0]).toEqual({
        id: 0,
        title: 'Filme 0',
        year: 2000,
        posterUrl: null,
        rating: 4.2,
        genre: null,
      });
    });
  });

  it('studios devolve a lista fixa', () => {
    expect(service.studios()).toContainEqual({ id: 41077, name: 'A24' });
  });

  describe('findOne', () => {
    it('devolve os detalhes', async () => {
      const details = {
        id: 1,
        title: 'a',
        year: 2000,
        posterUrl: null,
        overview: '',
        genres: [],
        cast: [],
      };
      tmdb.getMovie.mockResolvedValue(details);
      expect(await service.findOne(1)).toBe(details);
    });

    it('lança NotFoundException quando não existe', async () => {
      tmdb.getMovie.mockResolvedValue(null);
      await expect(service.findOne(1)).rejects.toThrow(NotFoundException);
    });
  });
});
