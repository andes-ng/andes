import type { Meta, StoryObj } from '@storybook/angular-vite';

/** A violation on purpose: the proof that the story tests fail when axe does. */
const meta: Meta = { title: 'Proof/Unnamed button' };

export default meta;

export const UnnamedButton: StoryObj = {
  render: () => ({ template: '<button type="button"></button>' }),
};
