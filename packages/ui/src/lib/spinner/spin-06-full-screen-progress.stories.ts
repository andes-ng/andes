import { signal } from '@angular/core';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { AndesButton } from '../button';
import {
  about,
  column,
  withDescription,
} from '../../testing/divider-story-kit';
import { AndesSpin } from './spin';

const meta: Meta<AndesSpin> = {
  title: 'Feedback/Spin/Full screen with progress',
  component: AndesSpin,
  decorators: [withDescription, moduleMetadata({ imports: [AndesButton] })],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesSpin>;

export const FullScreenWithProgress: Story = {
  name: 'Export with progress',
  parameters: about(
    'fullscreen covers the viewport, and percent fills the ring as the work advances. It closes by itself when the export reaches 100.',
  ),
  render: () => {
    const spinning = signal(false);
    const percent = signal(0);
    return {
      props: {
        column,
        spinning,
        percent,
        start() {
          percent.set(0);
          spinning.set(true);
          const step = () => {
            percent.update((value) => value + 10);
            if (percent() < 100) {
              setTimeout(step, 300);
            } else {
              spinning.set(false);
            }
          };
          setTimeout(step, 300);
        },
      },
      template: `
        <div [style]="column">
          <andes-button [disabled]="spinning()" (click)="start()">Export report</andes-button>
          <andes-spin fullscreen size="lg" [spinning]="spinning()" [percent]="percent()" tip="Exporting report" />
        </div>`,
    };
  },
};
