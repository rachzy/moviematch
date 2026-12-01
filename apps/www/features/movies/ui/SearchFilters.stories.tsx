import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { SearchFilters as Filters } from '../types';
import { SearchFilters } from './SearchFilters';
import './movies.css';

const studios = [
  { id: 41077, name: 'A24' },
  { id: 174, name: 'Warner Bros. Pictures' },
  { id: 10342, name: 'Studio Ghibli' },
];
const none: Filters = { genre: null, studio: null, actor: null };

const meta = {
  title: 'Movies/SearchFilters',
  component: SearchFilters,
  args: { value: none, studios, onChange: fn() },
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <div
        style={{ maxWidth: 928, minHeight: 380, margin: '0 auto', padding: 24 }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SearchFilters>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Nenhum: Story = {};

export const Aplicados: Story = {
  args: {
    value: { genre: 'Drama', studio: studios[0], actor: 'Helena Duarte' },
  },
};

export const MenuDeEstudioAberto: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Estúdio' }));
    await expect(c.getByRole('button', { name: 'A24' })).toBeVisible();
  },
};

export const MenuDeAtorAberto: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Ator' }));
    await expect(c.getByLabelText('Nome do ator ou atriz')).toBeVisible();
  },
};

export const Interativo: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<Filters>(none);
    return <SearchFilters {...args} value={value} onChange={setValue} />;
  },
};
