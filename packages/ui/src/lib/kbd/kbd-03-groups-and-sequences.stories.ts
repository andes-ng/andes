import type { Meta, StoryObj } from '@storybook/angular-vite';

import { AndesKbd } from './kbd';
import { AndesKbdGroup } from './kbd-group';

const meta: Meta<AndesKbd> = {
  title: 'General/Kbd/Groups and sequences',
  component: AndesKbd,
  tags: ['autodocs'],
};

export default meta;

type Story = StoryObj<AndesKbd>;

/** `andes-kbd-group` joins keys given as `keys` or projected `andes-kbd` children, with a chosen separator. */
export const Group: Story = {
  render: () => ({
    moduleMetadata: { imports: [AndesKbdGroup] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem;">
        <andes-kbd-group aria-label="Open the command palette" [keys]="['Mod', 'K']" platform="windows" />
        <andes-kbd-group aria-label="Open the command palette" [keys]="['Mod', 'Shift', 'P']" platform="mac" separator="none" />
        <andes-kbd-group aria-label="Go to inbox" [keys]="['G', 'I']" separator="then" />
        <andes-kbd-group>
          <andes-kbd>Ctrl</andes-kbd>
          <andes-kbd>Alt</andes-kbd>
          <andes-kbd>Del</andes-kbd>
        </andes-kbd-group>
        <andes-kbd-group separator="then">
          <andes-kbd>G</andes-kbd>
          <andes-kbd>D</andes-kbd>
        </andes-kbd-group>
      </div>
    `,
  }),
};

export const Sequence: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem;">
        <andes-kbd shortcut="G then I" />
        <andes-kbd shortcut="G I" separator="none" />
      </div>
    `,
  }),
};
