import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  row,
  withDescription,
  withResultKit,
} from '../../testing/result-story-kit';
import { AndesResult } from './result';

const meta: Meta<AndesResult> = {
  title: 'Feedback/Result/Error pages',
  component: AndesResult,
  tags: ['autodocs'],
  decorators: [withDescription, withResultKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesResult>;

export const Forbidden: Story = {
  name: '403 forbidden',
  parameters: about(
    'The visitor is not allowed in, shown with an illustration of a locked page.',
  ),
  render: () => ({
    template: row(
      `<andes-result status="403" title="403" subTitle="You do not have permission to open the payroll module."><span slot="extra"><andes-button size="sm">Back to dashboard</andes-button></span></andes-result>`,
    ),
  }),
};

export const NotFound: Story = {
  name: '404 not found',
  parameters: about(
    'The address leads nowhere, shown with an illustration of an empty search.',
  ),
  render: () => ({
    template: row(
      `<andes-result status="404" title="404" subTitle="The page you are looking for does not exist or was moved."><span slot="extra"><andes-button size="sm">Back to dashboard</andes-button></span></andes-result>`,
    ),
  }),
};

export const ServerError: Story = {
  name: '500 server error',
  parameters: about(
    'Something failed on the server, shown with an illustration and announced as an alert.',
  ),
  render: () => ({
    template: row(
      `<andes-result status="500" title="500" subTitle="Something went wrong on our side, so please try again in a few minutes."><span slot="extra"><andes-button size="sm">Reload</andes-button><andes-button size="sm" variant="outline">Report a problem</andes-button></span></andes-result>`,
    ),
  }),
};
