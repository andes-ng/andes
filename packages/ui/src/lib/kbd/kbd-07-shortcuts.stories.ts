import { signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideInbox, lucideLock, lucideSave } from '@ng-icons/lucide';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { AndesButton } from '../button';
import { AndesInput } from '../input';
import { AndesKbd } from './kbd';
import { AndesKbdGroup } from './kbd-group';
import { andesMatchShortcut, type AndesShortcutMatch } from './kbd-match';
import { AndesShortcut } from './kbd-shortcut';

const meta: Meta<AndesKbd> = {
  title: 'General/Kbd/Shortcuts',
  component: AndesKbd,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        AndesKbd,
        AndesKbdGroup,
        AndesShortcut,
        AndesButton,
        AndesInput,
        NgIcon,
      ],
      providers: [provideIcons({ lucideInbox, lucideLock, lucideSave })],
    }),
  ],
};

export default meta;

type Story = StoryObj<AndesKbd>;

const TEXT = 'font-size: 0.875rem; line-height: 1.375rem; margin: 0;';

/**
 * Press the combinations: each runs its command. Typing in the field runs nothing, and the
 * locked button keeps its shortcut off.
 */
export const WorkingShortcuts: Story = {
  name: 'Working shortcuts',
  render: () => ({
    props: { last: signal('Nothing yet'), text: TEXT },
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem; max-width: 30rem;">
        <div style="display: flex; flex-wrap: wrap; gap: 0.75rem;">
          <andes-button variant="outline" andesShortcut="Mod+S" (andesShortcutPressed)="last.set('Saved')" (click)="last.set('Saved')">
            <ng-icon slot="icon-start" name="lucideSave" aria-hidden="true" />
            Save <andes-kbd size="sm" shortcut="Mod+S" separator="none" />
          </andes-button>
          <andes-button variant="outline" andesShortcut="G then I" (andesShortcutPressed)="last.set('Went to the inbox')" (click)="last.set('Went to the inbox')">
            <ng-icon slot="icon-start" name="lucideInbox" aria-hidden="true" />
            Inbox <andes-kbd size="sm" shortcut="G then I" />
          </andes-button>
          <andes-button variant="outline" disabled andesShortcut="Mod+L" (andesShortcutPressed)="last.set('Locked ran')">
            <ng-icon slot="icon-start" name="lucideLock" aria-hidden="true" />
            Locked <andes-kbd size="sm" shortcut="Mod+L" separator="none" />
          </andes-button>
        </div>
        <andes-input aria-label="Notes" placeholder="Type here: no shortcut runs" />
        <p [style]="text" role="status" data-testid="last">{{ last() }}</p>
      </div>
    `,
  }),
};

/** `listen` sinks each cap while its key is held on the keyboard. */
export const KeyPress: Story = {
  name: 'Key press',
  render: () => ({
    props: { text: TEXT },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem; align-items: flex-start;">
        <p [style]="text">Hold the keys shown.</p>
        <andes-kbd size="lg" shortcut="Mod+K" listen />
        <andes-kbd-group aria-label="Extend the selection" size="lg" [keys]="['Shift', 'ArrowDown']" listen />
      </div>
    `,
  }),
};

/**
 * `andesMatchShortcut` for a field that handles its own keys: type `g` then `i`. The caller
 * keeps the recent keys and decides when they are stale.
 */
export const Matcher: Story = {
  name: 'Matching by hand',
  render: () => {
    const state = signal<AndesShortcutMatch>('none');
    let typed: KeyboardEvent[] = [];
    return {
      props: {
        state,
        text: TEXT,
        read: (event: KeyboardEvent) => {
          typed = [...typed, event].slice(-2);
          state.set(andesMatchShortcut('G then I', typed));
        },
      },
      template: `
        <div style="display: flex; flex-direction: column; gap: 0.75rem; max-width: 20rem;">
          <andes-input aria-label="Command" placeholder="Type g, then i" (keydown)="read($event)" />
          <p [style]="text" role="status" data-testid="match">G then I: {{ state() }}</p>
        </div>
      `,
    };
  },
};
