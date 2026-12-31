import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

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
        run: (key: string, context: unknown) => {
          const task = context as Task;
          tasks.update((all) =>
            all.flatMap((each) => {
              if (each.title !== task.title) return [each];
              return key === 'archive' ? [] : [{ ...each, column: key }];
            }),
          );
          last.set(`${task.title}: ${key}`);
        },
      },
      template: `
        <andes-context-menu #menu="andesContextMenu" [items]="actions" (itemClick)="run($event.key, $event.context)" />
        <div style="display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: flex-start; ${TEXT_STYLE}">
          @for (column of columns; track column) {
            <section [attr.aria-label]="column" style="width: 13rem; padding: 0.5rem; border-radius: var(--andes-radius-lg); background-color: var(--andes-color-muted);">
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
