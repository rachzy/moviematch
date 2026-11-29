import './matches.css';
import { MIN_OPTIONS } from '../format';

export function MinSharedFilter({
  value,
  onChange,
}: {
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="match-filter">
      <label htmlFor="min-shared">Mínimo de filmes em comum</label>
      <select
        id="min-shared"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      >
        {MIN_OPTIONS.map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
    </div>
  );
}
