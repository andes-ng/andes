import { signal } from '@angular/core';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { AndesButton } from '../button';
import { AndesEmpty } from '../empty';
import { AndesDescriptionItem } from './description-item';
import { AndesDescriptions } from './descriptions';

const meta: Meta<AndesDescriptions> = {
  title: 'Data Display/Descriptions/States',
  component: AndesDescriptions,
  decorators: [
    moduleMetadata({
      imports: [
        AndesDescriptions,
        AndesDescriptionItem,
        AndesButton,
        AndesEmpty,
      ],
    }),
  ],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesDescriptions>;

const STACK =
  'display:flex; flex-direction:column; align-items:flex-start; gap: var(--andes-space-4)';

/**
 * `loading` keeps the labels, which are already known, and swaps every value for a placeholder
 * bar. The block is marked busy and "Loading" (`labels.loading`) is announced.
 */
export const Loading: Story = {
  render: () => ({
    props: { loading: signal(true) },
    template: `
      <div style="${STACK}">
        <andes-button size="sm" variant="outline" (click)="loading.set(!loading())">
          {{ loading() ? 'Finish loading' : 'Load again' }}
        </andes-button>
        <andes-descriptions style="inline-size: 100%" title="Supplier" bordered [loading]="loading()">
          <andes-description-item label="Name">Andes Metals S.A.C.</andes-description-item>
          <andes-description-item label="Tax id">20512345678</andes-description-item>
          <andes-description-item label="Region">Lima</andes-description-item>
        </andes-descriptions>
      </div>`,
  }),
};

/**
 * A value that renders no text and no element shows `placeholder`, a dash by default. Pass your
 * own text, or `''` to leave the place blank.
 */
export const EmptyValues: Story = {
  name: 'Empty values',
  render: () => ({
    props: { phone: null, website: '' },
    template: `
      <div style="display:grid; gap: var(--andes-size-8)">
        <andes-descriptions title="Default dash" bordered [column]="{ xs: 1, md: 2 }">
          <andes-description-item label="Phone">{{ phone }}</andes-description-item>
          <andes-description-item label="Website">{{ website }}</andes-description-item>
        </andes-descriptions>
        <andes-descriptions title="Own text" placeholder="Not recorded" [column]="{ xs: 1, md: 2 }">
          <andes-description-item label="Phone">{{ phone }}</andes-description-item>
          <andes-description-item label="Website">{{ website }}</andes-description-item>
        </andes-descriptions>
      </div>`,
  }),
};

/**
 * With no items the component draws only its header, never an empty frame. Say why there is
 * nothing to show with `andes-empty`.
 */
export const NoItems: Story = {
  name: 'No items',
  render: () => ({
    props: { fields: [] },
    template: `
      <andes-descriptions title="Custom fields" bordered>
        @for (field of fields; track field) {
          <andes-description-item [label]="field">-</andes-description-item>
        }
      </andes-descriptions>
      @if (!fields.length) {
        <andes-empty description="This record has no custom fields" />
      }`,
  }),
};
