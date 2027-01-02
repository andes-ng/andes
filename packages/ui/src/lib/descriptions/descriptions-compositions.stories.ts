import { signal } from '@angular/core';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { AndesButton } from '../button';
import { AndesCard, AndesCardContent } from '../card';
import { AndesInput } from '../input';
import { AndesSpace } from '../space';
import { AndesTag } from '../tag';
import { AndesText } from '../typography';
import { AndesDescriptionItem } from './description-item';
import { AndesDescriptions } from './descriptions';

const meta: Meta<AndesDescriptions> = {
  title: 'Data Display/Descriptions/Compositions',
  component: AndesDescriptions,
  decorators: [
    moduleMetadata({
      imports: [
        AndesDescriptions,
        AndesDescriptionItem,
        AndesButton,
        AndesCard,
        AndesCardContent,
        AndesInput,
        AndesSpace,
        AndesTag,
        AndesText,
      ],
    }),
  ],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesDescriptions>;

/**
 * A value takes any content: a copy button from `andes-text`, a status `andes-tag`, several
 * tags with space between them.
 */
export const CopyAndStatus: Story = {
  name: 'Copy and status',
  render: () => ({
    template: `
      <andes-descriptions title="Order 4012" bordered [column]="{ xs: 1, md: 2 }">
        <andes-description-item label="Tracking code">
          <andes-text copyable>PE-4012-LIM-0098</andes-text>
        </andes-description-item>
        <andes-description-item label="Status">
          <andes-tag color="success">Delivered</andes-tag>
        </andes-description-item>
        <andes-description-item label="Labels" span="filled">
          <andes-space wrap>
            <andes-tag>Priority</andes-tag>
            <andes-tag>Fragile</andes-tag>
            <andes-tag>Insured</andes-tag>
          </andes-space>
        </andes-description-item>
      </andes-descriptions>`,
  }),
};

/**
 * Editing a record: the header button turns the values into fields, and Save or Cancel turns
 * them back. The grid keeps its place, so nothing jumps.
 */
export const EditInPlace: Story = {
  name: 'Edit in place',
  render: () => {
    const editing = signal(false);
    const saved = signal({ name: 'Lucia Paredes', city: 'Lima' });
    const name = signal(saved().name);
    const city = signal(saved().city);
    const open = () => {
      name.set(saved().name);
      city.set(saved().city);
      editing.set(true);
    };
    const save = () => {
      saved.set({ name: name(), city: city() });
      editing.set(false);
    };
    return {
      props: { editing, saved, name, city, open, save },
      template: `
        <andes-descriptions title="Contact" bordered [column]="{ xs: 1, md: 2 }">
          <andes-space andesDescriptionsExtra wrap>
            @if (editing()) {
              <andes-button size="sm" variant="outline" (click)="editing.set(false)">Cancel</andes-button>
              <andes-button size="sm" (click)="save()">Save</andes-button>
            } @else {
              <andes-button size="sm" variant="outline" (click)="open()">Edit</andes-button>
            }
          </andes-space>
          <andes-description-item label="Name">
            @if (editing()) {
              <andes-input aria-label="Name" [value]="name()" (valueChange)="name.set($event)" />
            } @else {
              {{ saved().name }}
            }
          </andes-description-item>
          <andes-description-item label="City">
            @if (editing()) {
              <andes-input aria-label="City" [value]="city()" (valueChange)="city.set($event)" />
            } @else {
              {{ saved().city }}
            }
          </andes-description-item>
        </andes-descriptions>`,
    };
  },
};

/** Inside a card the columns follow the card's width, not the window's. */
export const InsideACard: Story = {
  name: 'Inside a card',
  render: () => ({
    template: `
      <andes-card style="max-inline-size: 28rem">
        <andes-card-content>
          <andes-descriptions title="Shipment" size="small">
            <andes-description-item label="Carrier">Andes Freight</andes-description-item>
            <andes-description-item label="Packages">12</andes-description-item>
            <andes-description-item label="Weight">840 kg</andes-description-item>
          </andes-descriptions>
        </andes-card-content>
      </andes-card>`,
  }),
};
