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
import { expect, waitFor, within } from 'storybook/test';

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
  /** What the list tracks by, so renaming keeps the row, and the focus on it. */
  readonly id: number;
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
      { id: 1, name: 'Contracts', icon: 'lucideFolder' },
      { id: 2, name: 'Budget 2027.txt', icon: 'lucideFileText' },
      { id: 3, name: 'Office plan.png', icon: 'lucideImage' },
    ]);
    let nextId = 4;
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
        run: (key: string, context: unknown, list: HTMLElement) => {
          const file = context as Entry;
          const index = files().findIndex((each) => each.id === file.id);
          files.update((all) =>
            all.flatMap((each) => {
              if (each.id !== file.id) return [each];
              if (key === 'delete') return [];
              if (key === 'rename') {
                return [{ ...each, name: `Renamed ${each.name}` }];
              }
              return [
                each,
                { ...each, id: nextId++, name: `Copy of ${each.name}` },
              ];
            }),
          );
          last.set(`${key}: ${file.name}`);
          if (key === 'delete') {
            // The row is gone: focus moves to the one that took its place.
            const next = files()[index] ?? files()[index - 1];
            requestAnimationFrame(() =>
              (
                list.querySelector<HTMLElement>(`[data-id="${next?.id}"]`) ??
                list
              ).focus(),
            );
          }
        },
      },
      template: `
        <andes-context-menu #menu="andesContextMenu" (itemClick)="run($event.key, $event.context, list)">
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
        <ul #list tabindex="-1" aria-label="Files"style="list-style: none; margin: 0; padding: 0.25rem; width: 18rem; border: 1px solid var(--andes-color-border); border-radius: var(--andes-radius-md); ${TEXT_STYLE}">
          @for (file of files(); track file.id) {
            <li
              tabindex="0"
              [attr.data-id]="file.id"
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

/** Run by the story tests only: renaming and deleting never drop focus on the page. */
export const FileListKeepsFocus: Story = {
  ...FileList,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    const page = within(document.body);
    const choose = async (name: RegExp) => {
      await userEvent.keyboard('{Shift>}{F10}{/Shift}');
      await userEvent.click(await page.findByRole('menuitem', { name }));
    };
    const focusIsOn = (text: string) =>
      waitFor(async () => {
        await expect(document.activeElement?.textContent?.trim()).toBe(text);
      });

    canvas.getByText('Budget 2027.txt').focus();
    await choose(/Rename/);
    await focusIsOn('Renamed Budget 2027.txt');

    await choose(/Delete/);
    await userEvent.click(
      await page.findByRole('menuitem', { name: /Press again/ }),
    );
    await focusIsOn('Office plan.png');
  },
};
