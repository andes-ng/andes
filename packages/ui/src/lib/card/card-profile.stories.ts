import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { AndesAvatar, AndesAvatarFallback } from '../avatar';
import { AndesButton } from '../button';
import {
  AndesCard,
  AndesCardActions,
  AndesCardContent,
  AndesCardDescription,
  AndesCardMeta,
  AndesCardTitle,
} from './card';

const meta: Meta<AndesCard> = {
  title: 'Data Display/Card/Profile',
  component: AndesCard,
  decorators: [
    moduleMetadata({
      imports: [
        AndesCardContent,
        AndesCardMeta,
        AndesCardTitle,
        AndesCardDescription,
        AndesCardActions,
        AndesAvatar,
        AndesAvatarFallback,
        AndesButton,
      ],
    }),
  ],
};

export default meta;

type Story = StoryObj<AndesCard>;

/** A person: avatar, name and role in `andes-card-meta`, over a divided actions bar. */
export const Profile: Story = {
  render: () => ({
    template: `
      <andes-card style="width: min(320px, calc(100vw - 3rem));">
        <andes-card-content>
          <andes-card-meta>
            <andes-avatar slot="avatar"><andes-avatar-fallback>AB</andes-avatar-fallback></andes-avatar>
            <andes-card-title>Ada Byron</andes-card-title>
            <andes-card-description>Lead analyst, Finance</andes-card-description>
          </andes-card-meta>
        </andes-card-content>
        <andes-card-actions>
          <andes-button variant="ghost">Message</andes-button>
          <andes-button variant="ghost">View profile</andes-button>
        </andes-card-actions>
      </andes-card>
    `,
  }),
};
