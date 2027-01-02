import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';

import { AndesButton } from '../button';
import { AndesEmptyProvider } from '../empty';
import { AndesPagination } from '../pagination';
import { AndesList } from './list';
import { AndesListItem } from './list-item';
import { AndesListItemMeta } from './list-item-meta';
import {
  manyPeople,
  muted,
  PEOPLE,
  stack,
  type Person,
} from './testing/story-fixtures';

const MANY = manyPeople(5000);

const meta: Meta<AndesList> = {
  title: 'Data Display/List/Data',
  component: AndesList,
  decorators: [
    moduleMetadata({
      imports: [
        AndesListItem,
        AndesListItemMeta,
        AndesButton,
        AndesEmptyProvider,
        AndesPagination,
      ],
    }),
  ],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesList>;

/** Rows from an array: the item template receives the entry and its index. */
export const DataSource: Story = {
  render: () => ({
    props: {
      people: PEOPLE,
      trackById: (_: number, person: Person) => person.id,
    },
    template: `<ng-template #row let-person let-index="index">
        <andes-list-item>
          <andes-list-item-meta [title]="person.name" [description]="person.role" />
          <span style="${muted}">#{{ index + 1 }}</span>
        </andes-list-item>
      </ng-template>
      <andes-list bordered label="Team" [dataSource]="people" [itemTemplate]="row" [trackBy]="trackById" style="display: block; max-width: 36rem;" />`,
  }),
};

/**
 * A list's other two states: `loading` shows placeholder rows (`loadingRows` sets how many), and
 * an empty `dataSource` shows the not-found message, which `notFoundContent` replaces with
 * custom text or a template (here with a call to action).
 */
export const LoadingAndEmpty: Story = {
  render: () => ({
    template: `<ng-template #nothing>
        <div style="display: flex; flex-direction: column; align-items: center; gap: 0.5rem;">
          <strong>No invoices yet</strong>
          <span style="${muted}">Create the first one to see it here.</span>
          <andes-button size="sm">New invoice</andes-button>
        </div>
      </ng-template>
      <div style="${stack}">
        <andes-list bordered label="Loading" loading [loadingRows]="3" />
        <andes-list bordered label="Empty" [dataSource]="[]" />
        <andes-list bordered label="Empty with custom text" [dataSource]="[]" notFoundContent="Nobody matches your search" />
        <andes-list bordered label="Empty with a template" [dataSource]="[]" [notFoundContent]="nothing" />
      </div>`,
  }),
};

/**
 * A list with no rows shows an `andes-empty` - the simple picture and message with 32px
 * above and below, inside the list's 16px. A provider sets the message for every empty state
 * under it ("Data Not Found"); `notFoundContent` replaces it
 * with text or a template, and `null` shows nothing.
 */
export const EmptyState: Story = {
  render: () => ({
    template: `
      <div style="${stack}">
        <andes-list bordered label="Default" [dataSource]="[]" />
        <div [andesEmptyProvider]="{ description: 'Data Not Found' }">
          <andes-list bordered label="Data Not Found, from a provider" [dataSource]="[]" />
        </div>
        <andes-list bordered label="Own text" [dataSource]="[]" notFoundContent="Nobody matches your search" />
        <andes-list bordered label="No empty state" [dataSource]="[]" [notFoundContent]="null" />
      </div>`,
  }),
};

/** The load-more slot takes any control; here a button appends rows and shows its own busy state. */
export const LoadMore: Story = {
  render: () => ({
    props: (() => {
      const shown = signal(3);
      const busy = signal(false);
      return {
        shown,
        busy,
        people: PEOPLE,
        more: () => {
          busy.set(true);
          setTimeout(() => {
            shown.update((value) => Math.min(value + 3, PEOPLE.length));
            busy.set(false);
          }, 600);
        },
      };
    })(),
    template: `<andes-list bordered label="Team" [loading]="busy() && shown() === 0" style="display: block; max-width: 36rem;">
      @for (person of people.slice(0, shown()); track person.id) {
        <andes-list-item><andes-list-item-meta [title]="person.name" [description]="person.role" /></andes-list-item>
      }
      @if (shown() < people.length) {
        <andes-button slot="load-more" size="sm" variant="outline" [loading]="busy()" (click)="more()">Load more</andes-button>
      }
    </andes-list>`,
  }),
};

/**
 * `page`, `pageSize` and `total` slice the data; the pagination slot hosts the controls. When the
 * data shrinks below the current page the list goes back to the last one.
 */
export const PaginationSlot: Story = {
  render: () => ({
    props: { people: MANY.slice(0, 40), page: signal(1) },
    template: `<ng-template #row let-person>
        <andes-list-item><andes-list-item-meta [title]="person.name" [description]="person.role" /></andes-list-item>
      </ng-template>
      <andes-list bordered label="Team" [dataSource]="people" [itemTemplate]="row" [pageSize]="5" [(page)]="page" style="display: block; max-width: 36rem;">
        <andes-pagination slot="pagination" [(current)]="page" [total]="people.length" [pageSize]="5" />
      </andes-list>`,
  }),
};

/** Only the rows in view exist in the DOM; each states its position in the whole set for assistive tech. */
export const VirtualScroll: Story = {
  render: () => ({
    props: { people: MANY },
    template: `<ng-template #row let-person let-index="index">
        <andes-list-item>
          <andes-list-item-meta [title]="person.name" [description]="person.role" />
          <span style="${muted}">{{ index + 1 }}</span>
        </andes-list-item>
      </ng-template>
      <andes-list bordered label="All users, 5000 rows" [dataSource]="people" [itemTemplate]="row" virtualScroll [itemSize]="56" [viewportHeight]="360" style="display: block; max-width: 36rem;" />`,
  }),
};

/**
 * With `virtualScroll`, `endReached` says the end is in sight: fetch the next rows and add them
 * to `dataSource`.
 */
export const InfiniteScroll: Story = {
  render: () => ({
    props: (() => {
      const people = signal<readonly Person[]>(manyPeople(20));
      return {
        people,
        more: () =>
          people.update((rows) => [...rows, ...manyPeople(20, rows.length)]),
      };
    })(),
    template: `<ng-template #row let-person>
        <andes-list-item><andes-list-item-meta [title]="person.name" [description]="person.role" /></andes-list-item>
      </ng-template>
      <div style="${stack}">
        <span style="${muted}">{{ people().length }} rows loaded</span>
        <andes-list bordered label="All users" [dataSource]="people()" [itemTemplate]="row" virtualScroll [itemSize]="56" [viewportHeight]="336" (endReached)="more()" />
      </div>`,
  }),
};
