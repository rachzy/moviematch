import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { MatchesEmpty } from './MatchesEmpty';

const meta = {
  title: 'Matches/MatchesEmpty',
  component: MatchesEmpty,
  args: { variant: 'no-ratings', onReduceMin: fn() },
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <main className="matches" style={{ padding: 24 }}>
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof MatchesEmpty>;
export default meta;
type Story = StoryObj<typeof meta>;

export const SemAvaliacoes: Story = {};
export const FiltroAtivo: Story = { args: { variant: 'filtered', min: 5 } };
