'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { getStudios, searchMovies } from '../api';
import type { Movie, SearchFilters as Filters, Studio } from '../types';
import { Releases } from './Releases';
import { SearchBar } from './SearchBar';
import { SearchFilters } from './SearchFilters';
import { SearchResults, type ResultsView } from './SearchResults';
import './movies.css';

type Status = 'loading' | 'done' | 'error';

const NO_FILTERS: Filters = { genre: null, studio: null, actor: null };
const hasFilters = (f: Filters) => !!(f.genre || f.studio || f.actor);

// `onRate`: quem compõe a tela abre a janela de avaliação (app/(private)/search).
// `releases`: mostra "Em cartaz" acima dos populares (desligado nas stories).
// `myRatings`: notas que o usuário já deu (aparecem nos cartões).
export function MovieSearch({
  onRate,
  releases = true,
  myRatings,
}: {
  onRate?: (movie: Movie) => void;
  releases?: boolean;
  myRatings?: Map<number, number>;
}) {
  const [text, setText] = useState('');
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [studios, setStudios] = useState<Studio[]>([]);
  const [status, setStatus] = useState<Status>('loading');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [view, setView] = useState<ResultsView>({ kind: 'popular' });
  // Cancela a busca anterior para uma resposta antiga não sobrescrever a nova.
  const controller = useRef<AbortController>(null);

  // Sem texto nem filtros, a API devolve os filmes populares.
  const run = useCallback(async (q: string, f: Filters) => {
    controller.current?.abort();
    const ctrl = (controller.current = new AbortController());
    const term = q.trim();
    setView(
      term || hasFilters(f)
        ? { kind: 'search', query: term, filters: f }
        : { kind: 'popular' },
    );
    setStatus('loading');
    try {
      const results = await searchMovies(
        {
          q: term || undefined,
          genre: f.genre ?? undefined,
          studio: f.studio?.id,
          actor: f.actor ?? undefined,
        },
        ctrl.signal,
      );
      if (ctrl.signal.aborted) return;
      setMovies(results);
      setStatus('done');
    } catch {
      if (!ctrl.signal.aborted) setStatus('error');
    }
  }, []);

  useEffect(() => {
    void run('', NO_FILTERS);
    getStudios()
      .then(setStudios)
      .catch(() => setStudios([]));
  }, [run]);

  function changeFilters(f: Filters) {
    setFilters(f);
    void run(text, f);
  }

  function clear() {
    setText('');
    void run('', filters);
  }

  function popular() {
    setText('');
    setFilters(NO_FILTERS);
    void run('', NO_FILTERS);
  }

  return (
    <div className="movie-search">
      <header className="movie-search-head">
        <h1>Buscar filmes</h1>
        <p className="movie-search-sub">
          Busque pelo nome do filme, filtre por gênero, estúdio ou ator e avalie
          o que assistiu.
        </p>
      </header>
      <SearchBar
        value={text}
        loading={status === 'loading' && view.kind === 'search'}
        onChange={setText}
        onSubmit={() => run(text, filters)}
      />
      <SearchFilters
        value={filters}
        studios={studios}
        onChange={changeFilters}
      />
      {releases && view.kind === 'popular' && <Releases />}
      <SearchResults
        status={status}
        movies={movies}
        view={view}
        onClear={clear}
        onPopular={popular}
        onRate={onRate}
        myRatings={myRatings}
      />
    </div>
  );
}
