import { signal } from '@angular/core';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import {
  SAMPLE_BRAND,
  SAMPLE_VARIABLES,
} from '../../testing/rich-text-document-kit';
import {
  about,
  shared,
  withDescription,
  withRichTextKit,
} from '../../testing/rich-text-story-kit';
import {
  ANDES_CHANNEL_MESSAGING,
  ANDES_CHANNEL_PUSH,
  type AndesChannelProfile,
} from './rich-text-channel';
import { AndesRichTextChannelFrame } from './rich-text-channel-preview';
import { AndesRichTextEditor } from './rich-text-editor';

/* One editor for every channel: each story only changes the profile it is given. */

const meta: Meta<AndesRichTextEditor> = {
  title: 'Data Entry/Rich Text Editor/Channels',
  component: AndesRichTextEditor,
  decorators: [
    moduleMetadata({ imports: [AndesRichTextChannelFrame] }),
    withDescription,
    withRichTextKit,
  ],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesRichTextEditor>;

interface Sample {
  readonly profile: string | AndesChannelProfile;
  readonly html: string;
  readonly fields?: Readonly<Record<string, string>>;
  readonly preview?: boolean;
}

const story = (
  name: string,
  text: string,
  sample: Sample,
  extra = '',
): Story => ({
  name,
  parameters: about(text),
  render: () => ({
    props: {
      ...shared,
      kit: SAMPLE_BRAND,
      catalogue: SAMPLE_VARIABLES,
      profile: sample.profile,
      doc: signal(sample.html),
      fields: signal(sample.fields ?? {}),
      on: signal(sample.preview ?? true),
    },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Message" channelSender="Northwind" [channel]="profile" [variables]="catalogue" [(value)]="doc" [(channelFields)]="fields" [(preview)]="on">${extra}</andes-rich-text-editor>
      </div>`,
  }),
});

const HELLO =
  '<p><strong>Order shipped</strong></p><p>Hi {{ customer.firstName }}, your parcel is <em>on its way</em>. It was <s>Friday</s> moved to Thursday.</p><ul><li>Two boxes</li><li>One envelope</li></ul><blockquote>Leave it at the desk</blockquote>';
const LONG =
  '<p>Hi {{ customer.firstName }}, your appointment is confirmed for Thursday at 10:30. Bring your identity card and arrive ten minutes early. Reply CHANGE to pick another time or call the front desk.</p>';

export const DocumentChannel: Story = story(
  'Document',
  'The document profile writes on a sheet with header and footer, and previews the page itself.',
  {
    profile: 'document',
    html: '<h1>Service agreement</h1><p>This agreement is made with {{ customer.firstName }}.</p>',
    preview: false,
  },
);

export const EmailChannel: Story = story(
  'Email',
  'The email profile adds the subject and preview text as fields and previews the inbox line and the message.',
  {
    profile: 'email',
    html: '<h2>Your receipt</h2><p>Thanks, {{ customer.firstName }}.</p>',
    fields: { subject: 'Your receipt', preheader: 'Paid in full' },
    preview: false,
  },
);

export const NotificationChannel: Story = story(
  'In-app notification',
  'A short title and a body with bold, italic and links, previewed as a card.',
  {
    profile: 'notification',
    html: '<p><strong>Ana</strong> shared a report with you.</p>',
    fields: { title: 'New report' },
  },
);

export const MessagingChannel: Story = story(
  'Messaging',
  'Chat messaging writes its own lightweight markup: what the channel cannot show is not offered, and the bubble reads the written text back the way a chat application does.',
  { profile: 'messaging', html: HELLO },
);

export const SmsChannel: Story = story(
  'SMS',
  'Text only, with a counter of the parts the message is billed as and the alphabet in use, where one letter outside it lowers each part from 160 to 70 characters.',
  { profile: 'sms', html: LONG },
);

export const PushChannel: Story = story(
  'Push notification',
  'A title and a text, each cut to the lines of the chosen frame, with soft limits on their length.',
  {
    profile: 'push',
    html: LONG,
    fields: { title: 'Appointment confirmed for Thursday morning at 10:30' },
  },
);

/** An application's profile: data only, no change to the library. */
const BRANDED_CHAT: AndesChannelProfile = {
  ...ANDES_CHANNEL_MESSAGING,
  id: 'support-chat',
  label: 'Support chat',
  limits: [{ max: 500, unit: 'characters', severity: 'error' }],
  previews: [
    {
      id: 'bubble',
      label: 'Chat bubble',
      frame: 'bubble',
      width: 340,
      theme: {
        background: '#e7efe4',
        surface: '#ffffff',
        text: '#14201a',
        accent: '#1f6f50',
        radius: '1rem',
      },
      darkTheme: {
        background: '#0c1a14',
        surface: '#1d3a2d',
        text: '#eef7f1',
        muted: '#b7d3c4',
        accent: '#7fd1ab',
        radius: '1rem',
      },
    },
  ],
};

export const ThemedProfile: Story = story(
  'A profile of the application, themed',
  'The application spreads a built-in profile and changes its limit and the colours of its preview; the theme is data.',
  { profile: BRANDED_CHAT, html: HELLO },
);

const TICKET: AndesChannelProfile = {
  ...ANDES_CHANNEL_PUSH,
  id: 'ticket',
  label: 'Printed ticket',
  fields: [],
  limits: [{ max: 120, unit: 'characters', severity: 'warning' }],
  previews: [{ id: 'ticket', label: 'Ticket', frame: 'ticket' }],
};

export const ApplicationFrame: Story = story(
  'A frame drawn by the application',
  'A preview whose frame the library does not know is drawn by the template the application projects, from the same message.',
  {
    profile: TICKET,
    html: '<p>Table 4: two coffees and one toast.</p>',
  },
  `<ng-template andesRichTextChannelFrame="ticket" let-message><pre [style]="mono">{{ message.fields.body }}</pre></ng-template>`,
);
