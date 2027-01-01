import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import {
  about,
  column,
  EVENTS,
  withDescription,
  withTimelineIcons,
} from '../../testing/timeline-story-kit';
import { AndesTimeline } from './timeline';
import { AndesTimelineItem } from './timeline-item';

const meta: Meta<AndesTimeline> = {
  title: 'Data Display/Timeline/Overview',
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
  argTypes: {
    mode: { control: 'inline-radio', options: ['start', 'end', 'alternate'] },
    orientation: {
      control: 'inline-radio',
      options: ['vertical', 'horizontal'],
    },
    connector: {
      control: 'inline-radio',
      options: ['solid', 'dashed', 'dotted'],
    },
    variant: { control: 'inline-radio', options: ['outlined', 'filled'] },
    density: { control: 'inline-radio', options: ['default', 'compact'] },
    reverse: { control: 'boolean' },
    pending: { control: 'text' },
    locale: { control: 'text' },
  },
  args: {
    mode: 'start',
    orientation: 'vertical',
    connector: 'solid',
    variant: 'outlined',
    density: 'default',
    reverse: false,
    pending: false,
  },
};

export default meta;

type Story = StoryObj<AndesTimeline>;

export const Playground: Story = {
  name: 'Playground',
  parameters: about(
    'A record of events along an axis, with every layout input available in the controls.',
  ),
  render: (args) => ({
    props: args,
    template: `
      <div style="${column}">
        <andes-timeline
          aria-label="Purchase order history"
          [mode]="mode"
          [orientation]="orientation"
          [connector]="connector"
          [variant]="variant"
          [density]="density"
          [reverse]="reverse"
          [pending]="pending"
        >${EVENTS}
        </andes-timeline>
      </div>`,
  }),
};

export const Headings: Story = {
  name: 'Entries with a heading',
  parameters: about(
    'The heading input writes a short bold line above the body of an entry.',
  ),
  render: () => ({
    template: `
      <div style="${column}">
        <andes-timeline aria-label="Release">
          <andes-timeline-item heading="Build finished" color="success">All 214 checks passed.</andes-timeline-item>
          <andes-timeline-item heading="Deployed to staging">Version 2.4 is ready to review.</andes-timeline-item>
          <andes-timeline-item heading="Production" color="neutral">Scheduled for Monday.</andes-timeline-item>
        </andes-timeline>
      </div>`,
  }),
};

export const Compact: Story = {
  name: 'Compact density',
  parameters: about(
    'The compact density shrinks the dots and the space between entries for dense side panels.',
  ),
  render: () => ({
    template: `
      <div style="${column}">
        <andes-timeline aria-label="Compact history" density="compact">${EVENTS}
        </andes-timeline>
      </div>`,
  }),
};
