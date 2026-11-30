'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { deleteRating, getRatingHistory, saveRating } from '../api';
import type { RatingHistoryItem } from '../types';
import { DeleteRatingModal } from './DeleteRatingModal';
import { EditRatingModal } from './EditRatingModal';
import { PencilIcon, TrashIcon } from './icons';
import { StarRating } from './StarRating';
import { Toast, type ToastData } from './Toast';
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
  onEdit?: (item: RatingHistoryItem) => void;
  onDelete?: (item: RatingHistoryItem) => void;
};

export function HistoryView({ status, items, onEdit, onDelete }: ViewProps) {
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
            {(onEdit || onDelete) && (
              <div className="history-actions">
                {onEdit && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    aria-label={`Editar avaliação de ${title}`}
                    onClick={() => onEdit(item)}
                  >
                    <PencilIcon /> <span>Editar</span>
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    className="btn btn-danger-outline"
                    aria-label={`Excluir avaliação de ${title}`}
                    onClick={() => onDelete(item)}
                  >
                    <TrashIcon /> <span>Excluir</span>
                  </button>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

type Modal = { kind: 'edit' | 'delete'; item: RatingHistoryItem } | null;

export function RatingHistory() {
  const [items, setItems] = useState<RatingHistoryItem[]>([]);
  const [status, setStatus] = useState<ViewProps['status']>('loading');
  const [modal, setModal] = useState<Modal>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [toast, setToast] = useState<ToastData | null>(null);
  const closeToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    getRatingHistory()
      .then((data) => {
        setItems(data);
        setStatus('done');
      })
      .catch(() => setStatus('error'));
  }, []);

  function open(kind: 'edit' | 'delete', item: RatingHistoryItem) {
    setError(false);
    setModal({ kind, item });
  }

  async function onSave(value: number, comment: string) {
    if (!modal) return;
    setBusy(true);
    setError(false);
    try {
      const saved = await saveRating(modal.item.movieId, value, comment);
      setItems((list) =>
        list.map((i) =>
          i.movieId === modal.item.movieId ? { ...i, ...saved } : i,
        ),
      );
      setModal(null);
      setToast({
        ok: true,
        title: 'Avaliação atualizada!',
        text: 'Seus matches já foram recalculados com a nova nota.',
      });
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  async function onConfirmDelete() {
    if (!modal) return;
    setBusy(true);
    setError(false);
    try {
      await deleteRating(modal.item.movieId);
      setItems((list) => list.filter((i) => i.movieId !== modal.item.movieId));
      setModal(null);
      setToast({
        ok: true,
        title: 'Avaliação excluída',
        text: 'Este filme não conta mais para seus matches.',
      });
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="history">
      <header className="history-head">
        <h1>Histórico de avaliações</h1>
        <p>Tudo o que você avaliou, do mais recente para o mais antigo.</p>
      </header>
      <HistoryView
        status={status}
        items={items}
        onEdit={(item) => open('edit', item)}
        onDelete={(item) => open('delete', item)}
      />
      {modal?.kind === 'edit' && (
        <EditRatingModal
          open
          rating={modal.item}
          saving={busy}
          error={error}
          onCancel={() => setModal(null)}
          onSave={onSave}
        />
      )}
      <DeleteRatingModal
        open={modal?.kind === 'delete'}
        deleting={busy}
        error={error}
        onCancel={() => setModal(null)}
        onConfirm={onConfirmDelete}
      />
      <Toast toast={toast} onClose={closeToast} />
    </section>
  );
}
