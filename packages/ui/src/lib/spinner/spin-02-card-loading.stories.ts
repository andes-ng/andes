import { signal } from '@angular/core';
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
import {
  about,
  column,
  withDescription,
} from '../../testing/divider-story-kit';
import { AndesSpin } from './spin';

const meta: Meta<AndesSpin> = {
  title: 'Feedback/Spin/Card loading',
  component: AndesSpin,
  decorators: [
    withDescription,
    moduleMetadata({
      imports: [
        AndesButton,
        AndesCard,
        AndesCardContent,
        AndesCardDescription,
        AndesCardHeader,
        AndesCardTitle,
      ],
    }),
  ],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesSpin>;

export const CardLoading: Story = {
  name: 'Refreshing a card',
  parameters: about(
    'The spin wraps the whole card, so the figures of the last load stay readable underneath while new ones arrive. For a first load with nothing to show, use the card loading input.',
  ),
  render: () => {
    const loading = signal(false);
    const refresh = () => {
      loading.set(true);
      setTimeout(() => loading.set(false), 1500);
    };
    refresh();
    return {
      props: { column, loading, refresh },
      template: `
        <div [style]="column">
          <div style="display: grid; gap: 0.75rem; justify-items: start;">
            <andes-button variant="outline" size="sm" [disabled]="loading()" (click)="refresh()">Refresh</andes-button>
            <andes-spin [spinning]="loading()" tip="Refreshing balance" style="inline-size: 100%;">
              <andes-card>
                <andes-card-header>
                  <andes-card-title>Cash balance</andes-card-title>
                  <andes-card-description>Across all accounts.</andes-card-description>
                </andes-card-header>
                <andes-card-content>
                  <p style="margin: 0;">48,200.00 available, 3 transfers pending.</p>
                </andes-card-content>
              </andes-card>
            </andes-spin>
          </div>
        </div>`,
    };
  },
};
