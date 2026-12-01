import { Injectable } from '@nestjs/common';
import { MailService } from '../mail/mail.service';
import { TmdbClient, type MovieSummary } from '../movies/tmdb.client';
import { LIKE_THRESHOLD, type Rating } from '../ratings/rating.entity';

const MAX_RECOMMENDATIONS = 5;

export type Release = MovieSummary & { genre: string | null };

@Injectable()
export class NotificationsService {
  constructor(
    private readonly tmdb: TmdbClient,
    private readonly mail: MailService,
  ) {}

  // Filmes em cartaz dos gêneros que o usuário curtiu (nota >= 4) e que ele
  // ainda não avaliou. Recebe as avaliações já carregadas (evita depender do
  // RatingsModule). `genre` é o gênero curtido que motivou a recomendação.
  async recommendNewReleases(ratings: Rating[]): Promise<Release[]> {
    const liked = ratings.filter((r) => r.value >= LIKE_THRESHOLD);
    if (!liked.length) return [];

    const movies = await Promise.all(
      liked.map((r) => this.tmdb.getMovie(r.movieId).catch(() => null)),
    );
    const names = [...new Set(movies.flatMap((m) => m?.genres ?? []))];
    const ids = await Promise.all(names.map((n) => this.tmdb.findGenreId(n)));
    const genreName = new Map<number, string>();
    ids.forEach((id, i) => id !== null && genreName.set(id, names[i]));
    if (!genreName.size) return [];

    const rated = new Set(ratings.map((r) => r.movieId));
    return (await this.tmdb.nowPlaying())
      .filter(
        (m) => !rated.has(m.id) && m.genreIds.some((g) => genreName.has(g)),
      )
      .slice(0, MAX_RECOMMENDATIONS)
      .map((m) => ({
        ...m,
        genre: genreName.get(m.genreIds.find((g) => genreName.has(g))!) ?? null,
      }));
  }

  // Devolve true só se um e-mail foi enviado.
  async sendNewReleases(email: string, ratings: Rating[]) {
    const recommended = await this.recommendNewReleases(ratings);
    if (!recommended.length) return false;
    await this.mail.sendNewReleasesEmail(email, recommended);
    return true;
  }
}
