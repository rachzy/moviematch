import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { MatchSkeleton } from './MatchSkeleton';

const meta = {
  title: 'Matches/MatchSkeleton',
  component: MatchSkeleton,
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <main className="matches" style={{ padding: 24 }}>
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof MatchSkeleton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
