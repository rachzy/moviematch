import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { getMe } from '../api';
import { UserMenu } from './UserMenu';

vi.mock('../api', () => ({ getMe: vi.fn() }));
vi.mock('./AuthContext', () => ({ useAuth: () => ({ logout: vi.fn() }) }));

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open');
  };
});

describe('UserMenu', () => {
  it('mostra as iniciais e abre o menu com e-mail, perfil e Sair', async () => {
    vi.mocked(getMe).mockResolvedValue({
      id: '1',
      username: 'ana',
      nickname: 'Ana Maria',
      avatarUrl: null,
      email: 'ana@email.com',
    });
    render(<UserMenu />);
    const avatar = await screen.findByRole('button', { name: 'Menu da conta' });
    expect(await screen.findByText('AM')).toBeInTheDocument();

    await userEvent.click(avatar);
    expect(screen.getByText('ana@email.com')).toBeInTheDocument();
    expect(
      screen.getByRole('menuitem', { name: 'Meu perfil' }),
    ).toHaveAttribute('href', '/profile');
    await userEvent.click(screen.getByRole('menuitem', { name: 'Sair' }));
    expect(
      screen.getByRole('dialog', { name: 'Deseja sair da sua conta?' }),
    ).toBeInTheDocument();
  });

  it('usa a foto do perfil quando existe', async () => {
    vi.mocked(getMe).mockResolvedValue({
      id: '1',
      username: 'ana',
      nickname: null,
      avatarUrl: 'https://exemplo.com/ana.png',
      email: 'ana@email.com',
    });
    const { container } = render(<UserMenu />);
    await screen.findByRole('button', { name: 'Menu da conta' });
    await vi.waitFor(() =>
      expect(container.querySelector('img')).toHaveAttribute(
        'src',
        'https://exemplo.com/ana.png',
      ),
    );
  });
});
