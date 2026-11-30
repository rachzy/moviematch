// Nota a partir da qual o usuário "gostou" do filme (escala 1..5).
export const LIKE_THRESHOLD = 4;

// Entity de domínio: o resto da aplicação nunca lida com o tipo do Prisma.
export class Rating {
  constructor(
    readonly userId: string,
    readonly movieId: number,
    readonly value: number,
    readonly comment: string | null = null,
    readonly updatedAt: Date = new Date(),
    readonly createdAt: Date = updatedAt,
  ) {}

  toPublic() {
    return {
      movieId: this.movieId,
      value: this.value,
      comment: this.comment,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}
