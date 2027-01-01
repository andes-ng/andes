import { Component, computed, signal, viewChild } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { CAPTION, StoryCommandIcons } from '../../testing/command-story-kit';
import { AndesButton } from '../button';
import { AndesKbd } from '../kbd';
import { AndesCommandDialog } from './command-dialog';
import type {
  AndesCommandEntry,
  AndesCommandSelectEvent,
} from './command-types';

const ENTRIES: AndesCommandEntry[] = [
  {
    heading: 'Go to',
    items: [
      {
        value: 'dashboard',
        label: 'Dashboard',
        icon: 'lucideHouse',
        shortcut: 'G D',
      },
      {
        value: 'orders',
        label: 'Sales orders',
        icon: 'lucideShoppingCart',
        shortcut: 'G O',
      },
    ],
  },
  {
    heading: 'Actions',
    items: [
      {
        value: 'new-order',
        label: 'Create sales order',
        icon: 'lucidePlus',
        shortcut: 'Mod+J',
      },
      {
        value: 'projects',
        label: 'Search projects…',
        icon: 'lucideFolder',
        shortcut: 'G P',
        children: [
          { value: 'alpha', label: 'Project Alpha' },
          { value: 'beta', label: 'Project Beta' },
        ],
      },
    ],
  },
];

/** The palette in a dialog: a global shortcut, a trigger that shows it and item shortcuts. */
@Component({
  selector: 'andes-story-command-dialog',
  imports: [AndesButton, AndesCommandDialog, AndesKbd, StoryCommandIcons],
  template: `
    <andes-story-command-icons />
    <div
      style="display: flex; flex-direction: column; gap: 0.75rem; align-items: flex-start; width: min(30rem, calc(100vw - 2rem));"
    >
      <andes-button variant="outline" (click)="open.set(true)">
        Open command menu <andes-kbd size="sm" shortcut="Mod+K" />
      </andes-button>
      <p style="${CAPTION}">
        With the menu closed, press <andes-kbd size="sm" shortcut="G then D" />,
        <andes-kbd size="sm" shortcut="G then P" /> or
        <andes-kbd size="sm" shortcut="Mod+J" />. Sequences are ignored while
        you type and while the menu is open; combinations work in both.
      </p>
      <p style="${CAPTION}">Last command: {{ last() || 'none' }}</p>
    </div>
    <andes-command-dialog
      [(open)]="open"
      [items]="items()"
      recentKey="andes-story-dialog-recent"
      label="Command menu"
      showHints
      (itemSelected)="onSelected($event)"
    />
  `,
})
class StoryCommandDialog {
  private readonly icons = viewChild(StoryCommandIcons);
  protected readonly items = computed(
    () => this.icons()?.decorate(ENTRIES) ?? [],
  );
  protected readonly open = signal(false);
  protected readonly last = signal('');

  protected onSelected(event: AndesCommandSelectEvent): void {
    const trail = event.pages.map((page) => page.label ?? page.value);
    this.last.set([...trail, event.item.label ?? event.item.value].join(' / '));
  }
}

const meta: Meta<AndesCommandDialog> = {
  title: 'Navigation/Command/Dialog',
  component: AndesCommandDialog,
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesCommandDialog>;

/** `Mod+K` anywhere opens it, focus is trapped, Escape closes it. */
export const WithShortcuts: Story = {
  render: () => ({
    moduleMetadata: { imports: [StoryCommandDialog] },
    template: `<andes-story-command-dialog />`,
  }),
};
