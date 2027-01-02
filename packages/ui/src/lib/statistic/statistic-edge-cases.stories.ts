import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { AndesStatistic } from './statistic';

const meta: Meta<AndesStatistic> = {
  title: 'Data Display/Statistic/Edge cases',
  component: AndesStatistic,
  decorators: [moduleMetadata({ imports: [AndesStatistic] })],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesStatistic>;

/** A 320px phone width: a figure or a title longer than its place breaks instead of spilling. */
export const NarrowScreen: Story = {
  name: 'Narrow screen and long text',
  render: () => ({
    template: `
      <div style="display:grid; grid-template-columns: minmax(0, 1fr); gap: var(--andes-size-6); max-inline-size: 320px">
        <andes-statistic title="Total value of all the purchase orders awaiting a second approval" [value]="9876543210987.65" [precision]="2" prefix="PEN" trend="up" size="large">
          Compared with the same period of the previous fiscal year, adjusted for inflation
        </andes-statistic>
        <andes-statistic title="Identifier" value="PO-2026-10-00418-REV-3-APPROVED-BY-FINANCE-AND-LEGAL" />
        <andes-statistic title="Internationalisationandlocalisation" [value]="-1234567.5" />
      </div>`,
  }),
};

export const ManyFigures: Story = {
  name: 'Many figures',
  render: () => ({
    props: {
      figures: Array.from({ length: 24 }, (_, index) => (index + 1) * 1375),
    },
    template: `
      <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(8rem, 1fr)); gap: var(--andes-size-6)">
        @for (figure of figures; track figure) {
          <andes-statistic [title]="'Region ' + ($index + 1)" [value]="figure" size="small" />
        }
      </div>`,
  }),
};

export const RightToLeft: Story = {
  name: 'Right to left',
  parameters: { dir: 'rtl' },
  render: () => ({
    template: `
      <div style="display:flex; flex-wrap:wrap; gap: var(--andes-size-10)">
        <andes-statistic title="الإيرادات" [value]="-1234567.5" [precision]="2" trend="down" />
        <andes-statistic title="النمو" [value]="12.5" suffix="%" trend="up" />
      </div>`,
  }),
};
