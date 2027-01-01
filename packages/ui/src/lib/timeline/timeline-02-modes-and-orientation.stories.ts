import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import {
  about,
  column,
  EVENTS,
  grid,
  withDescription,
  withTimelineIcons,
} from '../../testing/timeline-story-kit';
import { AndesTimeline } from './timeline';
import { AndesTimelineItem } from './timeline-item';

const meta: Meta<AndesTimeline> = {
  title: 'Data Display/Timeline/Modes and orientation',
  component: AndesTimeline,
  tags: ['autodocs'],
  decorators: [
    withDescription,
    withTimelineIcons,
    moduleMetadata({
      imports: [AndesTimeline, AndesTimelineItem],
    }),
  ],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesTimeline>;
const SHIPMENT = `
          <andes-timeline-item label="Mon 3 Nov" color="success">Picked up in Callao</andes-timeline-item>
          <andes-timeline-item label="Tue 4 Nov">Customs clearance</andes-timeline-item>
          <andes-timeline-item label="Thu 6 Nov">In transit to Arequipa</andes-timeline-item>
          <andes-timeline-item label="Fri 7 Nov" color="neutral">Out for delivery</andes-timeline-item>`;

export const Sides: Story = {
  name: 'Start, end and alternate',
  parameters: about(
    'The mode input puts every entry after the axis, before it, or on alternate sides.',
  ),
  render: () => ({
    template: `${grid(
      '16rem',
      [
        'start',
        `<andes-timeline aria-label="Start">${EVENTS}</andes-timeline>`,
      ],
      [
        'end',
        `<andes-timeline aria-label="End" mode="end">${EVENTS}</andes-timeline>`,
      ],
      [
        'alternate',
        `<andes-timeline aria-label="Alternate" mode="alternate">${EVENTS}</andes-timeline>`,
      ],
    )}`,
  }),
};

export const Position: Story = {
  name: 'One entry on the other side',
  parameters: about(
    'The position input moves a single entry across the axis in the alternate mode.',
  ),
  render: () => ({
    template: `
      <div style="${column}">
        <andes-timeline aria-label="Review" mode="alternate">
          <andes-timeline-item>Draft sent</andes-timeline-item>
          <andes-timeline-item>Comments received</andes-timeline-item>
          <andes-timeline-item position="start" color="success">Approved, kept on the same side</andes-timeline-item>
        </andes-timeline>
      </div>`,
  }),
};

export const Horizontal: Story = {
  name: 'Horizontal',
  parameters: about(
    'The horizontal orientation lays the entries in one row with every dot on the same line and scrolls sideways when they do not fit.',
  ),
  render: () => ({
    template: `
      <andes-timeline aria-label="Shipment" orientation="horizontal">${SHIPMENT}
      </andes-timeline>`,
  }),
};

export const HorizontalAlternate: Story = {
  name: 'Horizontal, alternating',
  parameters: about(
    'In a row the alternate mode puts entries above and below the axis in turn, with each label facing its entry.',
  ),
  render: () => ({
    template: `
      <andes-timeline aria-label="Shipment alternating" orientation="horizontal" mode="alternate">${SHIPMENT}
      </andes-timeline>`,
  }),
};

export const RightToLeft: Story = {
  name: 'Right to left',
  parameters: about(
    'Every side is logical, so under a right to left direction the layout mirrors itself.',
  ),
  render: () => ({
    template: `
      <div dir="rtl" style="${column}">
        <andes-timeline aria-label="Activity" mode="alternate">
          <andes-timeline-item label="09:00" color="success">Opened</andes-timeline-item>
          <andes-timeline-item label="11:30">Assigned</andes-timeline-item>
          <andes-timeline-item label="16:10" color="neutral">Closed</andes-timeline-item>
        </andes-timeline>
      </div>`,
  }),
};
