import { signal } from '@angular/core';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { AndesButton } from '../button';
import { AndesStatistic } from './statistic';

const meta: Meta<AndesStatistic> = {
  title: 'Data Display/Statistic/States/Loading and empty',
  component: AndesStatistic,
  decorators: [moduleMetadata({ imports: [AndesStatistic, AndesButton] })],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesStatistic>;

const STACK =
  'display:flex; flex-direction:column; align-items:flex-start; gap: var(--andes-space-4)';

/** `loading` swaps the figure for a placeholder bar while the data is on its way. */
export const Loading: Story = {
  render: () => ({
    props: { loading: signal(true) },
    template: `
      <div style="${STACK}">
        <andes-statistic title="Orders today" [value]="1284" [loading]="loading()" />
        <andes-button size="sm" variant="outline" (click)="loading.set(!loading())">
          {{ loading() ? 'Finish loading' : 'Load again' }}
        </andes-button>
      </div>`,
  }),
};

/**
 * With no value the figure is `placeholder`, a dash by default. A zero is a value and is shown as
 * one.
 */
export const Empty: Story = {
  render: () => ({
    template: `
      <div style="display:flex; flex-wrap:wrap; gap: var(--andes-size-10)">
        <andes-statistic title="Not computed" [value]="null" />
        <andes-statistic title="Own text" [value]="null" placeholder="No data" />
        <andes-statistic title="Zero" [value]="0" />
      </div>`,
  }),
};
