import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { about, SCROLL_AREA_STYLES } from '../../testing/scroll-area-story-kit';
import { AndesSkeletonText } from '../skeleton';
import { AndesScrollArea } from './scroll-area';

const meta: Meta<AndesScrollArea> = {
  title: 'Layout/ScrollArea/Infinite list',
  component: AndesScrollArea,
};

export default meta;

type Story = StoryObj<AndesScrollArea>;

const PAGE = 20;
const LAST = 80;

export const LoadMore: Story = {
  name: 'Load more at the end',
  parameters: about(
    'reachedEnd asks for the next page; showScrollButton="top" leads back to the beginning.',
  ),
  render: () => {
    const count = signal(PAGE);
    const loading = signal(false);
    return {
      moduleMetadata: { imports: [AndesSkeletonText] },
      props: {
        count,
        loading,
        last: LAST,
        items: (length: number) => Array.from({ length }, (_, i) => i + 1),
        more: () => {
          if (loading() || count() >= LAST) {
            return;
          }
          loading.set(true);
          // Stands for the request of the next page.
          setTimeout(() => {
            count.update((loaded) => loaded + PAGE);
            loading.set(false);
          }, 600);
        },
      },
      styles: SCROLL_AREA_STYLES,
      template: `
        <div class="stack">
          <andes-scroll-area class="box" style="height: 18rem;" aria-label="Orders" showScrollButton="top" (reachedEnd)="more()">
            <div class="pad">
              @for (order of items(count()); track order) { <div class="row">Order {{ order }}</div> }
              @if (loading()) { <andes-skeleton-text [lines]="2" /> }
            </div>
          </andes-scroll-area>
          <p class="caption" role="status">{{ loading() ? 'Loading more orders' : count() + ' of ' + last + ' orders' }}</p>
        </div>
      `,
    };
  },
};
