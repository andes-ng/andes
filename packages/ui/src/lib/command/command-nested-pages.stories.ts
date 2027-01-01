import { Component, computed, viewChild } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { CAPTION, StoryCommandIcons } from '../../testing/command-story-kit';
import { AndesCommand } from './command';
import type { AndesCommandEntry } from './command-types';

const WITH_PAGES: AndesCommandEntry[] = [
  {
    heading: 'Actions',
    items: [
      { value: 'new-order', label: 'Create sales order', icon: 'lucidePlus' },
      {
        value: 'projects',
        label: 'Search projects…',
        icon: 'lucideFolder',
        placeholder: 'Find a project',
        children: [
          { value: 'alpha', label: 'Project Alpha', description: 'Warehouse' },
          { value: 'beta', label: 'Project Beta', description: 'Finance' },
          {
            value: 'archive',
            label: 'Archived…',
            placeholder: 'Find an archived project',
            children: [
              { value: 'old-1', label: 'Legacy rollout' },
              { value: 'old-2', label: 'Migration 2019' },
            ],
          },
        ],
      },
      {
        value: 'team',
        label: 'Find a teammate…',
        icon: 'lucideUserSearch',
        children: [
          { value: 'ana', label: 'Ana Torres' },
          { value: 'luis', label: 'Luis Rojas' },
          { value: 'maria', label: 'Maria Soto' },
        ],
      },
    ],
  },
  { separator: true },
  {
    heading: 'Help',
    items: [{ value: 'docs', label: 'Documentation', icon: 'lucideBookOpen' }],
  },
];

@Component({
  selector: 'andes-story-nested-pages',
  imports: [AndesCommand, StoryCommandIcons],
  template: `
    <andes-story-command-icons />
    <div style="width: min(30rem, calc(100vw - 2rem));">
      <andes-command
        [items]="items()"
        [autoFocus]="false"
        label="Actions"
        showHints
      />
      <p style="${CAPTION}">
        Open "Search projects…", then "Archived…"; press Backspace or Escape to
        go back.
      </p>
    </div>
  `,
})
class StoryNestedPages {
  private readonly icons = viewChild(StoryCommandIcons);
  protected readonly items = computed(
    () => this.icons()?.decorate(WITH_PAGES) ?? [],
  );
}

const meta: Meta<AndesCommand> = {
  title: 'Navigation/Command/Nested pages',
  component: AndesCommand,
};

export default meta;

type Story = StoryObj<AndesCommand>;

/** An item with `children` opens a page. */
export const NestedPages: Story = {
  render: () => ({
    moduleMetadata: { imports: [StoryNestedPages] },
    template: `<andes-story-nested-pages />`,
  }),
};
