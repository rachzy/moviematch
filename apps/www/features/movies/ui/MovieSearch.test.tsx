import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getReleases, getStudios, searchMovies } from '../api';
import type { Movie } from '../types';
import { MovieSearch } from './MovieSearch';

vi.mock('../api', () => ({
  searchMovies: vi.fn(),
  getStudios: vi.fn(),
  getReleases: vi.fn(),
}));

const farol: Movie = {
  id: 1,
  title: 'O Último Farol',
  year: 2019,
  posterUrl: null,
  rating: 4.3,
  genre: 'Drama',
};
const lastCall = () => vi.mocked(searchMovies).mock.lastCall?.[0];

describe('MovieSearch', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(searchMovies).mockResolvedValue([farol]);
    vi.mocked(getStudios).mockResolvedValue([{ id: 41077, name: 'A24' }]);
    vi.mocked(getReleases).mockResolvedValue({
      personalized: true,
      movies: [{ ...farol, id: 9, title: 'Correnteza', genre: 'Drama' }],
    });
  });

  it('abre com "Em cartaz para você" e os populares, sem botão Avaliar', async () => {
    render(<MovieSearch onRate={vi.fn()} />);
    expect(await screen.findByText('Populares agora')).toBeInTheDocument();
    expect(lastCall()).toEqual({
      q: undefined,
      genre: undefined,
      studio: undefined,
      actor: undefined,
    });
    expect(await screen.findByText('Em cartaz para você')).toBeInTheDocument();
    expect(screen.getByText('Porque você curtiu Drama')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Avaliar/ })).toBeNull();
  });

  it('busca pelo nome e avalia pelo cartão', async () => {
    const onRate = vi.fn();
    render(<MovieSearch onRate={onRate} />);
    await screen.findByText('Populares agora');

    await userEvent.type(
      screen.getByPlaceholderText('Digite o nome do filme'),
      'farol',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }));

    expect(lastCall()).toMatchObject({ q: 'farol' });
    expect(
      await screen.findByText('1 filme com “farol” no título'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Em cartaz para você')).toBeNull();
    await userEvent.click(
      screen.getByRole('button', { name: 'Avaliar O Último Farol' }),
    );
    expect(onRate).toHaveBeenCalledWith(farol);
  });

  it('combina os filtros de gênero, estúdio e ator e remove pelo chip', async () => {
    render(<MovieSearch />);
    await screen.findByText('Populares agora');

    await userEvent.click(screen.getByRole('button', { name: 'Gênero' }));
    await userEvent.click(screen.getByRole('button', { name: 'Drama' }));
    await userEvent.click(screen.getByRole('button', { name: 'Estúdio' }));
    await userEvent.click(screen.getByRole('button', { name: 'A24' }));
    await userEvent.click(screen.getByRole('button', { name: 'Ator' }));
    await userEvent.type(
      screen.getByLabelText('Nome do ator ou atriz'),
      'Helena Duarte',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Aplicar' }));

    expect(lastCall()).toEqual({
      q: undefined,
      genre: 'Drama',
      studio: 41077,
      actor: 'Helena Duarte',
    });
    expect(
      await screen.findByText('1 filme · Drama · A24 · com Helena Duarte'),
    ).toBeInTheDocument();

    const chips = screen.getByRole('list', { name: 'Filtros ativos' });
    await userEvent.click(
      within(chips).getByRole('button', { name: 'Remover filtro A24' }),
    );
    expect(lastCall()).toMatchObject({ genre: 'Drama', studio: undefined });
  });

  it('mostra a nota do usuário no cartão, e não a do TMDB', async () => {
    render(<MovieSearch myRatings={new Map([[1, 4]])} />);
    expect(
      await screen.findByLabelText('Sua nota: 4 de 5'),
    ).toBeInTheDocument();
    expect(screen.queryByText('4,3')).toBeNull();
  });

  it('sem resultado, "Ver filmes populares" volta para os populares', async () => {
    render(<MovieSearch />);
    await screen.findByText('Populares agora');
    vi.mocked(searchMovies).mockResolvedValueOnce([]);
    await userEvent.type(screen.getByRole('textbox'), 'xyz');
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }));
    await userEvent.click(
      await screen.findByRole('button', { name: 'Ver filmes populares' }),
    );
    expect(await screen.findByText('Populares agora')).toBeInTheDocument();
  });
});
