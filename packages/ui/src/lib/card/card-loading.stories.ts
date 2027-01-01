import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { signal } from '@angular/core';

import { AndesAvatar, AndesAvatarFallback } from '../avatar';
import { AndesButton } from '../button';
import {
  AndesCard,
  AndesCardContent,
  AndesCardDescription,
  AndesCardHeader,
  AndesCardMeta,
  AndesCardTitle,
} from './card';

const meta: Meta<AndesCard> = {
  title: 'Data Display/Card/Loading',
  component: AndesCard,
  decorators: [
    moduleMetadata({
      imports: [
        AndesCardHeader,
        AndesCardTitle,
        AndesCardDescription,
        AndesCardContent,
        AndesCardMeta,
        AndesAvatar,
        AndesAvatarFallback,
        AndesButton,
      ],
    }),
  ],
};

export default meta;

type Story = StoryObj<AndesCard>;

/**
 * While `loading`, the header stays and only the body becomes a skeleton; the body fades in when
 * it arrives. The button switches between the two states.
 */
export const Loading: Story = {
  render: () => ({
    props: { loading: signal(true) },
    template: `
      <div style="display: flex; flex-direction: column; align-items: flex-start; gap: var(--andes-space-4);">
        <andes-button variant="outline" size="sm" (click)="loading.set(!loading())">
          {{ loading() ? 'Finish loading' : 'Load again' }}
        </andes-button>
        <andes-card [loading]="loading()" style="width: min(320px, calc(100vw - 3rem));">
          <andes-card-header>
            <andes-card-title>Account owner</andes-card-title>
          </andes-card-header>
          <andes-card-content>
            <andes-card-meta>
              <andes-avatar slot="avatar"><andes-avatar-fallback>AB</andes-avatar-fallback></andes-avatar>
              <andes-card-title [level]="4">Ada Byron</andes-card-title>
              <andes-card-description>Owner since March.</andes-card-description>
            </andes-card-meta>
          </andes-card-content>
        </andes-card>
      </div>
    `,
  }),
};
