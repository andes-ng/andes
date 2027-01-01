import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideChevronLeft,
  lucideChevronRight,
  lucideImage,
} from '@ng-icons/lucide';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { about, SCROLL_AREA_STYLES } from '../../testing/scroll-area-story-kit';
import { AndesButton } from '../button';
import { AndesScrollArea } from './scroll-area';

const meta: Meta<AndesScrollArea> = {
  title: 'Layout/ScrollArea/Horizontal gallery',
  component: AndesScrollArea,
};

export default meta;

type Story = StoryObj<AndesScrollArea>;

export const Gallery: Story = {
  parameters: about(
    'A strip of cards with edge shadows, moved by the wheel, touch, keyboard or two buttons with a smooth jump.',
  ),
  render: () => ({
    moduleMetadata: {
      imports: [AndesButton, NgIcon],
      providers: [
        provideIcons({ lucideChevronLeft, lucideChevronRight, lucideImage }),
      ],
    },
    props: { photos: Array.from({ length: 12 }, (_, i) => i + 1) },
    styles: SCROLL_AREA_STYLES,
    template: `
      <div class="stack">
        <div class="actions">
          <andes-button size="icon-sm" variant="outline" aria-label="Previous photos" (click)="strip.scrollBy({ left: -200, behavior: 'smooth' })"><ng-icon name="lucideChevronLeft" aria-hidden="true" /></andes-button>
          <andes-button size="icon-sm" variant="outline" aria-label="Next photos" (click)="strip.scrollBy({ left: 200, behavior: 'smooth' })"><ng-icon name="lucideChevronRight" aria-hidden="true" /></andes-button>
        </div>
        <andes-scroll-area #strip class="box" style="height: auto; width: 24rem; max-width: calc(100vw - 2rem);" orientation="horizontal" edgeShadow aria-label="Photos">
          <div class="wide">
            @for (photo of photos; track photo) {
              <div class="card"><ng-icon name="lucideImage" aria-hidden="true" />Photo {{ photo }}</div>
            }
          </div>
        </andes-scroll-area>
      </div>
    `,
  }),
};
