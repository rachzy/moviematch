import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PrivateNav } from './PrivateNav';

let path = '/matches';
vi.mock('next/navigation', () => ({ usePathname: () => path }));
vi.mock('./AuthContext', () => ({ useAuth: () => ({ logout: vi.fn() }) }));

describe('PrivateNav', () => {
  it('lista os links na ordem e o botão Sair', () => {
    render(<PrivateNav />);
    const nav = screen.getByRole('navigation', { name: 'Principal' });
    const links = Array.from(nav.querySelectorAll('a')).map(
      (a) => a.textContent,
    );
    expect(links).toEqual(['Matches', 'Buscar', 'Histórico', 'Perfil']);
    expect(screen.getByRole('button', { name: 'Sair' })).toBeInTheDocument();
  });

  it.each([
    ['/matches', 'Matches'],
    ['/search', 'Buscar'],
    ['/history', 'Histórico'],
  ])('em %s só %s tem aria-current', (p, label) => {
    path = p;
    render(<PrivateNav />);
    const current = screen
      .getAllByRole('link')
      .filter((a) => a.getAttribute('aria-current') === 'page');
    expect(current.map((a) => a.textContent)).toEqual([label]);
  });
});
