import type { Movie, SearchFilters } from '../types';
import { MovieCard } from './MovieCard';
import { CloseIcon, FilmSearchIcon } from './icons';

// O que está sendo mostrado: os populares (tela inicial) ou uma busca.
export type ResultsView =
  | { kind: 'popular' }
  | { kind: 'search'; query: string; filters: SearchFilters };

type Props = {
  status: 'loading' | 'done' | 'error';
  movies: Movie[];
  view: ResultsView;
  onClear: () => void;
  onPopular: () => void;
  onRate?: (movie: Movie) => void;
  // Notas que o usuário já deu, por id do filme.
  myRatings?: Map<number, number>;
};

// Ex.: "3 filmes com “farol” no título · Drama · com Helena Duarte".
function heading(view: ResultsView, count: number) {
  if (view.kind === 'popular') return { title: 'Populares agora', sub: null };
  const { genre, studio, actor } = view.filters;
  const parts = [
    `${count} ${count === 1 ? 'filme' : 'filmes'}`,
    view.query && `com “${view.query}” no título`,
  ].filter(Boolean);
  const filters = [genre, studio?.name, actor && `com ${actor}`].filter(
    Boolean,
  );
  return {
    title: [parts.join(' '), ...filters].join(' · '),
    sub: view.query
      ? 'A busca ignora acentos e maiúsculas. Clique em um filme para ver os detalhes.'
      : 'Clique em um filme para ver os detalhes.',
  };
}

export function SearchResults({
  status,
  movies,
  view,
  onClear,
  onPopular,
  onRate,
  myRatings,
}: Props) {
  if (status === 'loading') {
    return (
      <div aria-busy="true" aria-label="Carregando">
        <div className="skeleton results-skeleton">
          <span />
          <span />
        </div>
        <ul className="movie-grid">
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i} className="movie-card skeleton">
              <div className="movie-poster" />
              <div className="movie-info">
                <span />
                <span />
              </div>
              <span className="skeleton-btn" />
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="empty-state" role="alert">
        <h2>Não foi possível buscar</h2>
        <p>Tente novamente em instantes.</p>
      </div>
    );
  }

  if (movies.length === 0) {
    const query = view.kind === 'search' ? view.query : '';
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <FilmSearchIcon size={44} />
        </div>
        <h2>Nenhum filme encontrado</h2>
        {query && (
          <p>
            Não achamos resultados para <strong>“{query}”</strong>.
          </p>
        )}
        <div className="empty-tips">
          <strong>Algumas dicas</strong>
          <ul>
            <li>Confira se o nome está escrito certo</li>
            <li>Use só parte do título, como “farol”</li>
            <li>Tire um dos filtros ou escolha outro gênero</li>
          </ul>
        </div>
        <div className="empty-actions">
          <button type="button" className="btn btn-secondary" onClick={onClear}>
            <CloseIcon size={16} /> Limpar busca
          </button>
          <button type="button" className="btn btn-primary" onClick={onPopular}>
            Ver filmes populares
          </button>
        </div>
      </div>
    );
  }

  const { title, sub } = heading(view, movies.length);
  return (
    <section>
      <h2 className="results-title">{title}</h2>
      {sub && <p className="results-sub">{sub}</p>}
      <ul className="movie-grid">
        {movies.map((m) => (
          <MovieCard
            key={m.id}
            movie={m}
            onRate={onRate}
            myRating={myRatings?.get(m.id)}
            plain={view.kind === 'popular'}
          />
        ))}
      </ul>
    </section>
  );
}
