import { NgIcon } from '@ng-icons/core';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import {
  about,
  EVENTS,
  grid,
  column,
  withDescription,
  withTimelineIcons,
} from '../../testing/timeline-story-kit';
import { AndesTimeline } from './timeline';
import { AndesTimelineItem } from './timeline-item';

const meta: Meta<AndesTimeline> = {
  title: 'Data Display/Timeline/Pending and order',
  component: AndesTimeline,
  tags: ['autodocs'],
  decorators: [
    withDescription,
    withTimelineIcons,
    moduleMetadata({
      imports: [AndesTimeline, AndesTimelineItem, NgIcon],
    }),
  ],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesTimeline>;

export const Pending: Story = {
  name: 'Work still going on',
  parameters: about(
    'The pending input adds a last entry with a spinner, showing an ellipsis for true or the text it is given.',
  ),
  render: () => ({
    template: `${grid(
      '16rem',
      [
        'true',
        `<andes-timeline aria-label="Ellipsis" [pending]="true">${EVENTS}</andes-timeline>`,
      ],
      [
        'text',
        `<andes-timeline aria-label="Text" pending="Waiting for the carrier">${EVENTS}</andes-timeline>`,
      ],
    )}`,
  }),
};

export const PendingDot: Story = {
  name: 'A different pending marker',
  parameters: about(
    'The pendingDot input replaces the spinner of the pending entry with a template.',
  ),
  render: () => ({
    template: `
      <div style="${column}">
        <andes-timeline aria-label="Deploy" pending="Rolling out to region 2" [pendingDot]="clock">
          <andes-timeline-item color="success">Region 1 healthy</andes-timeline-item>
        </andes-timeline>
      </div>
      <ng-template #clock><ng-icon name="lucideClock" aria-hidden="true" /></ng-template>`,
  }),
};

export const Reverse: Story = {
  name: 'Newest first',
  parameters: about(
    'The reverse input paints the newest entry first while the reading order of the document stays as written.',
  ),
  render: () => ({
    template: `${grid(
      '16rem',
      [
        'written order',
        `<andes-timeline aria-label="Written order" pending="Syncing">${EVENTS}</andes-timeline>`,
      ],
      [
        'reverse',
        `<andes-timeline aria-label="Newest first" pending="Syncing" reverse>${EVENTS}</andes-timeline>`,
      ],
    )}`,
  }),
};
