import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Match } from '../types';
import { MatchCard } from './MatchCard';

const base: Match = {
  targetUserId: 'u1',
  username: 'marina_cx',
  score: 0.92,
  similarity: 0.94,
  coverage: 0.5,
  sharedMovies: 14,
};

function renderCard(over: Partial<Match> = {}, best?: boolean) {
  return render(
    <ul>
      <MatchCard match={{ ...base, ...over }} best={best} />
    </ul>,
  );
}

describe('MatchCard', () => {
  it('mostra os dados do match', () => {
    renderCard();
    expect(screen.getByText('@marina_cx')).toBeInTheDocument();
    expect(screen.getByText('92%')).toBeInTheDocument();
    expect(screen.getByText('de compatibilidade')).toBeInTheDocument();
    expect(screen.getByText('14 filmes em comum')).toBeInTheDocument();
    expect(screen.getByText('Gostos parecidos: 94%')).toBeInTheDocument();
  });

  it('usa singular para 1 filme', () => {
    renderCard({ sharedMovies: 1 });
    expect(screen.getByText('1 filme em comum')).toBeInTheDocument();
  });

  it('mostra o selo só no melhor match', () => {
    const { unmount } = renderCard();
    expect(screen.queryByText('Melhor match')).not.toBeInTheDocument();
    unmount();
    renderCard({}, true);
    expect(screen.getByText('Melhor match')).toBeInTheDocument();
  });

  it('expõe a barra como progressbar', () => {
    renderCard();
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '92');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
    expect(bar).toHaveAttribute('aria-valuetext', '92% de compatibilidade');
    expect(bar).toHaveAttribute('aria-label', 'Compatibilidade com @marina_cx');
  });

  it('0.796 arredonda para 80 e fica verde', () => {
    renderCard({ score: 0.796 });
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '80');
    expect(bar).toHaveClass('high');
  });

  it('0.79 não fica verde', () => {
    renderCard({ score: 0.79 });
    expect(screen.getByRole('progressbar')).not.toHaveClass('high');
  });

  it('0.004 mostra 0% e barra com largura 0', () => {
    renderCard({ score: 0.004 });
    expect(screen.getByText('0%')).toBeInTheDocument();
    const bar = screen.getByRole('progressbar');
    expect(bar.firstElementChild).toHaveStyle({ width: '0%' });
  });
});
