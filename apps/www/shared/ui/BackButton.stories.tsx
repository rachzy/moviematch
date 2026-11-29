import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { BackButton } from './BackButton';

const meta = {
  title: 'Shared/BackButton',
  component: BackButton,
} satisfies Meta<typeof BackButton>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
