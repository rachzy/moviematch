import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { MatchesView } from './MatchesView';
import type { Match } from '../types';

const mk = (i: number, username: string, score: number, n: number): Match => ({
  targetUserId: `u${i}`,
  username,
  score,
  similarity: Math.min(1, score + 0.05),
  coverage: 0.5,
  sharedMovies: n,
});

const matches = [
  mk(1, 'marina_cx', 0.92, 14),
  mk(2, 'joao.filmes', 0.82, 11),
  mk(3, 'carla_m', 0.69, 8),
  mk(4, 'pedro99', 0.56, 5),
  mk(5, 'lucia', 0.43, 2),
  mk(6, 'rafa', 0.35, 1),
];

const meta = {
  title: 'Matches/MatchesView',
  component: MatchesView,
  args: {
    status: 'done',
    matches,
    min: 1,
    onMinChange: fn(),
    onRetry: fn(),
  },
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <div style={{ padding: 24 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MatchesView>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Lista: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
export const SemAvaliacoes: Story = { args: { matches: [] } };
export const FiltroSemResultado: Story = { args: { matches: [], min: 5 } };
export const Carregando: Story = { args: { status: 'loading', matches: [] } };
export const Erro: Story = { args: { status: 'error', matches: [] } };
