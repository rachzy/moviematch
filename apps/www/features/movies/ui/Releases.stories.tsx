import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { Movie } from '../types';
import { ReleasesView } from './Releases';
import './movies.css';

const movie = (id: number, title: string, genre: string): Movie => ({
  id,
  title,
  year: 2026,
  posterUrl: null,
  rating: null,
  genre,
});
const movies = [
  movie(1, 'Correnteza', 'Drama'),
  movie(2, 'Operação Aurora', 'Ação'),
  movie(3, 'Risos de Domingo', 'Comédia'),
];

const meta = {
  title: 'Movies/Releases',
  component: ReleasesView,
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 928, margin: '0 auto', padding: 24 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ReleasesView>;
export default meta;
type Story = StoryObj<typeof meta>;

// Pessoa que já avaliou filmes com 4 ou 5 estrelas.
export const ParaVoce: Story = {
  args: { data: { personalized: true, movies } },
};
// Ainda sem avaliações altas: lançamentos do momento.
export const EmCartazAgora: Story = {
  args: { data: { personalized: false, movies } },
};
export const Carregando: Story = { args: { data: null } };
