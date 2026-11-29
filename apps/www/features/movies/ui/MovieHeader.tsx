'use client';

import { useEffect, useState } from 'react';
import { getMovie } from '../api';
import type { MovieDetails } from '../types';
import './movies.css';

type ViewProps = { movie: MovieDetails | null; failed?: boolean };

export function MovieHeaderView({ movie, failed }: ViewProps) {
  if (failed) return <p className="movie-header-error">Filme indisponível.</p>;
  if (!movie) return <div className="movie-header skeleton" aria-busy="true" />;
  return (
    <header className="movie-header">
      <div className="movie-header-poster">
        {movie.posterUrl && (
          <img src={movie.posterUrl} alt={`Pôster de ${movie.title}`} />
        )}
      </div>
      <div className="movie-header-info">
        <h1>
          {movie.title}
          {movie.year && <span> ({movie.year})</span>}
        </h1>
        {movie.genres.length > 0 && (
          <p className="movie-header-genres">{movie.genres.join(' · ')}</p>
        )}
        {movie.overview && (
          <p className="movie-header-overview">{movie.overview}</p>
        )}
      </div>
    </header>
  );
}

export function MovieHeader({ movieId }: { movieId: number }) {
  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getMovie(movieId)
      .then(setMovie)
      .catch(() => setFailed(true));
  }, [movieId]);

  return <MovieHeaderView movie={movie} failed={failed} />;
}
