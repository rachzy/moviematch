import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getAffinity } from '../api';
import type { Match } from '../types';
import { MatchesPage } from './MatchesPage';

vi.mock('../api');
const mocked = vi.mocked(getAffinity);

const m = (username: string, score: number): Match => ({
  targetUserId: username,
  username,
  score,
  similarity: score,
  coverage: 0.5,
  sharedMovies: 3,
});

function deferred<T>() {
  let resolve!: (v: T) => void;
  const promise = new Promise<T>((r) => (resolve = r));
  return { promise, resolve };
}

beforeEach(() => {
  mocked.mockReset();
});

describe('MatchesPage', () => {
  it('mostra a lista', async () => {
    mocked.mockResolvedValue([m('marina_cx', 0.92)]);
    render(<MatchesPage />);
    expect(await screen.findByText('@marina_cx')).toBeInTheDocument();
    expect(screen.getByText('Melhor match')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('1 match encontrado');
  });

  it('anuncia o total no plural', async () => {
    mocked.mockResolvedValue([m('a', 0.9), m('b', 0.8)]);
    render(<MatchesPage />);
    await screen.findByText('@a');
    expect(screen.getByRole('status')).toHaveTextContent(
      '2 matches encontrados',
    );
  });

  it('vazio com mínimo 1 não mostra filtro', async () => {
    mocked.mockResolvedValue([]);
    render(<MatchesPage />);
    expect(
      await screen.findByText(
        'Ainda não encontramos pessoas com gosto parecido',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Nenhum match encontrado',
    );
  });

  it('vazio filtrado permite reduzir o mínimo', async () => {
    mocked.mockResolvedValueOnce([m('a', 0.9)]).mockResolvedValue([]);
    render(<MatchesPage />);
    await screen.findByText('@a');
    await userEvent.selectOptions(screen.getByRole('combobox'), '5');
    expect(
      await screen.findByText('Ninguém com 5 filmes em comum ainda'),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByText('Reduzir o mínimo'));
    expect(mocked).toHaveBeenLastCalledWith(3);
    expect(await screen.findByRole('combobox')).toHaveValue('3');
    // o botão "Reduzir o mínimo" foi desmontado: o foco volta ao título
    expect(screen.getByRole('heading', { name: 'Seus matches' })).toHaveFocus();
  });

  it('erro e tentar novamente com o mesmo mínimo', async () => {
    mocked.mockRejectedValueOnce(new Error('x'));
    render(<MatchesPage />);
    expect(
      await screen.findByText('Não foi possível carregar seus matches'),
    ).toBeInTheDocument();
    mocked.mockResolvedValue([m('marina_cx', 0.9)]);
    await userEvent.click(screen.getByText('Tentar novamente'));
    expect(mocked).toHaveBeenCalledTimes(2);
    expect(mocked).toHaveBeenLastCalledWith(1);
    expect(await screen.findByText('@marina_cx')).toBeInTheDocument();
  });

  it('devolve o foco ao título quando o botão some (tentar novamente)', async () => {
    mocked.mockRejectedValueOnce(new Error('x'));
    render(<MatchesPage />);
    await screen.findByText('Não foi possível carregar seus matches');
    mocked.mockReturnValueOnce(deferred<Match[]>().promise);
    await userEvent.click(screen.getByText('Tentar novamente'));
    expect(screen.getByRole('status')).toHaveTextContent(
      'Carregando seus matches',
    );
    expect(screen.getByRole('heading', { name: 'Seus matches' })).toHaveFocus();
  });

  it('ignora resposta antiga fora de ordem', async () => {
    const d3 = deferred<Match[]>();
    const d5 = deferred<Match[]>();
    mocked
      .mockReturnValueOnce(deferred<Match[]>().promise)
      .mockReturnValueOnce(d3.promise)
      .mockReturnValueOnce(d5.promise);
    render(<MatchesPage />);
    const select = screen.getByRole('combobox');
    await userEvent.selectOptions(select, '3');
    await userEvent.selectOptions(select, '5');
    await act(async () => d5.resolve([m('cinco', 0.8)]));
    await act(async () => d3.resolve([m('tres', 0.7)]));
    expect(screen.getByText('@cinco')).toBeInTheDocument();
    expect(screen.queryByText('@tres')).not.toBeInTheDocument();
  });

  it('desmontar com promessa pendente não quebra e não renderiza nada', async () => {
    const d = deferred<Match[]>();
    mocked.mockReturnValue(d.promise);
    const { container, unmount } = render(<MatchesPage />);
    unmount();
    await act(async () => d.resolve([m('a', 0.9)]));
    expect(container).toBeEmptyDOMElement();
  });
});
