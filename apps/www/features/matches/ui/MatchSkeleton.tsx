import './matches.css';

export function MatchSkeleton({ count = 4 }: { count?: number }) {
  return (
    <ul className="match-list" aria-busy="true">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="match-card match-skeleton" aria-hidden>
          <div className="match-head">
            <span className="skeleton-block match-avatar" />
            <span className="skeleton-block skeleton-line" />
          </div>
          <span className="skeleton-block skeleton-percent" />
          <span className="skeleton-block match-bar" />
          <span className="skeleton-block skeleton-line short" />
        </li>
      ))}
    </ul>
  );
}
