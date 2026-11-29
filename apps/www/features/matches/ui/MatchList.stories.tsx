import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { MatchList } from './MatchList';
import type { Match } from '../types';
import './matches.css';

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
  title: 'Matches/MatchList',
  component: MatchList,
  args: { matches },
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <main className="matches" style={{ padding: 24 }}>
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof MatchList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Cheia: Story = {};
export const UmItem: Story = { args: { matches: matches.slice(0, 1) } };
