import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { AndesButton } from '../button';
import { AndesCard, AndesCardContent } from '../card';
import { AndesSpace } from '../space';
import { AndesStatistic } from './statistic';

const meta: Meta<AndesStatistic> = {
  title: 'Data Display/Statistic/Compositions',
  component: AndesStatistic,
  decorators: [
    moduleMetadata({
      imports: [
        AndesStatistic,
        AndesButton,
        AndesCard,
        AndesCardContent,
        AndesSpace,
      ],
    }),
  ],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesStatistic>;

/** One card per figure, in a grid that wraps on its own. The card draws the frame. */
export const Cards: Story = {
  render: () => ({
    template: `
      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); gap: var(--andes-space-4)">
        <andes-card>
          <andes-card-content>
            <andes-statistic title="Revenue" [value]="48210" prefix="$" trend="up">+12.4% vs last month</andes-statistic>
          </andes-card-content>
        </andes-card>
        <andes-card>
          <andes-card-content>
            <andes-statistic title="Refunds" [value]="1130" prefix="$" trend="down" favorable="down">-3.1% vs last month</andes-statistic>
          </andes-card-content>
        </andes-card>
        <andes-card>
          <andes-card-content>
            <andes-statistic title="Open invoices" [value]="64">9 overdue</andes-statistic>
          </andes-card-content>
        </andes-card>
      </div>`,
  }),
};

/** Actions under a figure. The space gives the buttons room from each other and from the figure. */
export const WithActions: Story = {
  name: 'With actions',
  render: () => ({
    template: `
      <andes-statistic title="Account balance" [value]="112893.5" [precision]="2" prefix="S/">
        <andes-space wrap style="margin-block-start: var(--andes-space-3)">
          <andes-button size="sm">Top up</andes-button>
          <andes-button size="sm" variant="outline">See movements</andes-button>
        </andes-space>
      </andes-statistic>`,
  }),
};
