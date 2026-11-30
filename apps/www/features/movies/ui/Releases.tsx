'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getReleases } from '../api';
import type { Releases as Data } from '../types';
import { FilmIcon, TicketIcon } from './icons';

// Visual puro (usado também nas stories).
export function ReleasesView({ data }: { data: Data | null }) {
  if (!data) {
    return (
      <section className="releases" aria-busy="true" aria-label="Em cartaz">
        <div className="skeleton releases-skeleton">
          <span />
        </div>
      </section>
    );
  }
  if (!data.movies.length) return null;

  return (
    <section className="releases" aria-labelledby="releases-title">
      <header className="releases-head">
        <h2 id="releases-title">
          <TicketIcon size={18} />
          {data.personalized ? 'Em cartaz para você' : 'Em cartaz agora'}
        </h2>
        <p>
          {data.personalized
            ? 'Lançamentos dos gêneros que você avaliou bem. Também mandamos por e-mail.'
            : 'Avalie filmes com 4 ou 5 estrelas para receber lançamentos do seu gosto.'}
        </p>
      </header>
      <ul className="releases-list">
        {data.movies.map((m) => (
          <li key={m.id}>
            <Link href={`/movies/${m.id}`} className="release-card">
              <div className="release-poster">
                {m.posterUrl ? (
                  <img src={m.posterUrl} alt={`Pôster de ${m.title}`} />
                ) : (
                  <FilmIcon size={28} />
                )}
              </div>
              <div className="release-info">
                <strong title={m.title}>{m.title}</strong>
                {data.personalized && m.genre && (
                  <span>Porque você curtiu {m.genre}</span>
                )}
                {!data.personalized && m.year && <span>{m.year}</span>}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Busca os lançamentos uma vez; se a API falhar, a seção só não aparece.
export function Releases() {
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getReleases()
      .then(setData)
      .catch(() => setFailed(true));
  }, []);

  return failed ? null : <ReleasesView data={data} />;
}
