import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { AvatarPicker } from './AvatarPicker';
import './profile.css';

const meta = {
  title: 'Profile/AvatarPicker',
  component: AvatarPicker,
  args: { name: 'Aninha', value: null, onChange: fn() },
} satisfies Meta<typeof AvatarPicker>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Initial: Story = {};

export const WithPhoto: Story = {
  args: {
    value:
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><rect width="1" height="1" fill="%232563eb"/></svg>',
  },
};

export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  play: async ({ canvasElement }) => {
    canvasElement
      .querySelector('.avatar-overlay')
      ?.setAttribute('style', 'opacity:1');
  },
};
