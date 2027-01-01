import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowRight, lucideRotateCcw } from '@ng-icons/lucide';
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

const STAGES = ['Paid', 'Packed', 'Shipped', 'Delivered'];

@Component({
  selector: 'andes-story-order',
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
  viewProviders: [provideIcons({ lucideArrowRight, lucideRotateCcw })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <andes-card style="width: min(360px, calc(100vw - 3rem));">
      <andes-card-header>
        <andes-card-title>Order 1042</andes-card-title>
        <andes-card-description>{{ summary() }}</andes-card-description>
      </andes-card-header>
      <andes-card-content
        style="display: flex; flex-direction: column; align-items: flex-start; gap: var(--andes-space-3);"
      >
        <andes-progress
          aria-label="Order 1042"
          [aria-valuetext]="summary()"
          [value]="done()"
          [max]="total"
          [steps]="total"
          [size]="[72, 8]"
          [variant]="done() === total ? 'success' : 'primary'"
        />
        <andes-button variant="secondary" size="sm" (click)="next()">
          <ng-icon
            [name]="done() === total ? 'lucideRotateCcw' : 'lucideArrowRight'"
            aria-hidden="true"
          />{{ done() === total ? 'Start again' : 'Next step' }}
        </andes-button>
      </andes-card-content>
    </andes-card>
  `,
})
class OrderDemo {
  protected readonly total = STAGES.length;
  protected readonly done = signal(2);
  protected readonly summary = computed(
    () => `${STAGES[this.done() - 1]}: step ${this.done()} of ${this.total}`,
  );

  protected next(): void {
    this.done.update((done) => (done % this.total) + 1);
  }
}

const meta: Meta<AndesProgress> = {
  title: 'Feedback/Progress/Order steps',
  component: AndesProgress,
  decorators: [moduleMetadata({ imports: [OrderDemo] })],
};

export default meta;

type Story = StoryObj<AndesProgress>;

/**
 * `steps` cuts the bar into one block per stage of an order. When the stages need names of their
 * own on screen, use `andes-steps`.
 */
export const OrderSteps: Story = {
  render: () => ({ template: `<andes-story-order />` }),
};
