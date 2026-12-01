import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { http } from '@/shared/lib/http';
import { AuthProvider } from './AuthContext';
import { PrivateNav } from './PrivateNav';

const meta = {
  title: 'Auth/PrivateNav',
  component: PrivateNav,
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => {
      // GET /users/me simulado para o menu da conta.
      http.defaults.adapter = async (config) =>
        ({
          data: {
            id: '1',
            username: 'samuel',
            nickname: 'Samuel',
            avatarUrl: null,
            email: 'samuel@email.com',
          },
          status: 200,
          config,
        }) as never;
      return (
        <AuthProvider>
          <Story />
        </AuthProvider>
      );
    },
  ],
} satisfies Meta<typeof PrivateNav>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Matches: Story = {
  parameters: { nextjs: { navigation: { pathname: '/matches' } } },
};
export const Buscar: Story = {
  parameters: { nextjs: { navigation: { pathname: '/search' } } },
};
export const Historico: Story = {
  parameters: { nextjs: { navigation: { pathname: '/history' } } },
};
export const PaginaDoFilme: Story = {
  parameters: { nextjs: { navigation: { pathname: '/movies/42' } } },
};

// Topbar dentro do <main className="private-main"> usado pelas páginas logadas.
export const ComLayout: Story = {
  parameters: { nextjs: { navigation: { pathname: '/matches' } } },
  decorators: [
    (Story) => (
      <>
        <Story />
        <main className="private-main">Conteúdo da página</main>
      </>
    ),
  ],
};
