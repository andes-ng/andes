import { Component, DestroyRef, inject, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { CAPTION } from '../../testing/command-story-kit';
import { AndesButton } from '../button';
import { AndesCommand } from './command';
import type { AndesCommandEntry } from './command-types';

const CUSTOMERS = [
  'Acme Corporation',
  'Andes Logistics',
  'Bright Foods',
  'Cordillera Mining',
  'Delta Textiles',
  'Pacifico Energy',
  'Quipu Software',
];

/** The server filters: the list is replaced a moment after typing pauses. */
@Component({
  selector: 'andes-story-server-command',
  imports: [AndesButton, AndesCommand],
  template: `
    <div style="width: min(30rem, calc(100vw - 2rem));">
      <andes-command
        [items]="items()"
        [shouldFilter]="false"
        [loading]="loading()"
        [errorText]="error()"
        [autoFocus]="false"
        placeholder="Search customers on the server…"
        label="Customers"
        (searchSettled)="query($event)"
        (itemSelected)="last.set($event.item.value)"
      />
      <div
        style="display: flex; gap: 0.5rem; align-items: center; margin-block-start: 0.75rem;"
      >
        <andes-button size="sm" variant="outline" (click)="fail()">
          Fail the next request
        </andes-button>
        @if (error()) {
          <andes-button size="sm" (click)="query(search)">Retry</andes-button>
        }
      </div>
      <p style="${CAPTION}">Selected: {{ last() || 'nothing yet' }}</p>
    </div>
  `,
})
class StoryServerCommand {
  protected readonly items = signal<AndesCommandEntry[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly last = signal('');
  protected search = '';
  private failing = false;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    this.query('');
  }

  protected fail(): void {
    this.failing = true;
    this.query(this.search);
  }

  protected query(search: string): void {
    this.search = search;
    clearTimeout(this.timer);
    this.loading.set(true);
    this.timer = setTimeout(() => {
      const needle = search.toLowerCase();
      this.error.set(
        this.failing ? 'The server did not answer. Try again.' : null,
      );
      this.failing = false;
      this.items.set(
        CUSTOMERS.filter((name) => name.toLowerCase().includes(needle)).map(
          (name) => ({ value: name }),
        ),
      );
      this.loading.set(false);
    }, 600);
  }
}

const meta: Meta<AndesCommand> = {
  title: 'Navigation/Command/Server search',
  component: AndesCommand,
};

export default meta;

type Story = StoryObj<AndesCommand>;

/**
 * `shouldFilter` is off, `searchSettled` reports the text once typing pauses, `loading` covers
 * the wait and `errorText` replaces the list when a request fails.
 */
export const LoadingAndError: Story = {
  render: () => ({
    moduleMetadata: { imports: [StoryServerCommand] },
    template: `<andes-story-server-command />`,
  }),
};
