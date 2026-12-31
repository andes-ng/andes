import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor, within } from 'storybook/test';

import type { AndesDropdownMenuItemDef } from '../dropdown-menu';
import { OUTPUT_STYLE, TEXT_STYLE } from '../../testing/context-menu-story-kit';
import { AndesContextMenu } from './context-menu';
import { AndesContextMenuTrigger } from './context-menu-trigger';

const meta: Meta<AndesContextMenu> = {
  title: 'Navigation/Context Menu/Board cards',
  component: AndesContextMenu,
};

export default meta;

type Story = StoryObj<AndesContextMenu>;

const COLUMNS = ['To do', 'Doing', 'Done'];

interface Task {
  readonly title: string;
  readonly column: string;
}

/**
 * Board cards. The actions depend on the card, so `items` is a function of it: it offers
 * the other columns, after a short wait that stands for a permissions request.
 */
export const BoardCards: Story = {
  render: () => {
    const tasks = signal<readonly Task[]>([
      { title: 'Draft the release notes', column: 'To do' },
      { title: 'Review the invoice flow', column: 'To do' },
      { title: 'Fix the date filter', column: 'Doing' },
      { title: 'Ship the new table', column: 'Done' },
    ]);
    const last = signal('Right-click a card');
    return {
      moduleMetadata: {
        imports: [AndesContextMenu, AndesContextMenuTrigger],
      },
      props: {
        columns: COLUMNS,
        tasks,
        last,
        actions: (context: unknown) => {
          const task = context as Task;
          const items: AndesDropdownMenuItemDef[] = [
            ...COLUMNS.filter((column) => column !== task.column).map(
              (column) => ({ key: column, label: `Move to ${column}` }),
            ),
            { type: 'divider' },
            {
              key: 'archive',
              label: 'Archive',
              danger: true,
              confirmLabel: 'Press again to archive',
              shortcut: 'Delete',
            },
          ];
          return new Promise<AndesDropdownMenuItemDef[]>((resolve) =>
            setTimeout(() => resolve(items), 600),
          );
        },
        run: (key: string, context: unknown, board: HTMLElement) => {
          const task = context as Task;
          const column = () =>
            tasks().filter((each) => each.column === task.column);
          const index = column().findIndex((each) => each.title === task.title);
          tasks.update((all) =>
            all.flatMap((each) => {
              if (each.title !== task.title) return [each];
              return key === 'archive' ? [] : [{ ...each, column: key }];
            }),
          );
          last.set(`${task.title}: ${key}`);
          // The card is drawn anew (or gone), so focus follows it, or moves to the one that
          // took its place, or else to its column.
          const next =
            key === 'archive'
              ? (column()[index] ?? column()[index - 1])?.title
              : task.title;
          requestAnimationFrame(() =>
            (
              board.querySelector<HTMLElement>(`[aria-label="${next}"]`) ??
              board.querySelector<HTMLElement>(`[aria-label="${task.column}"]`)
            )?.focus(),
          );
        },
      },
      template: `
        <andes-context-menu #menu="andesContextMenu" [items]="actions" (itemClick)="run($event.key, $event.context, board)" />
        <div #board style="display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: flex-start; ${TEXT_STYLE}">
          @for (column of columns; track column) {
            <section tabindex="-1" [attr.aria-label]="column" style="width: 13rem; padding: 0.5rem; border-radius: var(--andes-radius-lg); background-color: var(--andes-color-muted);">
              <h3 style="margin: 0 0 0.5rem; font-size: 0.875rem; line-height: 1.375rem;">{{ column }}</h3>
              @for (task of tasks(); track task.title) {
                @if (task.column === column) {
                  <div
                    tabindex="0"
                    role="group"
                    [attr.aria-label]="task.title"
                    [andesContextMenuTrigger]="menu"
                    [andesContextMenuContext]="task"
                    style="margin-bottom: 0.5rem; padding: 0.5rem 0.75rem; border: 1px solid var(--andes-color-border); border-radius: var(--andes-radius-md); background-color: var(--andes-color-background); user-select: none;"
                  >
                    {{ task.title }}
                  </div>
                }
              }
            </section>
          }
        </div>
        <p style="${OUTPUT_STYLE}" aria-live="polite">{{ last() }}</p>
      `,
    };
  },
};

/** Run by the story tests only: moving and archiving never drop focus on the page. */
export const BoardCardsKeepFocus: Story = {
  ...BoardCards,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    const page = within(document.body);
    const choose = async (name: RegExp) => {
      await userEvent.keyboard('{Shift>}{F10}{/Shift}');
      await userEvent.click(
        await page.findByRole('menuitem', { name }, { timeout: 3000 }),
      );
    };
    const focusIsOn = (title: string, column: string) =>
      waitFor(async () => {
        await expect(document.activeElement).toBe(
          within(canvas.getByRole('region', { name: column })).getByRole(
            'group',
            { name: title },
          ),
        );
      });

    canvas.getByRole('group', { name: 'Draft the release notes' }).focus();
    await choose(/Move to Doing/);
    await focusIsOn('Draft the release notes', 'Doing');

    await choose(/Archive/);
    await userEvent.click(
      await page.findByRole('menuitem', { name: /Press again/ }),
    );
    await focusIsOn('Fix the date filter', 'Doing');
  },
};
