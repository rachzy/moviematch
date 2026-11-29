import { avatarColors, sharedLabel, toPercent } from './format';

const PALETTE = [
  { background: '#2563eb', color: '#ffffff' },
  { background: '#60a5fa', color: '#0b1220' },
  { background: '#f59e0b', color: '#0b1220' },
  { background: '#22c55e', color: '#0b1220' },
  { background: '#f87171', color: '#0b1220' },
  { background: '#94a3b8', color: '#0b1220' },
];

describe('toPercent', () => {
  it('arredonda para inteiro', () => {
    expect(toPercent(0.92)).toBe(92);
    expect(toPercent(0.796)).toBe(80);
    expect(toPercent(0.004)).toBe(0);
  });
});

describe('sharedLabel', () => {
  it('usa singular e plural', () => {
    expect(sharedLabel(1)).toBe('1 filme em comum');
    expect(sharedLabel(14)).toBe('14 filmes em comum');
  });
});

describe('avatarColors', () => {
  it('é determinístico e vem da paleta', () => {
    const a = avatarColors('marina_cx');
    expect(avatarColors('marina_cx')).toEqual(a);
    expect(PALETTE).toContainEqual(a);
  });

  it('não lança com username vazio', () => {
    expect(() => avatarColors('')).not.toThrow();
  });
});
