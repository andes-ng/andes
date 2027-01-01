import { Component, computed, viewChild } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { StoryCommandIcons } from '../../testing/command-story-kit';
import { AndesCommand } from './command';
import type { AndesCommandEntry } from './command-types';

const RESULTS: AndesCommandEntry[] = [
  {
    heading: 'Customers',
    items: [
      {
        value: 'acme',
        label: 'Acme Corporation',
        description: 'Customer since 2019',
        icon: 'lucideUser',
      },
      {
        value: 'andes',
        label: 'Andes Logistics',
        description: 'Customer since 2022',
        icon: 'lucideUser',
      },
    ],
  },
  { separator: true },
  {
    heading: 'Products',
    items: [
      {
        value: 'pallet',
        label: 'Pallet, standard',
        description: '120 in stock',
        icon: 'lucidePackage',
      },
      {
        value: 'crate',
        label: 'Crate, reinforced',
        description: '18 in stock',
        icon: 'lucidePackage',
      },
    ],
  },
  { separator: true },
  {
    heading: 'Documents',
    items: [
      {
        value: 'so-1042',
        label: 'Sales order 1042',
        description: 'Acme Corporation',
        icon: 'lucideFileText',
      },
      {
        value: 'inv-877',
        label: 'Invoice 877',
        description: 'Andes Logistics',
        icon: 'lucideReceipt',
      },
    ],
  },
];

/** One group for each kind of thing found, with a line of context on each row. */
@Component({
  selector: 'andes-story-results-by-type',
  imports: [AndesCommand, StoryCommandIcons],
  template: `
    <andes-story-command-icons />
    <div style="width: min(30rem, calc(100vw - 2rem));">
      <andes-command
        [items]="items()"
        [autoFocus]="false"
        label="Records"
        placeholder="Search records…"
        showHints
      />
    </div>
  `,
})
class StoryResultsByType {
  private readonly icons = viewChild(StoryCommandIcons);
  protected readonly items = computed(
    () => this.icons()?.decorate(RESULTS) ?? [],
  );
}

const meta: Meta<AndesCommand> = {
  title: 'Navigation/Command/Results by type',
  component: AndesCommand,
};

export default meta;

type Story = StoryObj<AndesCommand>;

export const GroupedByType: Story = {
  render: () => ({
    moduleMetadata: { imports: [StoryResultsByType] },
    template: `<andes-story-results-by-type />`,
  }),
};
