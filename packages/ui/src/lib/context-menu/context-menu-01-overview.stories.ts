import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideClipboardPaste,
  lucideCopy,
  lucidePencil,
  lucideScissors,
  lucideTrash2,
} from '@ng-icons/lucide';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { AndesDropdownMenuItem } from '../dropdown-menu';
import { AndesDropdownMenuSeparator } from '../dropdown-menu';
import { AREA_STYLE, OUTPUT_STYLE } from '../../testing/context-menu-story-kit';
import { AndesContextMenu } from './context-menu';
import { AndesContextMenuTrigger } from './context-menu-trigger';

const meta: Meta<AndesContextMenu> = {
  title: 'Navigation/Context Menu/Overview',
  component: AndesContextMenu,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A menu that opens where the user asks for it: at the pointer on a right-click, under a held finger on touch (about 500ms), or at the focused element from the keyboard (Shift+F10 or the context-menu key). The native menu is replaced only inside the area, and returns when the menu or the area is disabled. The panel flips and shifts to stay inside the viewport.',
      },
    },
  },
};

export default meta;

type Story = StoryObj<AndesContextMenu>;

/**
 * The basic menu and the icon variant side by side: shortcuts, a disabled row, a separator
 * and a destructive row on the left; leading icons on every row on the right. Right-click an
 * area, or focus it and press Shift+F10 (or the context-menu key).
 */
export const Basic: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [
        NgIcon,
        AndesContextMenu,
        AndesContextMenuTrigger,
        AndesDropdownMenuItem,
        AndesDropdownMenuSeparator,
      ],
      providers: [
        provideIcons({
          lucideClipboardPaste,
          lucideCopy,
          lucidePencil,
          lucideScissors,
          lucideTrash2,
        }),
      ],
    },
    props: { last: 'Nothing chosen yet' },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 1rem; align-items: flex-start;">
        <div>
          <andes-context-menu (itemClick)="last = 'Chose ' + $event.key">
            <div
              andesContextMenuTrigger
              tabindex="0"
              role="region"
              aria-label="Canvas. Right-click, or press Shift+F10, for actions."
              style="${AREA_STYLE}"
            >
              Right-click anywhere here
              <br />
              (or focus it and press Shift+F10)
            </div>
            <andes-dropdown-menu-item key="cut" shortcut="Mod+X">Cut</andes-dropdown-menu-item>
            <andes-dropdown-menu-item key="copy" shortcut="Mod+C">Copy</andes-dropdown-menu-item>
            <andes-dropdown-menu-item key="paste" shortcut="Mod+V" [disabled]="true">Paste</andes-dropdown-menu-item>
            <andes-dropdown-menu-separator />
            <andes-dropdown-menu-item key="delete" variant="destructive" shortcut="Backspace">Delete</andes-dropdown-menu-item>
          </andes-context-menu>
          <p style="${OUTPUT_STYLE}" aria-live="polite">{{ last }}</p>
        </div>
        <andes-context-menu>
          <div
            andesContextMenuTrigger
            tabindex="0"
            role="region"
            aria-label="Document. Right-click for actions."
            style="${AREA_STYLE}"
          >
            Right-click for actions with icons
          </div>
          <andes-dropdown-menu-item key="rename">
            <ng-icon slot="icon-start" name="lucidePencil" /> Rename
          </andes-dropdown-menu-item>
          <andes-dropdown-menu-item key="cut">
            <ng-icon slot="icon-start" name="lucideScissors" /> Cut
          </andes-dropdown-menu-item>
          <andes-dropdown-menu-item key="copy">
            <ng-icon slot="icon-start" name="lucideCopy" /> Copy
          </andes-dropdown-menu-item>
          <andes-dropdown-menu-item key="paste">
            <ng-icon slot="icon-start" name="lucideClipboardPaste" /> Paste
          </andes-dropdown-menu-item>
          <andes-dropdown-menu-separator />
          <andes-dropdown-menu-item key="delete" variant="destructive">
            <ng-icon slot="icon-start" name="lucideTrash2" /> Delete
          </andes-dropdown-menu-item>
        </andes-context-menu>
      </div>
    `,
  }),
};

/** The same menu described by data: groups, a submenu, shortcuts and a danger row. */
export const ItemsArray: Story = {
  render: () => ({
    moduleMetadata: { imports: [AndesContextMenu, AndesContextMenuTrigger] },
    props: {
      last: 'Nothing chosen yet',
      items: [
        {
          type: 'group',
          label: 'Edit',
          children: [
            { key: 'rename', label: 'Rename', shortcut: 'F2' },
            { key: 'duplicate', label: 'Duplicate', shortcut: 'Mod+D' },
            { key: 'move', label: 'Move to…', disabled: true },
          ],
        },
        { type: 'divider' },
        {
          key: 'more',
          label: 'More',
          children: [
            { key: 'properties', label: 'Properties' },
            { key: 'history', label: 'Version history' },
          ],
        },
        { key: 'delete', label: 'Delete', danger: true },
      ],
    },
    template: `
      <andes-context-menu [items]="items" (itemClick)="last = 'Chose ' + $event.keyPath.join(' / ')">
        <div
          andesContextMenuTrigger
          tabindex="0"
          role="region"
          aria-label="Item. Right-click for actions."
          style="${AREA_STYLE}"
        >
          Right-click: the menu comes from an items array
        </div>
      </andes-context-menu>
      <p style="${OUTPUT_STYLE}" aria-live="polite">{{ last }}</p>
    `,
  }),
};
