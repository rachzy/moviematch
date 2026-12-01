export type Rating = {
  value: number;
  comment: string | null;
  createdAt: string;
  updatedAt: string;
};

export type RatingHistoryItem = Rating & {
  movieId: number;
  // null quando o TMDB não respondeu para este filme
  movie: {
    id: number;
    title: string;
    year: number | null;
    posterUrl: string | null;
  } | null;
};

export const RATING_LABELS = [
  '',
  'Ruim',
  'Regular',
  'Bom',
  'Muito bom',
  'Excelente',
];
