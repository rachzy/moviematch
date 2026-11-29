export type SearchMode = 'movie' | 'actor';

// Espelha o MovieSummary devolvido por GET /movies.
export type Movie = {
  id: number;
  title: string;
  year: number | null;
  posterUrl: string | null;
};

export type SearchParams = {
  q?: string;
  genre?: string;
};

// Espelha o MovieDetails devolvido por GET /movies/:id.
export type MovieDetails = Movie & {
  overview: string;
  genres: string[];
  cast: string[];
};
