import { z } from 'zod';

export const searchMoviesSchema = z.object({
  // Texto procurado só no título do filme.
  q: z.string().max(100).optional(),
  genre: z.string().max(50).optional(),
  // Nome do ator/atriz (o TMDB escolhe a pessoa mais relevante).
  actor: z.string().max(100).optional(),
  // Id de um dos estúdios de GET /movies/studios.
  studio: z.coerce.number().int().positive().optional(),
});

export type SearchMoviesDto = z.infer<typeof searchMoviesSchema>;
