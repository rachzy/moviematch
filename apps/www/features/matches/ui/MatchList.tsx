import './matches.css';
import type { Match } from '../types';
import { MatchCard } from './MatchCard';

export function MatchList({ matches }: { matches: Match[] }) {
  return (
    <ul className="match-list" aria-label="Lista de matches">
      {matches.map((m, i) => (
        <MatchCard key={m.targetUserId} match={m} best={i === 0} />
      ))}
    </ul>
  );
}
