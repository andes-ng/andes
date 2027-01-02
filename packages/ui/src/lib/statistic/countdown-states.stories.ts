import { signal } from '@angular/core';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { AndesButton } from '../button';
import { AndesCountdown } from './countdown';

const meta: Meta<AndesCountdown> = {
  title: 'Data Display/Countdown/States and edge cases',
  component: AndesCountdown,
  decorators: [moduleMetadata({ imports: [AndesCountdown, AndesButton] })],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesCountdown>;

/**
 * While the deadline is on its way, `loading` shows a placeholder bar. Without a valid deadline
 * the figure is `placeholder`, so a missing one never reads as zero.
 */
export const LoadingAndEmpty: Story = {
  name: 'Loading and no deadline',
  render: () => ({
    props: { loading: signal(true), deadline: Date.now() + 5_400_000 },
    template: `
      <div style="display:flex; flex-direction:column; align-items:flex-start; gap: var(--andes-size-6)">
        <andes-countdown title="Offer ends in" [value]="deadline" [loading]="loading()" />
        <andes-button size="sm" variant="outline" (click)="loading.set(!loading())">
          {{ loading() ? 'Finish loading' : 'Load again' }}
        </andes-button>
        <andes-countdown title="No deadline set" />
        <andes-countdown title="Own text" placeholder="Not scheduled" />
      </div>`,
  }),
};

/** A 320px phone width with a long title and a long format, read right to left as well. */
export const NarrowScreen: Story = {
  name: 'Narrow screen and right to left',
  render: () => ({
    props: { deadline: Date.now() + 400 * 86_400_000 },
    template: `
      <div style="display:grid; grid-template-columns: minmax(0, 1fr); gap: var(--andes-size-6); max-inline-size: 320px">
        <andes-countdown title="Time left before the framework agreement has to be renewed" [value]="deadline" format="Y [years] M [months] D [days] HH [hours] mm [minutes] ss [seconds]" size="large" />
        <div dir="rtl">
          <andes-countdown title="ينتهي العرض خلال" [value]="deadline" format="D [أيام] HH:mm:ss" />
        </div>
      </div>`,
  }),
};
