import type { Meta, StoryObj } from '@storybook/angular-vite';

import { AndesKbd } from './kbd';

const meta: Meta<AndesKbd> = {
  title: 'General/Kbd/Overview',
  component: AndesKbd,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    variant: { control: 'inline-radio', options: ['default', 'outline'] },
    platform: {
      control: 'inline-radio',
      options: ['auto', 'mac', 'windows', 'linux'],
    },
    separator: { control: 'text' },
    key: { control: 'text' },
    shortcut: { control: 'text' },
  },
  args: {
    size: 'md',
    variant: 'default',
    platform: 'mac',
    separator: '+',
    key: undefined,
    shortcut: 'Mod+K',
  },
  render: (args) => ({
    props: args,
    template: `<andes-kbd [size]="size" [variant]="variant" [platform]="platform" [separator]="separator" [key]="key" [shortcut]="shortcut" />`,
  }),
};

export default meta;

type Story = StoryObj<AndesKbd>;

/** `shortcut` renders a whole combination; the glyphs follow `platform` (`auto` detects it). */
export const Shortcut: Story = {};

/** A single `key` (modifiers and arrows map to glyphs) or projected text, for keys that need no mapping. */
export const Keys: Story = {
  render: () => ({
    template: `
      <div style="display: flex; gap: 0.5rem; align-items: center;">
        <andes-kbd key="Mod" platform="mac" />
        <andes-kbd key="Shift" platform="mac" />
        <andes-kbd key="Alt" platform="mac" />
        <andes-kbd key="Ctrl" platform="mac" />
        <andes-kbd key="Enter" platform="mac" />
        <andes-kbd key="Esc" platform="mac" />
        <andes-kbd key="ArrowUp" />
        <andes-kbd key="ArrowDown" />
        <andes-kbd key="ArrowLeft" />
        <andes-kbd key="ArrowRight" />
        <andes-kbd>Esc</andes-kbd>
      </div>
    `,
  }),
};

export const InsideText: Story = {
  render: () => ({
    template: `
      <p style="max-width: 28rem; font-size: 0.875rem; line-height: 1.375rem; margin: 0;">
        Press <andes-kbd size="sm" shortcut="Mod+K" platform="windows" /> to search, or
        <andes-kbd size="sm">Esc</andes-kbd> to dismiss the dialog.
      </p>
    `,
  }),
};
