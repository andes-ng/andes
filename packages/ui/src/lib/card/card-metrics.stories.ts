import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideTrendingDown, lucideTrendingUp } from '@ng-icons/lucide';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { signal } from '@angular/core';

import {
  AndesCard,
  AndesCardContent,
  AndesCardDescription,
  AndesCardHeader,
  AndesCardTitle,
} from './card';

const meta: Meta<AndesCard> = {
  title: 'Data Display/Card/Metrics',
  component: AndesCard,
  decorators: [
    moduleMetadata({
      imports: [
        AndesCardHeader,
        AndesCardTitle,
        AndesCardDescription,
        AndesCardContent,
        NgIcon,
      ],
      providers: [provideIcons({ lucideTrendingUp, lucideTrendingDown })],
    }),
  ],
};

export default meta;

type Story = StoryObj<AndesCard>;

/**
 * Headline figures, each in a `clickable` card: the whole surface is one button that emits
 * `cardClick`. `actionLabel` names it here, so the button reads with its figure and not only the
 * title.
 */
export const Metrics: Story = {
  render: () => ({
    props: {
      opened: signal(''),
      metrics: [
        {
          title: 'Revenue',
          value: '$48,200',
          trend: '+12% from last month',
          icon: 'lucideTrendingUp',
        },
        {
          title: 'Open orders',
          value: '128',
          trend: '+8 since yesterday',
          icon: 'lucideTrendingUp',
        },
        {
          title: 'Refunds',
          value: '14',
          trend: '-3% from last month',
          icon: 'lucideTrendingDown',
        },
      ],
    },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: var(--andes-space-4); width: min(720px, calc(100vw - 3rem));">
        @for (metric of metrics; track metric.title) {
          <andes-card clickable [actionLabel]="metric.title + ': ' + metric.value" (cardClick)="opened.set(metric.title)">
            <andes-card-header>
              <andes-card-title>{{ metric.title }}</andes-card-title>
            </andes-card-header>
            <andes-card-content style="display: flex; flex-direction: column; gap: var(--andes-space-2);">
              <strong style="font-size: var(--andes-font-size-2xl);">{{ metric.value }}</strong>
              <span style="display: inline-flex; align-items: center; gap: var(--andes-space-2);">
                <ng-icon [name]="metric.icon" aria-hidden="true" />{{ metric.trend }}
              </span>
            </andes-card-content>
          </andes-card>
        }
      </div>
      <p role="status">{{ opened() ? 'Opened ' + opened() : '' }}</p>
    `,
  }),
};
