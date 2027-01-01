import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import {
  about,
  column,
  grid,
  withDescription,
  withTimelineIcons,
} from '../../testing/timeline-story-kit';
import { AndesTimeline } from './timeline';
import { AndesTimelineItem } from './timeline-item';

const meta: Meta<AndesTimeline> = {
  title: 'Data Display/Timeline/Labels and time',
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

export const Labels: Story = {
  name: 'Opposite labels',
  parameters: about(
    'The label input writes text or a template on the other side of the axis from the body.',
  ),
  render: () => ({
    template: `${grid(
      '18rem',
      [
        'start',
        `<andes-timeline aria-label="Shipment tracking">
          <andes-timeline-item label="Mon 3 Nov" color="success">Picked up in Callao</andes-timeline-item>
          <andes-timeline-item label="Tue 4 Nov">Customs clearance</andes-timeline-item>
        </andes-timeline>`,
      ],
      [
        'alternate',
        `<andes-timeline aria-label="Milestones" mode="alternate">
          <andes-timeline-item label="Q1" color="success">Discovery finished</andes-timeline-item>
          <andes-timeline-item label="Q2">Pilot with 3 branches</andes-timeline-item>
        </andes-timeline>`,
      ],
    )}`,
  }),
};

export const LabelWidth: Story = {
  name: 'A narrow label column',
  parameters: about(
    'The labelWidth input sizes the label column, so short dates leave the room to the body.',
  ),
  render: () => ({
    template: `
      <div style="${column}">
        <andes-timeline aria-label="Day" labelWidth="4rem">
          <andes-timeline-item label="09:00" color="success">Doors opened and the first visitors were registered at reception</andes-timeline-item>
          <andes-timeline-item label="11:30">Keynote in the main room</andes-timeline-item>
          <andes-timeline-item label="16:10" color="neutral">Closing</andes-timeline-item>
        </andes-timeline>
      </div>`,
  }),
};

export const Times: Story = {
  name: 'Dates formatted by the component',
  parameters: about(
    'The time input renders a time element with a machine readable value, formatted with the locale and timeFormat of the timeline.',
  ),
  render: () => ({
    props: {
      format: { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' },
    },
    template: `
      <div style="${column}">
        <andes-timeline aria-label="Invoice activity" locale="en-US" [timeFormat]="format">
          <andes-timeline-item time="2026-10-12T09:15:00Z">Invoice 4012 issued</andes-timeline-item>
          <andes-timeline-item time="2026-10-13T14:02:00Z" color="info">Reminder sent</andes-timeline-item>
          <andes-timeline-item time="2026-10-16T08:40:00Z" color="success">Payment received</andes-timeline-item>
        </andes-timeline>
      </div>`,
  }),
};
