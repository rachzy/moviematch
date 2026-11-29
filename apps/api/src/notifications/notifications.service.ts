import { Injectable } from '@nestjs/common';
import { MailService } from '../mail/mail.service';
import { TmdbClient } from '../movies/tmdb.client';
import { LIKE_THRESHOLD, type Rating } from '../ratings/rating.entity';

const MAX_RECOMMENDATIONS = 5;

@Injectable()
export class NotificationsService {
  constructor(
    private readonly tmdb: TmdbClient,
    private readonly mail: MailService,
  ) {}

  // Recebe as avaliações já carregadas (evita depender do RatingsModule).
  // Devolve true só se um e-mail foi enviado.
  async sendNewReleases(email: string, ratings: Rating[]) {
    const liked = ratings.filter((r) => r.value >= LIKE_THRESHOLD);
    if (!liked.length) return false;

    const movies = await Promise.all(
      liked.map((r) => this.tmdb.getMovie(r.movieId).catch(() => null)),
    );
    const names = new Set(movies.flatMap((m) => m?.genres ?? []));
    const ids = await Promise.all(
      [...names].map((n) => this.tmdb.findGenreId(n)),
    );
    const genreIds = new Set(ids.filter((id): id is number => id !== null));
    if (!genreIds.size) return false;

    const rated = new Set(ratings.map((r) => r.movieId));
    const recommended = (await this.tmdb.nowPlaying())
      .filter(
        (m) => !rated.has(m.id) && m.genreIds.some((g) => genreIds.has(g)),
      )
      .slice(0, MAX_RECOMMENDATIONS);
    if (!recommended.length) return false;

    await this.mail.sendNewReleasesEmail(email, recommended);
    return true;
  }
}
