import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucidePlus,
  lucideSave,
  lucideSearch,
  lucideTrash2,
} from '@ng-icons/lucide';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { AndesButton } from '../button';
import {
  AndesDropdownMenu,
  AndesDropdownMenuContent,
  AndesDropdownMenuItem,
  AndesDropdownMenuSeparator,
  AndesDropdownMenuShortcut,
  AndesDropdownMenuTrigger,
} from '../dropdown-menu';
import { AndesKbd } from './kbd';

const meta: Meta<AndesKbd> = {
  title: 'General/Kbd/Buttons and menus',
  component: AndesKbd,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        AndesKbd,
        AndesButton,
        AndesDropdownMenu,
        AndesDropdownMenuContent,
        AndesDropdownMenuItem,
        AndesDropdownMenuSeparator,
        AndesDropdownMenuShortcut,
        AndesDropdownMenuTrigger,
        NgIcon,
      ],
      providers: [
        provideIcons({ lucidePlus, lucideSave, lucideSearch, lucideTrash2 }),
      ],
    }),
  ],
};

export default meta;

type Story = StoryObj<AndesKbd>;

/** A hint inside the button that runs the command. */
export const InButtons: Story = {
  name: 'Inside buttons',
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 0.75rem;">
        <andes-button variant="outline">
          <ng-icon slot="icon-start" name="lucideSearch" aria-hidden="true" />
          Search
          <andes-kbd size="sm" shortcut="Mod+K" separator="none" />
        </andes-button>
        <andes-button variant="ghost">
          Cancel
          <andes-kbd size="sm" key="Esc" />
        </andes-button>
        <andes-button>
          <ng-icon slot="icon-start" name="lucideSave" aria-hidden="true" />
          Save
          <andes-kbd
            size="sm"
            shortcut="Mod+S"
            separator="none"
            style="--andes-kbd-bg: transparent; --andes-kbd-border: currentColor; --andes-kbd-color: currentColor;"
          />
        </andes-button>
      </div>
    `,
  }),
};

/** A hint at the end of each menu row; the menu keeps it out of the item's name. */
export const InMenus: Story = {
  name: 'Inside menus',
  render: () => ({
    template: `
      <andes-dropdown-menu>
        <andes-button andesDropdownMenuTrigger variant="outline">File</andes-button>
        <andes-dropdown-menu-content>
          <andes-dropdown-menu-item>
            <ng-icon name="lucidePlus" aria-hidden="true" />
            New invoice
            <andes-dropdown-menu-shortcut><andes-kbd size="sm" shortcut="Mod+N" separator="none" /></andes-dropdown-menu-shortcut>
          </andes-dropdown-menu-item>
          <andes-dropdown-menu-item>
            <ng-icon name="lucideSave" aria-hidden="true" />
            Save
            <andes-dropdown-menu-shortcut><andes-kbd size="sm" shortcut="Mod+S" separator="none" /></andes-dropdown-menu-shortcut>
          </andes-dropdown-menu-item>
          <andes-dropdown-menu-separator />
          <andes-dropdown-menu-item>
            <ng-icon name="lucideTrash2" aria-hidden="true" />
            Delete
            <andes-dropdown-menu-shortcut><andes-kbd size="sm" key="Delete" /></andes-dropdown-menu-shortcut>
          </andes-dropdown-menu-item>
        </andes-dropdown-menu-content>
      </andes-dropdown-menu>
    `,
  }),
};

/** Where shortcuts usually live: next to the command they trigger. */
export const CommandRows: Story = {
  render: () => ({
    template: `
      <div style="width: 18rem; border: 1px solid var(--andes-color-border); border-radius: var(--andes-radius-md); padding: 0.25rem; font-size: 0.875rem; line-height: 1.375rem;">
        @for (row of rows; track row.label) {
          <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.25rem 0.5rem;">
            <span>{{ row.label }}</span>
            <andes-kbd size="sm" [shortcut]="row.shortcut" platform="mac" separator="none" />
          </div>
        }
      </div>
    `,
    props: {
      rows: [
        { label: 'New invoice', shortcut: 'Mod+N' },
        { label: 'Search customers', shortcut: 'Mod+K' },
        { label: 'Export report', shortcut: 'Mod+Shift+E' },
        { label: 'Close panel', shortcut: 'Esc' },
      ],
    },
  }),
};
