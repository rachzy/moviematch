import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import type { AuthUser } from '../auth/current-user.decorator';
import { TmdbClient } from '../movies/tmdb.client';
import { NotificationsService } from '../notifications/notifications.service';
import { LIKE_THRESHOLD } from './rating.entity';
import { RatingRepository, type RatingData } from './rating.repository';

// Cada item do histórico custa uma chamada ao TMDB, então o histórico é limitado.
const HISTORY_LIMIT = 20;
const RELEASES_LIMIT = 5;
// Só ids e notas (sem TMDB), para marcar nos cartões da busca o que já foi avaliado.
const MINE_LIMIT = 500;

@Injectable()
export class RatingsService {
  private readonly logger = new Logger(RatingsService.name);

  constructor(
    private readonly ratings: RatingRepository,
    private readonly tmdb: TmdbClient,
    private readonly notifications: NotificationsService,
  ) {}

  // `value` é a nota enviada na requisição (undefined = só comentário).
  // Em segundo plano: a avaliação nunca falha nem espera por causa do e-mail.
  notifyIfLiked(user: AuthUser, value: number | undefined) {
    if (value === undefined || value < LIKE_THRESHOLD) return;
    this.ratings
      .findByUser(user.id, HISTORY_LIMIT)
      .then((ratings) =>
        this.notifications.sendNewReleases(user.email, ratings),
      )
      .catch((err) =>
        this.logger.warn(`Falha ao enviar lançamentos: ${err?.message ?? err}`),
      );
  }

  // Sempre escopado ao userId do token: só o dono lê, edita ou apaga.
  private async findOrFail(userId: string, movieId: number) {
    const rating = await this.ratings.find(userId, movieId);
    if (!rating) throw new NotFoundException('Avaliação não encontrada');
    return rating;
  }

  async get(userId: string, movieId: number) {
    return (await this.findOrFail(userId, movieId)).toPublic();
  }

  async upsert(userId: string, movieId: number, data: RatingData) {
    return (await this.ratings.upsert(userId, movieId, data)).toPublic();
  }

  async update(userId: string, movieId: number, data: Partial<RatingData>) {
    await this.findOrFail(userId, movieId);
    return (await this.ratings.update(userId, movieId, data)).toPublic();
  }

  async remove(userId: string, movieId: number) {
    await this.findOrFail(userId, movieId);
    await this.ratings.delete(userId, movieId);
  }

  async getMine(userId: string) {
    const ratings = await this.ratings.findByUser(userId, MINE_LIMIT);
    return ratings.map((r) => ({ movieId: r.movieId, value: r.value }));
  }

  // `movie` é null quando o TMDB falha ou não conhece o filme; o front trata o fallback.
  async getHistory(userId: string) {
    const ratings = await this.ratings.findByUser(userId, HISTORY_LIMIT);
    return Promise.all(
      ratings.map(async (rating) => {
        const movie = await this.tmdb.getMovie(rating.movieId).catch((err) => {
          this.logger.warn(
            `Falha ao buscar filme ${rating.movieId} no TMDB: ${err.message}`,
          );
          return null;
        });
        return {
          ...rating.toPublic(),
          updatedAt: rating.updatedAt,
          movie: movie && {
            id: movie.id,
            title: movie.title,
            year: movie.year,
            posterUrl: movie.posterUrl,
          },
        };
      }),
    );
  }

  // Lançamentos em cartaz para a tela de busca. Com avaliações altas, recomenda
  // pelos gêneros curtidos (mesma regra do e-mail); sem elas, mostra os
  // lançamentos do momento que o usuário ainda não avaliou.
  async getReleases(userId: string) {
    const ratings = await this.ratings.findByUser(userId, HISTORY_LIMIT);
    const strip = <T extends { genreIds: number[] }>({
      genreIds: _ids,
      ...m
    }: T) => m;

    const forYou = await this.notifications.recommendNewReleases(ratings);
    if (forYou.length) return { personalized: true, movies: forYou.map(strip) };

    const rated = new Set(ratings.map((r) => r.movieId));
    const movies = (await this.tmdb.nowPlaying())
      .filter((m) => !rated.has(m.id))
      .slice(0, RELEASES_LIMIT)
      .map((m) => ({ ...strip(m), genre: null }));
    return { personalized: false, movies };
  }
}
