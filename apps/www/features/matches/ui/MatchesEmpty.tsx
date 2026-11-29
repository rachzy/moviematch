import Link from 'next/link';
import './matches.css';

export function MatchesEmpty({
  variant,
  min,
  onReduceMin,
}: {
  variant: 'no-ratings' | 'filtered';
  min?: number;
  onReduceMin?: () => void;
}) {
  return (
    <div className="match-state">
      <span className="match-state-icon" style={{ color: 'var(--stars)' }}>
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" />
        </svg>
      </span>
      {variant === 'no-ratings' ? (
        <>
          <h2>Ainda não há matches para você</h2>
          <p>
            Avalie alguns filmes e a gente encontra pessoas com gosto parecido.
          </p>
          <Link href="/search" className="btn btn-primary">
            Buscar filmes
          </Link>
        </>
      ) : (
        <>
          <h2>Ninguém com {min} filmes em comum ainda</h2>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onReduceMin}
          >
            Reduzir o mínimo
          </button>
        </>
      )}
    </div>
  );
}
