import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { MatchesError } from './MatchesError';

const meta = {
  title: 'Matches/MatchesError',
  component: MatchesError,
  args: { onRetry: fn() },
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <main className="matches" style={{ padding: 24 }}>
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof MatchesError>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
