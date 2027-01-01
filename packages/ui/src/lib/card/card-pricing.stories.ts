import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck } from '@ng-icons/lucide';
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
  title: 'Data Display/Card/Pricing',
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
      providers: [provideIcons({ lucideCheck })],
    }),
  ],
};

export default meta;

type Story = StoryObj<AndesCard>;

/**
 * A plan picker built from `selectable` cards. Each is a toggle button named by its title; the
 * picker keeps one value, binds `[selected]` to it and updates it on `(selectedChange)`, so
 * pressing the chosen plan again clears the choice.
 */
export const PricingWithSelection: Story = {
  render: () => ({
    props: {
      plan: signal('team'),
      plans: [
        {
          id: 'starter',
          name: 'Starter',
          price: '$0',
          detail: 'One project, 2 members.',
        },
        {
          id: 'team',
          name: 'Team',
          price: '$24',
          detail: '10 projects, 15 members.',
        },
        {
          id: 'business',
          name: 'Business',
          price: '$80',
          detail: 'Unlimited projects and members.',
        },
      ],
    },
    template: `
      <div role="group" aria-label="Plan" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: var(--andes-space-4); width: min(720px, calc(100vw - 3rem));">
        @for (option of plans; track option.id) {
          <andes-card selectable [selected]="plan() === option.id" (selectedChange)="plan.set($event ? option.id : '')">
            <andes-card-header>
              <andes-card-title>{{ option.name }}</andes-card-title>
              <andes-card-description>{{ option.detail }}</andes-card-description>
            </andes-card-header>
            <andes-card-content style="display: flex; align-items: center; justify-content: space-between;">
              <strong>{{ option.price }} / month</strong>
              @if (plan() === option.id) {
                <ng-icon name="lucideCheck" aria-hidden="true" />
              }
            </andes-card-content>
          </andes-card>
        }
      </div>
    `,
  }),
};
