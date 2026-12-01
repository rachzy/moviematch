import { Injectable, NotFoundException } from '@nestjs/common';
import type { SearchMoviesDto } from './movies.schemas';
import { STUDIOS } from './studios';
import { normalize, TmdbClient, type MovieSummary } from './tmdb.client';

const LIMIT = 50;

@Injectable()
export class MoviesService {
  constructor(private readonly tmdb: TmdbClient) {}

  // q procura no título; genre, actor e studio são filtros combináveis.
  // Sem nada preenchido devolve os filmes populares.
  async search(dto: SearchMoviesDto) {
    const q = dto.q?.trim();
    const genre = dto.genre?.trim();
    const actor = dto.actor?.trim();
    const companyId = dto.studio;

    const genreId = genre ? await this.tmdb.findGenreId(genre) : undefined;
    if (genre && genreId === null) return [];
    const personId = actor ? await this.tmdb.findPersonId(actor) : undefined;
    if (actor && personId === null) return [];

    let movies: MovieSummary[];
    if (personId || companyId || (genreId && !q)) {
      movies = await this.tmdb.discover({
        genreId: genreId ?? undefined,
        personId: personId ?? undefined,
        companyId,
      });
      if (q)
        movies = movies.filter((m) =>
          normalize(m.title).includes(normalize(q)),
        );
    } else if (q) {
      movies = await this.tmdb.searchByTitle(q);
      if (genreId) movies = movies.filter((m) => m.genreIds.includes(genreId));
    } else {
      movies = await this.tmdb.popular();
    }

    // Troca a lista de ids pelo nome do gênero principal, mostrado no cartão.
    return Promise.all(
      movies.slice(0, LIMIT).map(async ({ genreIds, ...m }) => ({
        ...m,
        genre: await this.tmdb.genreName(genreIds[0]),
      })),
    );
  }

  studios() {
    return STUDIOS;
  }

  async findOne(id: number) {
    const movie = await this.tmdb.getMovie(id);
    if (!movie) throw new NotFoundException('Filme não encontrado');
    return movie;
  }
}
