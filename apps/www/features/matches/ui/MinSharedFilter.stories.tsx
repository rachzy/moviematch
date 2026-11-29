import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { MinSharedFilter } from './MinSharedFilter';

const meta = {
  title: 'Matches/MinSharedFilter',
  component: MinSharedFilter,
  args: { value: 1, onChange: fn() },
} satisfies Meta<typeof MinSharedFilter>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Valor5: Story = { args: { value: 5 } };
export const Desabilitado: Story = { args: { disabled: true } };
