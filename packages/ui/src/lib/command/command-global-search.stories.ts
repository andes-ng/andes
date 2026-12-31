import { Component, computed, signal, viewChild } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { CAPTION, StoryCommandIcons } from '../../testing/command-story-kit';
import { AndesCommand } from './command';
import type {
  AndesCommandEntry,
  AndesCommandSelectEvent,
} from './command-types';

const EVERYTHING: AndesCommandEntry[] = [
  {
    heading: 'Pages',
    items: [
      { value: 'dashboard', label: 'Dashboard', icon: 'lucideHouse' },
      { value: 'orders', label: 'Sales orders', icon: 'lucideShoppingCart' },
      { value: 'customers', label: 'Customers', icon: 'lucideUsers' },
      { value: 'invoices', label: 'Invoices', icon: 'lucideReceipt' },
    ],
  },
  {
    heading: 'Actions',
    items: [
      { value: 'new-order', label: 'Create sales order', icon: 'lucidePlus' },
      {
        value: 'docs',
        label: 'Open documentation',
        icon: 'lucideBookOpen',
      },
    ],
  },
];

/** One box to find anything, with what was used last on top. */
@Component({
  selector: 'andes-story-global-search',
  imports: [AndesCommand, StoryCommandIcons],
  template: `
    <andes-story-command-icons />
    <div style="width: min(30rem, calc(100vw - 2rem));">
      <andes-command
        [items]="items()"
        recentKey="andes-story-recent"
        [maxRecent]="3"
        [autoFocus]="false"
        label="Search everything"
        placeholder="Search everything…"
        showHints
        (itemSelected)="onSelected($event)"
      />
      <p style="${CAPTION}">
        Pick a few items: the last three are listed first while the box is
        empty, and are still there after a reload. Selected:
        {{ last() || 'nothing' }}
      </p>
    </div>
  `,
})
class StoryGlobalSearch {
  private readonly icons = viewChild(StoryCommandIcons);
  protected readonly items = computed(
    () => this.icons()?.decorate(EVERYTHING) ?? [],
  );
  protected readonly last = signal('');

  protected onSelected(event: AndesCommandSelectEvent): void {
    this.last.set(event.item.label ?? event.item.value);
  }
}

const meta: Meta<AndesCommand> = {
  title: 'Navigation/Command/Global search',
  component: AndesCommand,
};

export default meta;

type Story = StoryObj<AndesCommand>;

export const WithRecentItems: Story = {
  render: () => ({
    moduleMetadata: { imports: [StoryGlobalSearch] },
    template: `<andes-story-global-search />`,
  }),
};
