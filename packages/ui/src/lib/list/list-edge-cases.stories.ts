import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';

import { AndesAvatar, AndesAvatarFallback } from '../avatar';
import { AndesButton } from '../button';
import { AndesList } from './list';
import { AndesListItem } from './list-item';
import { AndesListItemActions } from './list-item-actions';
import { AndesListItemMeta } from './list-item-meta';
import { manyPeople, PEOPLE, stack } from './testing/story-fixtures';

const LONG_TITLE =
  'Quarterly reconciliation of every bank account held by all the subsidiaries of the group';
const UNBROKEN =
  'reports.consolidated-financial-statements.export.all-subsidiaries';

const ROW =
  '<andes-list-item [value]="person.id"><andes-list-item-meta [title]="person.name" [description]="person.role" /></andes-list-item>';

const meta: Meta<AndesList> = {
  title: 'Data Display/List/Edge Cases',
  component: AndesList,
  decorators: [
    moduleMetadata({
      imports: [
        AndesListItem,
        AndesListItemMeta,
        AndesListItemActions,
        AndesButton,
        AndesAvatar,
        AndesAvatarFallback,
      ],
    }),
  ],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesList>;

/** Long and unbroken texts wrap, and the avatar, the actions and the tick keep their room. */
export const LongTexts: Story = {
  render: () => ({
    props: {
      longTitle: LONG_TITLE,
      unbroken: UNBROKEN,
      chosen: signal<unknown[]>([1]),
    },
    // A selectable row is one option, so the row with an action lives in a list of its own.
    template: `<div style="${stack} max-width: 30rem;">
      <andes-list bordered selectable="multiple" label="Long texts" [(selected)]="chosen">
        <andes-list-item [value]="1">
          <andes-list-item-meta [title]="longTitle" [description]="unbroken">
            <andes-avatar slot="avatar"><andes-avatar-fallback>Q</andes-avatar-fallback></andes-avatar>
          </andes-list-item-meta>
        </andes-list-item>
      </andes-list>
      <andes-list bordered label="Long texts with an action">
        <andes-list-item>
          <andes-list-item-meta [title]="unbroken" [description]="longTitle" />
          <andes-list-item-actions><andes-button variant="link" size="sm">Open</andes-button></andes-list-item-actions>
        </andes-list-item>
      </andes-list>
    </div>`,
  }),
};

/** No rows: as data, as content, and while nothing can be shown yet. */
export const NoData: Story = {
  render: () => ({
    template: `<ng-template #row let-person><andes-list-item /></ng-template>
      <div style="${stack}">
        <andes-list bordered label="No data" [dataSource]="[]">
          <div slot="header">Members</div>
          <div slot="footer">0 members</div>
        </andes-list>
        <andes-list bordered label="No rows" />
        <andes-list bordered label="No data, virtual" [dataSource]="[]" [itemTemplate]="row" virtualScroll />
      </div>`,
  }),
};

/** Two hundred rows without virtual scrolling: one tab stop for all of them. */
export const ManyRows: Story = {
  render: () => ({
    props: { people: manyPeople(200) },
    template: `<andes-list bordered clickable size="sm" label="Directory" style="display: block; max-width: 36rem;">
      @for (person of people; track person.id) { ${ROW} }
    </andes-list>`,
  }),
};

/** In a narrow place the actions and the grid keep their air, and a grid drops to one column. */
export const NarrowScreen: Story = {
  render: () => ({
    props: { people: PEOPLE.slice(0, 3), chosen: signal<unknown[]>([2]) },
    template: `<div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 20rem;">
      <andes-list bordered label="Actions">
        @for (person of people; track person.id) {
          <andes-list-item>
            <andes-list-item-meta [title]="person.name" [description]="person.email" />
            <andes-list-item-actions>
              <andes-button variant="link" size="sm">Edit</andes-button>
              <andes-button variant="link" size="sm">More</andes-button>
            </andes-list-item-actions>
          </andes-list-item>
        }
      </andes-list>
      <andes-list selectable="single" label="Grid" [columns]="{ xs: 1, sm: 3 }" [(selected)]="chosen">
        @for (person of people; track person.id) { ${ROW} }
      </andes-list>
    </div>`,
  }),
};

/** In a right-to-left document the avatar leads from the right and the actions end at the left. */
export const RightToLeft: Story = {
  parameters: { dir: 'rtl' },
  render: () => ({
    props: { people: PEOPLE.slice(0, 3), chosen: signal<unknown[]>([1]) },
    template: `<div style="${stack} max-width: 36rem;">
      <andes-list bordered label="Right to left">
        @for (person of people; track person.id) {
          <andes-list-item>
            <andes-list-item-meta [title]="person.name" [description]="person.role">
              <andes-avatar slot="avatar"><andes-avatar-fallback>{{ person.name[0] }}</andes-avatar-fallback></andes-avatar>
            </andes-list-item-meta>
            <andes-list-item-actions>
              <andes-button variant="link" size="sm">Edit</andes-button>
              <andes-button variant="link" size="sm">More</andes-button>
            </andes-list-item-actions>
          </andes-list-item>
        }
      </andes-list>
      <andes-list bordered selectable="multiple" label="Selection, right to left" [(selected)]="chosen">
        @for (person of people; track person.id) {
          <andes-list-item [value]="person.id"><andes-list-item-meta [title]="person.name" [description]="person.role" /></andes-list-item>
        }
      </andes-list>
    </div>`,
  }),
};

/** The dark theme, with a selection, a disabled row, a grid and the loading rows. */
export const DarkTheme: Story = {
  globals: { theme: 'dark' },
  render: () => ({
    props: { people: PEOPLE.slice(0, 4), chosen: signal<unknown[]>([2]) },
    template: `<div style="${stack}">
      <andes-list bordered selectable="multiple" label="Selection" [(selected)]="chosen">
        @for (person of people; track person.id) {
          <andes-list-item [value]="person.id" [disabled]="person.id === 4"><andes-list-item-meta [title]="person.name" [description]="person.role" /></andes-list-item>
        }
      </andes-list>
      <andes-list label="Grid" [columns]="2">
        @for (person of people; track person.id) { ${ROW} }
      </andes-list>
      <andes-list bordered label="Loading" loading [loadingRows]="2" />
    </div>`,
  }),
};
