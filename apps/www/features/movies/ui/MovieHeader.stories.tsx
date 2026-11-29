import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { MovieHeaderView } from './MovieHeader';

const meta = {
  title: 'Movies/MovieHeader',
  component: MovieHeaderView,
} satisfies Meta<typeof MovieHeaderView>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Loaded: Story = {
  args: {
    movie: {
      id: 603,
      title: 'Matrix',
      year: 1999,
      posterUrl: null,
      overview: 'Um hacker descobre a verdadeira natureza da realidade.',
      genres: ['Ação', 'Ficção científica'],
      cast: [],
    },
  },
};

export const Loading: Story = { args: { movie: null } };

export const Failed: Story = { args: { movie: null, failed: true } };
