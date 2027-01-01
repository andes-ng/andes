import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideRefreshCw } from '@ng-icons/lucide';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { AndesButton } from '../button';
import {
  AndesCard,
  AndesCardContent,
  AndesCardDescription,
  AndesCardHeader,
  AndesCardTitle,
} from '../card';
import { AndesProgress } from './progress';

const GOALS = [
  { title: 'Revenue', detail: '$48k of $60k', percent: 80, type: 'dashboard' },
  { title: 'New customers', detail: '27 of 60', percent: 45, type: 'circle' },
  {
    title: 'Tickets closed',
    detail: '120 of 120',
    percent: 100,
    type: 'circle',
  },
] as const;

/** A goal reads as behind (danger), on the way (warning) or close (primary). */
const THRESHOLDS = [
  { from: 0, variant: 'danger' },
  { from: 40, variant: 'warning' },
  { from: 75, variant: 'primary' },
  { from: 100, variant: 'success' },
] as const;

@Component({
  selector: 'andes-story-goals',
  imports: [
    AndesButton,
    AndesCard,
    AndesCardContent,
    AndesCardDescription,
    AndesCardHeader,
    AndesCardTitle,
    AndesProgress,
    NgIcon,
  ],
  viewProviders: [provideIcons({ lucideRefreshCw })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      style="display: flex; flex-direction: column; align-items: flex-start; gap: var(--andes-space-4);"
    >
      <andes-button variant="secondary" size="sm" (click)="toggle()">
        <ng-icon name="lucideRefreshCw" aria-hidden="true" />{{
          loading() ? 'Show figures' : 'Recalculate'
        }}
      </andes-button>
      <div
        style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: var(--andes-space-4); width: min(640px, calc(100vw - 3rem));"
      >
        @for (goal of goals; track goal.title) {
          <andes-card>
            <andes-card-header>
              <andes-card-title>{{ goal.title }}</andes-card-title>
              <andes-card-description>{{ goal.detail }}</andes-card-description>
            </andes-card-header>
            <andes-card-content style="display: flex; justify-content: center;">
              <andes-progress
                [type]="goal.type"
                [aria-label]="goal.title"
                [percent]="goal.percent"
                [indeterminate]="loading()"
                [thresholds]="thresholds"
              />
            </andes-card-content>
          </andes-card>
        }
      </div>
    </div>
  `,
})
class GoalsDemo {
  protected readonly goals = GOALS;
  protected readonly thresholds = THRESHOLDS;
  protected readonly loading = signal(false);

  protected toggle(): void {
    this.loading.update((loading) => !loading);
  }
}

const meta: Meta<AndesProgress> = {
  title: 'Feedback/Progress/Goal dashboard',
  component: AndesProgress,
  decorators: [moduleMetadata({ imports: [GoalsDemo] })],
};

export default meta;

type Story = StoryObj<AndesProgress>;

/**
 * Rings in cards, colored by `thresholds`, with `indeterminate` while the figures are being
 * recalculated.
 */
export const Goals: Story = {
  render: () => ({ template: `<andes-story-goals />` }),
};
