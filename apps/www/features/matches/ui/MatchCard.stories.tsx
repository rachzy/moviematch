import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { MatchCard } from './MatchCard';
import type { Match } from '../types';
import './matches.css';

const match: Match = {
  targetUserId: 'u1',
  username: 'marina_cx',
  score: 0.69,
  similarity: 0.74,
  coverage: 0.5,
  sharedMovies: 8,
};

const meta = {
  title: 'Matches/MatchCard',
  component: MatchCard,
  args: { match },
  decorators: [
    (Story) => (
      <main className="matches" style={{ padding: 24, maxWidth: 420 }}>
        <ul className="match-list">
          <Story />
        </ul>
      </main>
    ),
  ],
} satisfies Meta<typeof MatchCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const MelhorMatch: Story = {
  args: { best: true, match: { ...match, score: 0.92, sharedMovies: 14 } },
};
export const UmFilme: Story = {
  args: { match: { ...match, sharedMovies: 1 } },
};
export const Alta: Story = {
  args: { match: { ...match, score: 0.82, sharedMovies: 11 } },
};
export const UsernameLongo: Story = {
  args: { match: { ...match, username: 'a'.repeat(40) } },
};
