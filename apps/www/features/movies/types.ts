// Espelha o que GET /movies devolve para cada filme.
export type Movie = {
  id: number;
  title: string;
  year: number | null;
  posterUrl: string | null;
  rating: number | null; // média do TMDB, de 0 a 5
  genre: string | null; // gênero principal
};

// GET /movies/:id
export type MovieDetails = Omit<Movie, 'genre'> & {
  overview: string;
  genres: string[];
  cast: string[];
  runtime: number | null; // minutos
  voteCount: number;
};

// GET /movies/studios
export type Studio = { id: number; name: string };

// Filtros combináveis da busca (o texto procura só no título).
export type SearchFilters = {
  genre: string | null;
  studio: Studio | null;
  actor: string | null;
};

export type SearchParams = {
  q?: string;
  genre?: string;
  actor?: string;
  studio?: number;
};

// GET /releases: em cartaz. `personalized` = escolhidos pelos gêneros que a
// pessoa curtiu; nesse caso `genre` de cada filme é o gênero que motivou.
export type Releases = { personalized: boolean; movies: Movie[] };
