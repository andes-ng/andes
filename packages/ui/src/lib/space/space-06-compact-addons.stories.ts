import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  STACK,
  withDescription,
  withSpaceKit,
} from '../../testing/space-story-kit';
import { AndesSpaceAddon } from './space-addon';

const meta: Meta<AndesSpaceAddon> = {
  title: 'Layout/Space/Compact addons',
  component: AndesSpaceAddon,
  tags: ['autodocs'],
  decorators: [withDescription, withSpaceKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesSpaceAddon>;

export const UnitsAndPrefixes: Story = {
  parameters: about(
    'An `andes-space-addon` holds a protocol, a currency or a unit beside the field, which still needs its own name.',
  ),
  render: () => ({
    template: `
      <div style="${STACK}">
        <andes-space-compact aria-label="Website">
          <andes-space-addon>https://</andes-space-addon>
          <andes-input aria-label="Domain" placeholder="company.pe" />
        </andes-space-compact>
        <andes-space-compact aria-label="Price">
          <andes-space-addon>S/</andes-space-addon>
          <andes-input-number aria-label="Price in soles" placeholder="0.00" [precision]="2" [controls]="false" />
          <andes-space-addon>per unit</andes-space-addon>
        </andes-space-compact>
      </div>`,
  }),
};

export const WithIcon: Story = {
  parameters: about(
    'An addon can show a decorative icon when the field is already named.',
  ),
  render: () => ({
    template: `
      <andes-space-compact aria-label="Search suppliers">
        <andes-space-addon><ng-icon name="lucideSearch" aria-hidden="true" /></andes-space-addon>
        <andes-input type="search" aria-label="Search suppliers" placeholder="Name or tax number" />
      </andes-space-compact>`,
  }),
};
