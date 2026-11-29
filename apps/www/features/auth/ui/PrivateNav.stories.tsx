import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { AuthProvider } from './AuthContext';
import { PrivateNav } from './PrivateNav';

const meta = {
  title: 'Auth/PrivateNav',
  component: PrivateNav,
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <AuthProvider>
        <Story />
      </AuthProvider>
    ),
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
