import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  STACK,
  withDescription,
  withSpaceKit,
} from '../../testing/space-story-kit';
import { AndesSpaceCompact } from './space-compact';

const meta: Meta<AndesSpaceCompact> = {
  title: 'Layout/Space/Compact groups',
  component: AndesSpaceCompact,
  tags: ['autodocs'],
  decorators: [withDescription, withSpaceKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesSpaceCompact>;

const currencies = [
  { value: 'PEN', label: 'PEN' },
  { value: 'USD', label: 'USD' },
];

export const Buttons: Story = {
  parameters: about(
    'Neighbouring controls square their inner corners and share one border, and the group carries the accessible name.',
  ),
  render: () => ({
    template: `
      <div style="${STACK}">
        <andes-space-compact aria-label="Range">
          <andes-button variant="outline">Day</andes-button>
          <andes-button variant="outline">Week</andes-button>
          <andes-button variant="outline">Month</andes-button>
        </andes-space-compact>
        <andes-space-compact aria-label="Save">
          <andes-button>Save</andes-button>
          <andes-button variant="outline" size="icon" aria-label="More save options"><ng-icon name="lucideChevronDown" aria-hidden="true" /></andes-button>
        </andes-space-compact>
      </div>`,
  }),
};

export const Search: Story = {
  parameters: about(
    'A field and the button that acts on it read as one control.',
  ),
  render: () => ({
    template: `
      <andes-space-compact aria-label="Search invoices">
        <andes-input type="search" placeholder="Search invoices" aria-label="Search invoices" />
        <andes-button><ng-icon name="lucideSearch" aria-hidden="true" />Search</andes-button>
      </andes-space-compact>`,
  }),
};

export const MixedFields: Story = {
  parameters: about(
    'Selects, number fields, date pickers and buttons join in the same group.',
  ),
  render: () => ({
    props: { currencies },
    template: `
      <div style="${STACK}">
        <andes-space-compact aria-label="Amount">
          <andes-select aria-label="Currency" value="PEN" [options]="currencies" [matchTriggerWidth]="false" style="width: 6rem" />
          <andes-input-number aria-label="Amount" placeholder="0.00" [precision]="2" [controls]="false" />
        </andes-space-compact>
        <andes-space-compact aria-label="Due date">
          <andes-date-picker aria-label="Due date" />
          <andes-button variant="outline">Apply</andes-button>
        </andes-space-compact>
      </div>`,
  }),
};

export const Pagination: Story = {
  parameters: about('Icon buttons with their own names form a small pager.'),
  render: () => ({
    template: `
      <andes-space-compact aria-label="Pagination">
        <andes-button variant="outline" size="icon" aria-label="Previous page"><ng-icon name="lucideChevronLeft" aria-hidden="true" /></andes-button>
        <andes-button variant="outline" size="icon" aria-label="Page 1">1</andes-button>
        <andes-button variant="outline" size="icon" aria-label="Page 2">2</andes-button>
        <andes-button variant="outline" size="icon" aria-label="Next page"><ng-icon name="lucideChevronRight" aria-hidden="true" /></andes-button>
      </andes-space-compact>`,
  }),
};
