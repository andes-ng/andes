import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  ROW,
  withDescription,
  withResultKit,
} from '../../testing/result-story-kit';
import { AndesResult } from './result';

const meta: Meta<AndesResult> = {
  title: 'Feedback/Result/Basics',
  component: AndesResult,
  tags: ['autodocs'],
  decorators: [withDescription, withResultKit],
  parameters: {
    layout: 'padded',
    controls: {
      include: ['status', 'title', 'subTitle', 'role', 'titleLevel', 'compact'],
    },
  },
  argTypes: {
    status: {
      control: 'select',
      options: [
        'success',
        'error',
        'info',
        'warning',
        'processing',
        '403',
        '404',
        '500',
      ],
    },
    title: { control: 'text' },
    subTitle: { control: 'text' },
    icon: { control: false },
    role: { control: 'select', options: [undefined, 'alert', 'status'] },
    titleLevel: { control: 'inline-radio', options: [1, 2, 3, 4, 5, 6] },
    compact: { control: 'boolean' },
  },
  args: {
    status: 'success',
    title: 'Payment received',
    subTitle:
      'Invoice F001-000123 was paid in full. A receipt is on its way to the customer.',
    titleLevel: 2,
    compact: false,
  },
};

export default meta;
type Story = StoryObj<AndesResult>;

/** The playground: use the controls to try the inputs on one result. */
export const Playground: Story = {
  name: 'Playground',
  parameters: about(
    'Use the controls to try the inputs on one result, from the status and the texts to the compact layout.',
  ),
  render: (args) => ({
    props: args,
    template: `<andes-result [status]="status" [title]="title" [subTitle]="subTitle" [role]="role" [titleLevel]="titleLevel" [compact]="compact">
      <span slot="extra"><andes-button size="sm">View invoice</andes-button><andes-button size="sm" variant="outline">Create another</andes-button></span>
    </andes-result>`,
  }),
};

export const Overview: Story = {
  name: 'All statuses at a glance',
  parameters: about(
    'Every status in the compact layout, to compare the marks and the illustrations side by side.',
  ),
  render: () => ({
    props: {
      items: [
        ['success', 'Success', 'Everything went through.'],
        ['error', 'Error', 'The request could not be completed.'],
        ['info', 'Info', 'There is something to know.'],
        ['warning', 'Warning', 'Check this before you continue.'],
        ['processing', 'Processing', 'Working on it.'],
        ['403', '403', 'No access to this page.'],
        ['404', '404', 'Page not found.'],
        ['500', '500', 'Server error.'],
      ],
    },
    template: `<div style="${ROW}">
      @for (item of items; track item[0]) {
        <andes-card style="flex: 0 1 18rem; justify-content: center; max-width: 100%;">
          <andes-result [status]="item[0]" [title]="item[1]" [subTitle]="item[2]" compact titleLevel="3" />
        </andes-card>
      }
    </div>`,
  }),
};
