import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PrivateNav } from './PrivateNav';

let path = '/matches';
vi.mock('next/navigation', () => ({ usePathname: () => path }));
vi.mock('./AuthContext', () => ({ useAuth: () => ({ logout: vi.fn() }) }));
vi.mock('../api', () => ({ getMe: () => new Promise(() => {}) }));

describe('PrivateNav', () => {
  it('mostra o logo, os links na ordem e o menu da conta', () => {
    render(<PrivateNav />);
    const nav = screen.getByRole('navigation', { name: 'Principal' });
    const links = Array.from(nav.querySelectorAll('a')).map(
      (a) => a.textContent,
    );
    expect(links).toEqual(['Matches', 'Buscar', 'Histórico', 'Perfil']);
    expect(screen.getByRole('link', { name: 'MovieMatch' })).toHaveAttribute(
      'href',
      '/search',
    );
    expect(
      screen.getByRole('button', { name: 'Menu da conta' }),
    ).toBeInTheDocument();
  });

  it.each([
    ['/matches', 'Matches'],
    ['/search', 'Buscar'],
    ['/history', 'Histórico'],
    ['/movies/42', 'Buscar'],
  ])('em %s só %s tem aria-current', (p, label) => {
    path = p;
    render(<PrivateNav />);
    const nav = screen.getByRole('navigation', { name: 'Principal' });
    const current = Array.from(nav.querySelectorAll('a')).filter(
      (a) => a.getAttribute('aria-current') === 'page',
    );
    expect(current.map((a) => a.textContent)).toEqual([label]);
  });
});
