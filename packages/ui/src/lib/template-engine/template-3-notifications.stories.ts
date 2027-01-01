import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  AndesTemplatePlayground,
  INVOICE_DATA,
  INVOICE_NOTIFICATION,
  ORDER_SHIPPED,
  ORDER_SHIPPED_DATA,
  PASSWORD_RESET,
  PASSWORD_RESET_DATA,
  WELCOME_DATA,
  WELCOME_EMAIL,
  withDescription,
  withTemplateKit,
} from '../../testing/template-story-kit';

const meta: Meta<AndesTemplatePlayground> = {
  title: 'Guides/Templates/Notifications',
  tags: ['autodocs'],
  decorators: [withDescription, withTemplateKit],
  parameters: {
    docs: {
      description: {
        component:
          'One notification written once per channel: an email with a subject, preview text, branded layout and text alternative, a plain-text message, a push notification cut to its limits and an in-app card, all from the same data and brand.',
      },
    },
  },
};

export default meta;

type Story = StoryObj<AndesTemplatePlayground>;

export const WelcomeEmail: Story = {
  name: 'Welcome email',
  parameters: about(
    'A welcome email with the brand logo, a list of perks, a call-to-action button and the footer with the address, social links and unsubscribe link, in three languages.',
  ),
  render: () => ({
    props: { template: { email: WELCOME_EMAIL }, data: WELCOME_DATA },
    template: `<andes-template-notification-preview [template]="template" [data]="data" />`,
  }),
};

export const PasswordReset: Story = {
  name: 'Password reset',
  parameters: about(
    'A password reset sent as an email, a text message with a code, a push notification and an in-app security notice.',
  ),
  render: () => ({
    props: { template: PASSWORD_RESET, data: PASSWORD_RESET_DATA },
    template: `<andes-template-notification-preview [template]="template" [data]="data" />`,
  }),
};

export const Invoice: Story = {
  name: 'Invoice email',
  parameters: about(
    'An invoice email with a table of lines in the customer currency, a pay button shown only while the invoice is unpaid, and a matching push notification.',
  ),
  render: () => ({
    props: { template: INVOICE_NOTIFICATION, data: INVOICE_DATA },
    template: `<andes-template-notification-preview [template]="template" [data]="data" />`,
  }),
};

export const Push: Story = {
  name: 'Push and in-app',
  parameters: about(
    'An order update as a push notification with a pluralized count and a relative arrival time, and as an in-app card with a list of the items.',
  ),
  render: () => ({
    props: { template: ORDER_SHIPPED, data: ORDER_SHIPPED_DATA },
    template: `<andes-template-notification-preview initialChannel="push" [template]="template" [data]="data" />`,
  }),
};
