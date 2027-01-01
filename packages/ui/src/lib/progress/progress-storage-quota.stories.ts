import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideHardDrive, lucidePlus, lucideTrash2 } from '@ng-icons/lucide';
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

const CARD = 'width: min(420px, calc(100vw - 3rem));';
const STACK =
  'display: flex; flex-direction: column; gap: var(--andes-space-3);';

@Component({
  selector: 'andes-story-quota',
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
  viewProviders: [provideIcons({ lucideHardDrive, lucidePlus, lucideTrash2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <andes-card style="${CARD}">
      <andes-card-header>
        <andes-card-title>
          <ng-icon name="lucideHardDrive" aria-hidden="true" /> Team drive
        </andes-card-title>
        <andes-card-description>
          {{ used() }} GB of 100 GB used.
        </andes-card-description>
      </andes-card-header>
      <andes-card-content style="${STACK}">
        <andes-progress
          aria-label="Team drive storage"
          [aria-valuetext]="used() + ' GB of 100 GB used'"
          [value]="used()"
          [thresholds]="thresholds"
          [showInfo]="true"
        />
        <div style="display: flex; gap: var(--andes-space-2);">
          <andes-button variant="secondary" size="sm" (click)="add(15)">
            <ng-icon name="lucidePlus" aria-hidden="true" />Add 15 GB
          </andes-button>
          <andes-button variant="secondary" size="sm" (click)="add(-15)">
            <ng-icon name="lucideTrash2" aria-hidden="true" />Free 15 GB
          </andes-button>
        </div>
      </andes-card-content>
    </andes-card>
  `,
})
class QuotaDemo {
  protected readonly used = signal(55);
  protected readonly thresholds = [
    { from: 70, variant: 'warning' },
    { from: 90, variant: 'danger' },
  ] as const;

  protected add(gigabytes: number): void {
    this.used.update((used) => Math.min(100, Math.max(0, used + gigabytes)));
  }
}

const meta: Meta<AndesProgress> = {
  title: 'Feedback/Progress/Storage quota',
  component: AndesProgress,
  decorators: [
    moduleMetadata({
      imports: [
        QuotaDemo,
        AndesCard,
        AndesCardContent,
        AndesCardDescription,
        AndesCardHeader,
        AndesCardTitle,
      ],
    }),
  ],
};

export default meta;

type Story = StoryObj<AndesProgress>;

/**
 * `thresholds` colors the bar by range: warning from 70%, danger from 90%. Color is not the
 * only signal: the figures are written next to it and in `aria-valuetext`.
 */
export const Quota: Story = {
  render: () => ({ template: `<andes-story-quota />` }),
};

/**
 * `segments` splits the value into labeled parts and draws their legend. Each part is an amount
 * on the `min`-`max` scale; `text` is what the legend shows for it.
 */
export const Breakdown: Story = {
  render: () => ({
    props: {
      segments: [
        { label: 'Photos', value: 42, text: '42 GB' },
        { label: 'Videos', value: 27, text: '27 GB' },
        { label: 'Documents', value: 12, text: '12 GB' },
        { label: 'Other', value: 5, text: '5 GB' },
      ],
    },
    template: `
      <andes-card style="${CARD}">
        <andes-card-header>
          <andes-card-title>Storage by type</andes-card-title>
          <andes-card-description>86 GB of 128 GB used.</andes-card-description>
        </andes-card-header>
        <andes-card-content>
          <andes-progress
            size="lg"
            aria-label="Storage by type"
            aria-valuetext="86 GB of 128 GB used"
            [max]="128"
            [segments]="segments"
          />
        </andes-card-content>
      </andes-card>
    `,
  }),
};
