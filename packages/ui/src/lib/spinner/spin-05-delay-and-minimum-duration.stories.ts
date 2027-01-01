import { signal } from '@angular/core';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { AndesButton } from '../button';
import { AndesCard, AndesCardContent } from '../card';
import {
  about,
  column,
  withDescription,
} from '../../testing/divider-story-kit';
import { AndesSpin } from './spin';

const meta: Meta<AndesSpin> = {
  title: 'Feedback/Spin/Delay and minimum duration',
  component: AndesSpin,
  decorators: [
    withDescription,
    moduleMetadata({
      imports: [AndesButton, AndesCard, AndesCardContent],
    }),
  ],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesSpin>;

/** A load started by the buttons, whose length the reader chooses. */
function load(durations: readonly number[], inputs: string) {
  const spinning = signal(false);
  const buttons = durations
    .map(
      (ms) =>
        `<andes-button variant="outline" size="sm" (click)="run(${ms})">Load for ${ms} ms</andes-button>`,
    )
    .join('');
  return {
    props: {
      column,
      spinning,
      run(ms: number) {
        spinning.set(true);
        setTimeout(() => spinning.set(false), ms);
      },
    },
    template: `
      <div [style]="column">
        <div style="display: grid; gap: 0.75rem;">
          <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">${buttons}</div>
          <andes-spin [spinning]="spinning()" ${inputs} tip="Loading">
            <andes-card>
              <andes-card-content>
                <p style="margin: 0;">12 invoices are due this week.</p>
              </andes-card-content>
            </andes-card>
          </andes-spin>
        </div>
      </div>`,
  };
}

export const Delay: Story = {
  parameters: about(
    'With a delay of 500 ms, a load that finishes inside it never shows the indicator.',
  ),
  render: () => load([200, 1500], '[delay]="500"'),
};

export const MinimumDuration: Story = {
  name: 'Minimum duration',
  parameters: about(
    'With a minimum of 1000 ms, an indicator that has shown does not flash away when the load ends right after.',
  ),
  render: () => load([100, 2000], '[minDuration]="1000"'),
};

export const Both: Story = {
  name: 'Delay with minimum duration',
  parameters: about(
    'A 300 ms delay hides quick loads; a load that outlasts it keeps the indicator for at least 800 ms.',
  ),
  render: () => load([200, 400], '[delay]="300" [minDuration]="800"'),
};
