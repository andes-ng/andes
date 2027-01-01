import type { Meta, StoryObj } from '@storybook/angular-vite';

import { AndesDropdownMenuItem } from '../dropdown-menu';
import { AndesDropdownMenuSeparator } from '../dropdown-menu';
import { AREA_STYLE, OUTPUT_STYLE } from '../../testing/context-menu-story-kit';
import { AndesContextMenu } from './context-menu';
import { AndesContextMenuTrigger } from './context-menu-trigger';

const meta: Meta<AndesContextMenu> = {
  title: 'Navigation/Context Menu/Confirm',
  component: AndesContextMenu,
};

export default meta;

type Story = StoryObj<AndesContextMenu>;

/**
 * `confirmLabel` asks for a second press: the first one only swaps the text. Moving off the
 * row, or closing the menu, stands it down.
 */
export const DangerItem: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [
        AndesContextMenu,
        AndesContextMenuTrigger,
        AndesDropdownMenuItem,
        AndesDropdownMenuSeparator,
      ],
    },
    props: { last: 'Nothing deleted' },
    template: `
      <andes-context-menu (itemClick)="last = 'Ran ' + $event.key">
        <div
          andesContextMenuTrigger
          tabindex="0"
          role="region"
          aria-label="Project. Right-click for actions."
          style="${AREA_STYLE}"
        >
          Right-click the project
        </div>
        <andes-dropdown-menu-item key="archive">Archive</andes-dropdown-menu-item>
        <andes-dropdown-menu-separator />
        <andes-dropdown-menu-item
          key="delete"
          variant="destructive"
          confirmLabel="Press again to delete"
          shortcut="Delete"
        >
          Delete project
        </andes-dropdown-menu-item>
      </andes-context-menu>
      <p style="${OUTPUT_STYLE}" aria-live="polite">{{ last }}</p>
    `,
  }),
};
