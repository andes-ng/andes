import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';

import { AndesButton } from '../button';
import { AndesList } from './list';
import { AndesListItem } from './list-item';
import { AndesListItemMeta } from './list-item-meta';
import { muted, PEOPLE, stack } from './testing/story-fixtures';

const meta: Meta<AndesList> = {
  title: 'Data Display/List/Interaction',
  component: AndesList,
  decorators: [
    moduleMetadata({
      imports: [AndesListItem, AndesListItemMeta, AndesButton],
    }),
  ],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesList>;

/** Whole rows act as buttons: hover feedback, one tab stop, arrows to move, Enter or Space to open. */
export const Clickable: Story = {
  render: () => ({
    props: { people: PEOPLE.slice(0, 5), last: signal('nothing yet') },
    template: `<div style="max-width: 36rem;">
      <andes-list bordered clickable label="Team" (itemActivated)="last.set($event.value + '')">
        @for (person of people; track person.id) {
          <andes-list-item [value]="person.name"><andes-list-item-meta [title]="person.name" [description]="person.role" /></andes-list-item>
        }
      </andes-list>
      <p style="${muted}">Opened: {{ last() }}</p>
    </div>`,
  }),
};

/**
 * `selectable="single"` keeps one value (a disabled row cannot be picked), `"multiple"` toggles
 * any number, and Ctrl+A (Cmd+A) takes all the rows or none. Both bind `[(selected)]`, an array
 * of the rows' `value`s, and a selected row shows a tick as well as its tint.
 */
export const Selectable: Story = {
  render: () => ({
    props: {
      people: PEOPLE.slice(0, 6),
      assignee: signal<unknown[]>([2]),
      recipients: signal<unknown[]>([1, 3]),
    },
    template: `<div style="${stack}">
      <div>
        <andes-list bordered selectable="single" label="Assignee" [(selected)]="assignee">
          @for (person of people.slice(0, 5); track person.id) {
            <andes-list-item [value]="person.id" [disabled]="person.id === 4"><andes-list-item-meta [title]="person.name" [description]="person.role" /></andes-list-item>
          }
        </andes-list>
        <p style="${muted}">Selected id: {{ assignee() }}</p>
      </div>
      <div>
        <andes-list bordered selectable="multiple" label="Recipients" [(selected)]="recipients">
          @for (person of people; track person.id) {
            <andes-list-item [value]="person.id"><andes-list-item-meta [title]="person.name" [description]="person.email" /></andes-list-item>
          }
        </andes-list>
        <p style="${muted}">{{ recipients().length }} selected</p>
      </div>
    </div>`,
  }),
};

/** `selectAll()` and `clearSelection()` are public methods, for buttons of your own. */
export const SelectionButtons: Story = {
  render: () => ({
    props: { people: PEOPLE.slice(0, 5), chosen: signal<unknown[]>([]) },
    template: `<div style="${stack}">
      <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
        <andes-button size="sm" variant="outline" (click)="list.selectAll()">Select all</andes-button>
        <andes-button size="sm" variant="outline" [disabled]="chosen().length === 0" (click)="list.clearSelection()">Clear</andes-button>
      </div>
      <andes-list #list bordered selectable="multiple" label="Reviewers" [(selected)]="chosen">
        @for (person of people; track person.id) {
          <andes-list-item [value]="person.id"><andes-list-item-meta [title]="person.name" [description]="person.role" /></andes-list-item>
        }
      </andes-list>
      <span style="${muted}">{{ chosen().length }} of {{ people.length }} selected</span>
    </div>`,
  }),
};
