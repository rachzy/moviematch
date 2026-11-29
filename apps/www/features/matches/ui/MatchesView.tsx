'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import './matches.css';
import { MIN_OPTIONS } from '../format';
import type { Match } from '../types';
import { MatchesEmpty } from './MatchesEmpty';
import { MatchesError } from './MatchesError';
import { MatchList } from './MatchList';
import { MatchSkeleton } from './MatchSkeleton';
import { MinSharedFilter } from './MinSharedFilter';

export type MatchesStatus = 'loading' | 'error' | 'done';

type Props = {
  status: MatchesStatus;
  matches: Match[];
  min: number;
  onMinChange: (n: number) => void;
  onRetry: () => void;
};

export function MatchesView({
  status,
  matches,
  min,
  onMinChange,
  onRetry,
}: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  // Ao clicar em "Tentar novamente"/"Reduzir o mínimo" o botão some e o foco
  // cai no <body>: devolvemos o foco ao título.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (document.activeElement === document.body) heading.current?.focus();
  }, [status]);

  const filter = <MinSharedFilter value={min} onChange={onMinChange} />;
  const previousMin = [...MIN_OPTIONS].reverse().find((n) => n < min) ?? 1;

  let content;
  if (status === 'loading') {
    content = (
      <>
        {filter}
        <MatchSkeleton />
      </>
    );
  } else if (status === 'error') {
    content = <MatchesError onRetry={onRetry} />;
  } else if (matches.length === 0 && min === 1) {
    content = <MatchesEmpty variant="no-ratings" />;
  } else if (matches.length === 0) {
    content = (
      <>
        {filter}
        <MatchesEmpty
          variant="filtered"
          min={min}
          onReduceMin={() => onMinChange(previousMin)}
        />
      </>
    );
  } else {
    content = (
      <>
        {filter}
        <MatchList matches={matches} />
        <p className="matches-hint">
          Quanto mais filmes você avalia, mais precisos ficam seus matches.{' '}
          <Link href="/search">Avaliar mais filmes</Link>
        </p>
      </>
    );
  }

  let announcement = '';
  if (status === 'loading') announcement = 'Carregando seus matches';
  else if (status === 'done')
    announcement =
      matches.length === 0
        ? 'Nenhum match encontrado'
        : `${matches.length} ${matches.length === 1 ? 'match encontrado' : 'matches encontrados'}`;

  return (
    <section className="matches">
      <h1 ref={heading} tabIndex={-1}>
        Seus matches
      </h1>
      <p className="matches-subtitle">
        Pessoas com gosto parecido com o seu, a partir das notas que vocês deram
        aos mesmos filmes.
      </p>
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>
      <div>{content}</div>
    </section>
  );
}
