import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  AndesTemplatePlayground,
  LOCALIZATION_DATA,
  LOCALIZATION_SOURCE,
  WELCOME_DATA,
  WELCOME_EMAIL,
  withDescription,
  withTemplateKit,
} from '../../testing/template-story-kit';

const meta: Meta<AndesTemplatePlayground> = {
  title: 'Guides/Templates/Localization',
  tags: ['autodocs'],
  decorators: [withDescription, withTemplateKit],
  parameters: {
    docs: {
      description: {
        component:
          'Numbers, money, percentages, dates, relative times, lists and plural forms follow the render locale and time zone, and right-to-left locales lay the email and the document out from the right.',
      },
    },
  },
};

export default meta;

type Story = StoryObj<AndesTemplatePlayground>;

export const Locales: Story = {
  name: 'English, Spanish and Arabic',
  parameters: about(
    'The same template in English, Peruvian Spanish and Arabic, the Arabic preview laid out right to left.',
  ),
  render: () => ({
    props: {
      source: LOCALIZATION_SOURCE,
      data: LOCALIZATION_DATA,
      locales: ['en-US', 'es-PE', 'de-DE', 'ar-EG', 'ja-JP'],
    },
    template: `<andes-template-playground [source]="source" [data]="data" [localeOptions]="locales" />`,
  }),
};

export const RightToLeft: Story = {
  name: 'Right-to-left email',
  parameters: about(
    'The welcome email rendered for an Arabic reader, with the layout direction and the unsubscribe label taken from the locale.',
  ),
  render: () => ({
    props: {
      source: WELCOME_EMAIL.body,
      subject: WELCOME_EMAIL.subject,
      data: WELCOME_DATA,
    },
    template: `<andes-template-playground mode="email" initialLocale="ar" [source]="source" [subject]="subject" [data]="data" [frameHeight]="620" />`,
  }),
};
