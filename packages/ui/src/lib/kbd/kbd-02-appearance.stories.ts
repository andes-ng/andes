import type { Meta, StoryObj } from '@storybook/angular-vite';

import { AndesKbd } from './kbd';

const meta: Meta<AndesKbd> = {
  title: 'General/Kbd/Appearance',
  component: AndesKbd,
  tags: ['autodocs'],
};

export default meta;

type Story = StoryObj<AndesKbd>;

/** The three sizes, then the default and outline variants. */
export const SizesAndVariants: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <div style="display: flex; gap: 1.5rem; align-items: center;">
          <andes-kbd size="sm" shortcut="Mod+K" platform="mac" />
          <andes-kbd size="md" shortcut="Mod+K" platform="mac" />
          <andes-kbd size="lg" shortcut="Mod+K" platform="mac" />
        </div>
        <div style="display: flex; gap: 1.5rem; align-items: center;">
          <andes-kbd variant="default" shortcut="Mod+S" platform="windows" />
          <andes-kbd variant="outline" shortcut="Mod+S" platform="windows" />
        </div>
      </div>
    `,
  }),
};

/** Re-skinned for an inverted surface through the colour custom properties. */
export const OnInvertedSurface: Story = {
  render: () => ({
    template: `
      <div style="display: inline-flex; gap: 0.5rem; align-items: center; padding: 0.375rem 0.75rem; border-radius: var(--andes-radius-md); background: var(--andes-color-foreground); color: var(--andes-color-background); font-size: 0.75rem; line-height: 1.25rem;">
        Save changes
        <andes-kbd
          shortcut="Mod+S"
          platform="mac"
          separator="none"
          style="--andes-kbd-bg: color-mix(in srgb, var(--andes-color-background) 15%, transparent); --andes-kbd-border: transparent; --andes-kbd-color: var(--andes-color-background);"
        />
      </div>
    `,
  }),
};
