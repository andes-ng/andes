import { signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideKeyboard } from '@ng-icons/lucide';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { AndesButton } from '../button';
import { ANDES_DIALOG_IMPORTS } from '../dialog';
import { AndesKbd } from './kbd';
import { AndesShortcut } from './kbd-shortcut';

const meta: Meta<AndesKbd> = {
  title: 'General/Kbd/Help sheet',
  component: AndesKbd,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        AndesKbd,
        AndesShortcut,
        AndesButton,
        ...ANDES_DIALOG_IMPORTS,
        NgIcon,
      ],
      providers: [provideIcons({ lucideKeyboard })],
    }),
  ],
};

export default meta;

type Story = StoryObj<AndesKbd>;

/** Press `?` or the button: every shortcut of the screen, by group. */
export const ByGroup: Story = {
  name: 'Help sheet by group',
  render: () => ({
    props: {
      open: signal(false),
      groups: [
        {
          title: 'General',
          rows: [
            { label: 'Search', shortcut: 'Mod+K' },
            { label: 'Show shortcuts', shortcut: '?' },
            { label: 'Close', shortcut: 'Esc' },
          ],
        },
        {
          title: 'Go to',
          rows: [
            { label: 'Inbox', shortcut: 'G then I' },
            { label: 'Reports', shortcut: 'G then R' },
          ],
        },
        {
          title: 'Editing',
          rows: [
            { label: 'Save', shortcut: 'Mod+S' },
            { label: 'Undo', shortcut: 'Mod+Z' },
            { label: 'Redo', shortcut: 'Mod+Shift+Z' },
          ],
        },
      ],
    },
    template: `
      <andes-button variant="outline" andesShortcut="?" (andesShortcutPressed)="open.set(true)" (click)="open.set(true)">
        <ng-icon slot="icon-start" name="lucideKeyboard" aria-hidden="true" />
        Keyboard shortcuts <andes-kbd size="sm" key="?" />
      </andes-button>

      <andes-dialog [(open)]="open">
        <andes-dialog-content *andesDialogContent>
          <div andesDialogHeader>
            <h2 andesDialogTitle>Keyboard shortcuts</h2>
            <p andesDialogDescription>They work anywhere outside a text field.</p>
          </div>
          @for (group of groups; track group.title) {
            <section>
              <h3 style="margin: 0.75rem 0 0.25rem; font-size: 0.875rem; line-height: 1.375rem;">{{ group.title }}</h3>
              <dl style="display: grid; grid-template-columns: 1fr auto; gap: 0.5rem 1rem; margin: 0; font-size: 0.875rem; line-height: 1.375rem;">
                @for (row of group.rows; track row.label) {
                  <dt>{{ row.label }}</dt>
                  <dd style="margin: 0; justify-self: end;"><andes-kbd [shortcut]="row.shortcut" /></dd>
                }
              </dl>
            </section>
          }
        </andes-dialog-content>
      </andes-dialog>
    `,
  }),
};
