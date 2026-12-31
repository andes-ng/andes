import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { about, SCROLL_AREA_STYLES } from '../../testing/scroll-area-story-kit';
import { AndesAvatar, AndesAvatarFallback } from '../avatar';
import { AndesButton } from '../button';
import { AndesScrollArea } from './scroll-area';

const meta: Meta<AndesScrollArea> = {
  title: 'Layout/ScrollArea/Chat',
  component: AndesScrollArea,
};

export default meta;

type Story = StoryObj<AndesScrollArea>;

const PEOPLE = ['AL', 'BR', 'CM'];

function message(id: number) {
  return {
    id,
    author: PEOPLE[id % PEOPLE.length] ?? 'AL',
    text: `Message ${id}: the report is ready for review.`,
  };
}

export const Conversation: Story = {
  parameters: about(
    'stickToBottom follows new messages unless the reader scrolled up; a button then leads back to the latest one, and reachedStart reports the oldest.',
  ),
  render: () => {
    const messages = signal(
      Array.from({ length: 12 }, (_, i) => message(i + 1)),
    );
    const starts = signal(0);
    return {
      moduleMetadata: {
        imports: [AndesAvatar, AndesAvatarFallback, AndesButton],
      },
      props: {
        messages,
        starts,
        receive: () =>
          messages.update((list) => [...list, message(list.length + 1)]),
        atStart: () => starts.update((count) => count + 1),
      },
      styles: SCROLL_AREA_STYLES,
      template: `
        <div class="stack">
          <andes-button size="sm" variant="outline" (click)="receive()">Receive a message</andes-button>
          <andes-scroll-area class="box" style="height: 18rem;" aria-label="Conversation" stickToBottom showScrollButton="bottom" scrollButtonLabel="Latest messages" (reachedStart)="atStart()">
            <div class="pad">
              @for (item of messages(); track item.id) {
                <div class="message">
                  <andes-avatar size="sm"><andes-avatar-fallback>{{ item.author }}</andes-avatar-fallback></andes-avatar>
                  <span>{{ item.text }}</span>
                </div>
              }
            </div>
          </andes-scroll-area>
          <p class="caption" role="status">First message reached: {{ starts() }}</p>
        </div>
      `,
    };
  },
};
