import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { signal } from '@angular/core';

import { AndesButton } from '../button';
import { AndesSwitch } from '../switch';
import {
  AndesCard,
  AndesCardContent,
  AndesCardDescription,
  AndesCardFooter,
  AndesCardHeader,
  AndesCardTitle,
} from './card';

const meta: Meta<AndesCard> = {
  title: 'Data Display/Card/Settings',
  component: AndesCard,
  decorators: [
    moduleMetadata({
      imports: [
        AndesCardHeader,
        AndesCardTitle,
        AndesCardDescription,
        AndesCardContent,
        AndesCardFooter,
        AndesButton,
        AndesSwitch,
      ],
    }),
  ],
};

export default meta;

type Story = StoryObj<AndesCard>;

/**
 * Settings groups that close to their header. `collapsed` is two-way: the second card starts
 * closed, and `collapseLabel` says which group each toggle opens.
 */
export const CollapsibleSettings: Story = {
  render: () => ({
    props: { emailClosed: signal(false), privacyClosed: signal(true) },
    template: `
      <div style="display: flex; flex-direction: column; gap: var(--andes-space-4); width: min(400px, calc(100vw - 3rem));">
        <andes-card collapsible collapseLabel="Notification settings" [collapsed]="emailClosed()" (collapsedChange)="emailClosed.set($event)">
          <andes-card-header>
            <andes-card-title>Notifications</andes-card-title>
            <andes-card-description>What reaches your inbox.</andes-card-description>
          </andes-card-header>
          <andes-card-content style="display: flex; flex-direction: column; gap: var(--andes-space-3);">
            <andes-switch [checked]="true">Weekly summary</andes-switch>
            <andes-switch>Product updates</andes-switch>
          </andes-card-content>
          <andes-card-footer><andes-button size="sm">Save</andes-button></andes-card-footer>
        </andes-card>

        <andes-card collapsible collapseLabel="Privacy settings" [collapsed]="privacyClosed()" (collapsedChange)="privacyClosed.set($event)">
          <andes-card-header>
            <andes-card-title>Privacy</andes-card-title>
            <andes-card-description>Who can see your activity.</andes-card-description>
          </andes-card-header>
          <andes-card-content>
            <andes-switch>Show me as online</andes-switch>
          </andes-card-content>
        </andes-card>
      </div>
    `,
  }),
};
