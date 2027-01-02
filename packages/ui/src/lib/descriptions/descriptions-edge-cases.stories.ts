import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { AndesButton } from '../button';
import { AndesSpace } from '../space';
import { AndesDescriptionItem } from './description-item';
import { AndesDescriptions } from './descriptions';

const meta: Meta<AndesDescriptions> = {
  title: 'Data Display/Descriptions/Edge cases',
  component: AndesDescriptions,
  decorators: [
    moduleMetadata({
      imports: [
        AndesDescriptions,
        AndesDescriptionItem,
        AndesButton,
        AndesSpace,
      ],
    }),
  ],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesDescriptions>;

const LONG = `
  <andes-space andesDescriptionsExtra wrap>
    <andes-button size="sm" variant="outline">Download the signed copy</andes-button>
    <andes-button size="sm">Edit</andes-button>
  </andes-space>
  <andes-description-item label="Legal name of the registered counterparty">
    Corporación Metalmecánica e Industrial del Pacífico Sur Sociedad Anónima Cerrada
  </andes-description-item>
  <andes-description-item label="Reference">PO-2026-10-00418-REV-3-APPROVED-BY-FINANCE-AND-LEGAL</andes-description-item>
  <andes-description-item label="Internationalisationandlocalisation">https://example.com/a/very/long/path/that/never/breaks</andes-description-item>
`;

/** A 320px phone width: one column, long words break, and header actions wrap under the title. */
export const NarrowScreen: Story = {
  name: 'Narrow screen and long text',
  render: () => ({
    template: `
      <div style="display:grid; gap: var(--andes-size-8); max-inline-size: 320px">
        <andes-descriptions title="Purchase order with a very long title that has to wrap" bordered>${LONG}</andes-descriptions>
        <andes-descriptions title="Plain">${LONG}</andes-descriptions>
        <andes-descriptions title="Vertical" layout="vertical">${LONG}</andes-descriptions>
      </div>`,
  }),
};

export const ManyItems: Story = {
  name: 'Many items',
  render: () => ({
    props: { fields: Array.from({ length: 40 }, (_, index) => index + 1) },
    template: `
      <andes-descriptions title="Forty fields" bordered size="small">
        @for (field of fields; track field) {
          <andes-description-item [label]="'Field ' + field">Value {{ field }}</andes-description-item>
        }
      </andes-descriptions>`,
  }),
};
