import type { Meta, StoryObj } from '@storybook/angular-vite';

import { AndesDropdownMenuItem } from '../dropdown-menu';
import { AndesDropdownMenuSeparator } from '../dropdown-menu';
import { AREA_STYLE, OUTPUT_STYLE } from '../../testing/context-menu-story-kit';
import { AndesContextMenu } from './context-menu';
import { AndesContextMenuTrigger } from './context-menu-trigger';

const meta: Meta<AndesContextMenu> = {
  title: 'Navigation/Context Menu/Shortcuts',
  component: AndesContextMenu,
};

export default meta;

type Story = StoryObj<AndesContextMenu>;

/**
 * An item's `shortcut` is drawn as key caps and runs the item while the menu is open.
 * With the menu closed the keys are left alone. A disabled item takes none.
 */
export const WhileOpen: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [
        AndesContextMenu,
        AndesContextMenuTrigger,
        AndesDropdownMenuItem,
        AndesDropdownMenuSeparator,
      ],
    },
    props: { last: 'Open the menu, then press a shortcut' },
    template: `
      <andes-context-menu (itemClick)="last = 'Ran ' + $event.key">
        <div
          andesContextMenuTrigger
          tabindex="0"
          role="region"
          aria-label="Layer. Right-click for actions."
          style="${AREA_STYLE}"
        >
          Right-click, then press a shortcut
        </div>
        <andes-dropdown-menu-item key="duplicate" shortcut="Mod+D">Duplicate</andes-dropdown-menu-item>
        <andes-dropdown-menu-item key="group" shortcut="Mod+Shift+G">Group</andes-dropdown-menu-item>
        <andes-dropdown-menu-item key="rename" shortcut="F2">Rename</andes-dropdown-menu-item>
        <andes-dropdown-menu-item key="lock" shortcut="Mod+L" [disabled]="true">Lock</andes-dropdown-menu-item>
        <andes-dropdown-menu-separator />
        <andes-dropdown-menu-item key="delete" variant="destructive" shortcut="Delete">Delete</andes-dropdown-menu-item>
      </andes-context-menu>
      <p style="${OUTPUT_STYLE}" aria-live="polite">{{ last }}</p>
    `,
  }),
};
