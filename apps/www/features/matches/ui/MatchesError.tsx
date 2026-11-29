import './matches.css';

export function MatchesError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="match-state" role="alert">
      <span
        className="match-state-icon"
        style={{ color: 'var(--error)', background: 'var(--error-bg)' }}
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M12 8v5M12 17h.01" />
          <circle cx="12" cy="12" r="10" />
        </svg>
      </span>
      <h2>Não foi possível carregar seus matches</h2>
      <p>Tente novamente em instantes.</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        Tentar novamente
      </button>
    </div>
  );
}
