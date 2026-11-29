import './matches.css';
import { avatarColors, sharedLabel, toPercent } from '../format';
import type { Match } from '../types';

function MatchAvatar({ username }: { username: string }) {
  return (
    <span
      className="match-avatar"
      style={avatarColors(username)}
      aria-hidden="true"
    >
      {username.charAt(0).toUpperCase()}
    </span>
  );
}

function CompatibilityBar({
  percent,
  username,
}: {
  percent: number;
  username: string;
}) {
  return (
    <div
      className={`match-bar${percent >= 80 ? ' high' : ''}`}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={`${percent}% de compatibilidade`}
      aria-label={`Compatibilidade com @${username}`}
    >
      <div className="match-bar-fill" style={{ width: `${percent}%` }} />
    </div>
  );
}

export function MatchCard({
  match,
  best = false,
}: {
  match: Match;
  best?: boolean;
}) {
  const percent = toPercent(match.score);
  return (
    <li className="match-card">
      <div className="match-head">
        <MatchAvatar username={match.username} />
        <div className="match-id">
          <span className="match-username">@{match.username}</span>
          <span className="match-shared">
            {sharedLabel(match.sharedMovies)}
          </span>
        </div>
        {best && <span className="match-badge">Melhor match</span>}
      </div>
      <div className="match-score">
        <span className="match-percent">{percent}%</span>
        <span className="match-percent-label">de compatibilidade</span>
      </div>
      <CompatibilityBar percent={percent} username={match.username} />
      <span className="match-similarity">
        Gostos parecidos: {toPercent(match.similarity)}%
      </span>
    </li>
  );
}
