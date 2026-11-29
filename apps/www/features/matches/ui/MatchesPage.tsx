'use client';

import { useEffect, useState } from 'react';
import { getAffinity } from '../api';
import type { Match } from '../types';
import { MatchesView, type MatchesStatus } from './MatchesView';

export function MatchesPage() {
  const [min, setMin] = useState(1);
  const [matches, setMatches] = useState<Match[]>([]);
  const [status, setStatus] = useState<MatchesStatus>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    getAffinity(min)
      .then((data) => {
        if (cancelled) return;
        setMatches(data);
        setStatus('done');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [min, attempt]);

  return (
    <MatchesView
      status={status}
      matches={matches}
      min={min}
      onMinChange={setMin}
      onRetry={() => setAttempt((a) => a + 1)}
    />
  );
}
