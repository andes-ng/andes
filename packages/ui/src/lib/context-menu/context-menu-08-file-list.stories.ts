import { signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCopy,
  lucideFileText,
  lucideFolder,
  lucideImage,
  lucidePencil,
  lucideTrash2,
} from '@ng-icons/lucide';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { AndesDropdownMenuItem } from '../dropdown-menu';
import { AndesDropdownMenuSeparator } from '../dropdown-menu';
import { OUTPUT_STYLE, TEXT_STYLE } from '../../testing/context-menu-story-kit';
import { AndesContextMenu } from './context-menu';
import { AndesContextMenuTrigger } from './context-menu-trigger';

const meta: Meta<AndesContextMenu> = {
  title: 'Navigation/Context Menu/File list',
  component: AndesContextMenu,
};

export default meta;

type Story = StoryObj<AndesContextMenu>;

interface Entry {
  readonly name: string;
  readonly icon: string;
}

/**
 * A file list where each entry opens the same menu. The actions change the list: rename,
 * duplicate, and a delete that asks twice.
 */
export const FileList: Story = {
  render: () => {
    const files = signal<readonly Entry[]>([
      { name: 'Contracts', icon: 'lucideFolder' },
      { name: 'Budget 2027.txt', icon: 'lucideFileText' },
      { name: 'Office plan.png', icon: 'lucideImage' },
    ]);
    const last = signal('Right-click a file, or focus it and press Shift+F10');
    return {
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
            lucideCopy,
            lucideFileText,
            lucideFolder,
            lucideImage,
            lucidePencil,
            lucideTrash2,
          }),
        ],
      },
      props: {
        files,
        last,
        run: (key: string, context: unknown) => {
          const file = context as Entry;
          files.update((all) =>
            all.flatMap((each) => {
              if (each.name !== file.name) return [each];
              if (key === 'delete') return [];
              if (key === 'rename') {
                return [{ ...each, name: `Renamed ${each.name}` }];
              }
              return [each, { ...each, name: `Copy of ${each.name}` }];
            }),
          );
          last.set(`${key}: ${file.name}`);
        },
      },
      template: `
        <andes-context-menu #menu="andesContextMenu" (itemClick)="run($event.key, $event.context)">
          <andes-dropdown-menu-item key="rename" shortcut="F2">
            <ng-icon slot="icon-start" name="lucidePencil" /> Rename
          </andes-dropdown-menu-item>
          <andes-dropdown-menu-item key="duplicate" shortcut="Mod+D">
            <ng-icon slot="icon-start" name="lucideCopy" /> Duplicate
          </andes-dropdown-menu-item>
          <andes-dropdown-menu-separator />
          <andes-dropdown-menu-item key="delete" variant="destructive" confirmLabel="Press again to delete">
            <ng-icon slot="icon-start" name="lucideTrash2" /> Delete
          </andes-dropdown-menu-item>
        </andes-context-menu>
        <ul aria-label="Files" style="list-style: none; margin: 0; padding: 0.25rem; width: 18rem; border: 1px solid var(--andes-color-border); border-radius: var(--andes-radius-md); ${TEXT_STYLE}">
          @for (file of files(); track file.name) {
            <li
              tabindex="0"
              [andesContextMenuTrigger]="menu"
              [andesContextMenuContext]="file"
              style="display: flex; align-items: center; gap: 0.5rem; padding: 0.375rem 0.5rem; border-radius: var(--andes-radius-sm); user-select: none;"
            >
              <ng-icon [name]="file.icon" aria-hidden="true" />
              {{ file.name }}
            </li>
          }
        </ul>
        <p style="${OUTPUT_STYLE}" aria-live="polite">{{ last() }}</p>
      `,
    };
  },
};
