'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getRatingHistory } from '../api';
import type { RatingHistoryItem } from '../types';
import { StarRating } from './StarRating';
import './history.css';
import './ratings.css';

const noop = () => {};

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(
    new Date(iso),
  );
}

// Mais de 1 minuto entre criar e alterar = a avaliação foi editada.
const wasEdited = (r: RatingHistoryItem) =>
  Date.parse(r.updatedAt) - Date.parse(r.createdAt) > 60_000;

type ViewProps = {
  status: 'loading' | 'error' | 'done';
  items: RatingHistoryItem[];
};

export function HistoryView({ status, items }: ViewProps) {
  if (status === 'loading') {
    return (
      <ul className="history-list" aria-busy="true" aria-label="Carregando">
        {[0, 1, 2].map((i) => (
          <li key={i} className="history-item skeleton" />
        ))}
      </ul>
    );
  }
  if (status === 'error') {
    return (
      <p className="error-banner" role="alert">
        Não foi possível carregar o seu histórico.
      </p>
    );
  }
  if (items.length === 0) {
    return (
      <div className="history-empty">
        <h2>Você ainda não avaliou nenhum filme</h2>
        <p>Suas notas e comentários aparecem aqui e alimentam seus matches.</p>
        <Link href="/search" className="btn btn-primary">
          Explorar filmes
        </Link>
      </div>
    );
  }
  return (
    <ul className="history-list">
      {items.map((item) => {
        const { movieId, value, comment, createdAt, updatedAt, movie } = item;
        const title = movie?.title ?? `Filme #${movieId}`;
        return (
          <li key={movieId} className="history-item">
            <Link
              href={`/movies/${movieId}`}
              className="history-poster"
              aria-hidden="true"
              tabIndex={-1}
            >
              {movie?.posterUrl && (
                <img
                  src={movie.posterUrl}
                  alt={`Pôster de ${movie.title}`}
                  loading="lazy"
                />
              )}
            </Link>
            <div className="history-info">
              <div className="history-title">
                <Link href={`/movies/${movieId}`}>{title}</Link>
                {movie?.year && <span>{movie.year}</span>}
              </div>
              <StarRating
                value={Number.isInteger(value) ? value : 0}
                onChange={noop}
                readOnly
                label={`Nota ${value} de 5`}
              />
              {comment && <p className="history-comment">{comment}</p>}
              <small className="history-date">
                Avaliado em {formatDate(createdAt)}
                {wasEdited(item) && ` · editado em ${formatDate(updatedAt)}`}
              </small>
            </div>
            {/* Editar e excluir ficam na página do filme, na avaliação. */}
            <Link
              href={`/movies/${movieId}#avaliacao`}
              className="btn btn-secondary history-view"
              aria-label={`Ver avaliação de ${title}`}
            >
              Ver
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function RatingHistory() {
  const [items, setItems] = useState<RatingHistoryItem[]>([]);
  const [status, setStatus] = useState<ViewProps['status']>('loading');

  useEffect(() => {
    getRatingHistory()
      .then((data) => {
        setItems(data);
        setStatus('done');
      })
      .catch(() => setStatus('error'));
  }, []);

  return (
    <section className="history">
      <header className="history-head">
        <h1>Histórico de avaliações</h1>
        <p>Tudo o que você avaliou, do mais recente para o mais antigo.</p>
      </header>
      <HistoryView status={status} items={items} />
    </section>
  );
}
