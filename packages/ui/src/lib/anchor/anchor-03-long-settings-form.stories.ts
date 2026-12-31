import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { anchorPanel, anchorRow } from '../../testing/anchor-story-kit';
import { AndesButton } from '../button';
import { AndesFormField } from '../form-field';
import { AndesInput } from '../input';
import { AndesAnchor, type AndesAnchorItem } from './anchor';

const GROUPS = [
  {
    id: 'form-company',
    title: 'Company',
    fields: ['Name', 'Trade name', 'City'],
  },
  {
    id: 'form-billing',
    title: 'Billing',
    fields: ['Currency', 'Series', 'Due days'],
  },
  {
    id: 'form-stock',
    title: 'Stock',
    fields: ['Main warehouse', 'Unit', 'Minimum'],
  },
  {
    id: 'form-alerts',
    title: 'Alerts',
    fields: ['Email', 'Phone', 'Daily hour'],
  },
];

const ITEMS: AndesAnchorItem[] = GROUPS.map(({ id, title }) => ({
  key: id,
  href: `#${id}`,
  title,
}));

const FORM = `
  @for (group of groups; track group.id) {
  <section [id]="group.id" style="padding: 16px 0; display: grid; gap: 12px; max-width: 360px;">
    <h2 style="margin: 0; font-size: 1rem; line-height: 1.5rem; font-weight: 600;">{{ group.title }}</h2>
    @for (field of group.fields; track field) {
    <andes-form-field [label]="field">
      <andes-input />
    </andes-form-field>
    }
  </section>
  }
  <div style="padding-bottom: 16px;"><andes-button>Save settings</andes-button></div>`;

const meta: Meta<AndesAnchor> = {
  title: 'Navigation/Anchor/Long settings form',
  component: AndesAnchor,
  decorators: [
    moduleMetadata({
      imports: [AndesAnchor, AndesButton, AndesFormField, AndesInput],
    }),
  ],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesAnchor>;

/** Jumping to a group moves focus there, so the next Tab reaches its first field. */
export const LongSettingsForm: Story = {
  name: 'Long settings form',
  render: () => ({
    props: { items: ITEMS, groups: GROUPS },
    template: `
      <div style="${anchorRow}">
        <andes-anchor style="width: 160px; flex: none;" label="Settings" [items]="items" [container]="scroller" showProgress />
        ${anchorPanel(FORM, 'Settings form')}
      </div>`,
  }),
};
