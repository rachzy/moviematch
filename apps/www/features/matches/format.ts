export const MIN_OPTIONS = [1, 2, 3, 5] as const;

const AVATAR_PALETTE = [
  { background: '#2563eb', color: '#ffffff' },
  { background: '#60a5fa', color: '#0b1220' },
  { background: '#f59e0b', color: '#0b1220' },
  { background: '#22c55e', color: '#0b1220' },
  { background: '#f87171', color: '#0b1220' },
  { background: '#94a3b8', color: '#0b1220' },
];

export function toPercent(n: number): number {
  return Math.round(n * 100);
}

export function sharedLabel(n: number): string {
  return `${n} ${n === 1 ? 'filme' : 'filmes'} em comum`;
}

export function avatarColors(username: string): {
  background: string;
  color: string;
} {
  let h = 0;
  for (let i = 0; i < username.length; i++) {
    h = (h * 31 + username.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTE[h % AVATAR_PALETTE.length];
}
