import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MatchesEmpty } from './MatchesEmpty';
import { MatchesError } from './MatchesError';
import { MatchSkeleton } from './MatchSkeleton';
import { MinSharedFilter } from './MinSharedFilter';

describe('MinSharedFilter', () => {
  it('tem as opções e chama onChange com número', async () => {
    const onChange = vi.fn();
    render(<MinSharedFilter value={1} onChange={onChange} />);
    const select = screen.getByLabelText('Mínimo de filmes em comum');
    const opts = screen.getAllByRole('option').map((o) => o.textContent);
    expect(opts).toEqual(['1', '2', '3', '5']);
    await userEvent.selectOptions(select, '3');
    expect(onChange).toHaveBeenCalledWith(3);
  });
});

describe('MatchSkeleton', () => {
  it('tem aria-busy e 4 itens por padrão', () => {
    const { container, rerender } = render(<MatchSkeleton />);
    expect(container.querySelector('ul')).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelectorAll('li')).toHaveLength(4);
    expect(screen.getByRole('status')).toHaveTextContent(
      'Carregando seus matches',
    );
    rerender(<MatchSkeleton count={2} />);
    expect(container.querySelectorAll('li')).toHaveLength(2);
  });
});

describe('MatchesEmpty', () => {
  it('no-ratings tem link para /search', () => {
    render(<MatchesEmpty variant="no-ratings" />);
    expect(screen.getByRole('link', { name: 'Buscar filmes' })).toHaveAttribute(
      'href',
      '/search',
    );
  });

  it('filtered reduz o mínimo', async () => {
    const onReduceMin = vi.fn();
    render(
      <MatchesEmpty variant="filtered" min={5} onReduceMin={onReduceMin} />,
    );
    expect(
      screen.getByText('Ninguém com 5 filmes em comum ainda'),
    ).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole('button', { name: 'Reduzir o mínimo' }),
    );
    expect(onReduceMin).toHaveBeenCalled();
  });
});

describe('MatchesError', () => {
  it('é alert e chama onRetry', async () => {
    const onRetry = vi.fn();
    render(<MatchesError onRetry={onRetry} />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole('button', { name: 'Tentar novamente' }),
    );
    expect(onRetry).toHaveBeenCalled();
  });
});
