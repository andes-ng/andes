import { NgIcon } from '@ng-icons/core';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import {
  about,
  column,
  detail,
  grid,
  withDescription,
  withTimelineIcons,
} from '../../testing/timeline-story-kit';
import { AndesAvatar, AndesAvatarFallback } from '../avatar';
import { AndesTimeline } from './timeline';
import { AndesTimelineItem } from './timeline-item';

const meta: Meta<AndesTimeline> = {
  title: 'Data Display/Timeline/Markers and status',
  component: AndesTimeline,
  tags: ['autodocs'],
  decorators: [
    withDescription,
    withTimelineIcons,
    moduleMetadata({
      imports: [
        AndesTimeline,
        AndesTimelineItem,
        AndesAvatar,
        AndesAvatarFallback,
        NgIcon,
      ],
    }),
  ],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesTimeline>;

export const Colors: Story = {
  name: 'Colours',
  parameters: about(
    'The color input takes one of the six named colours backed by theme tokens, or any CSS colour, on outlined or filled dots.',
  ),
  render: () => ({
    template: `
      ${grid(
        '16rem',
        ...['outlined', 'filled'].map((variant): [string, string] => [
          variant,
          `<andes-timeline aria-label="Colours ${variant}" variant="${variant}">
          <andes-timeline-item>Primary (default)</andes-timeline-item>
          <andes-timeline-item color="success">Success</andes-timeline-item>
          <andes-timeline-item color="warning">Warning</andes-timeline-item>
          <andes-timeline-item color="danger">Danger</andes-timeline-item>
          <andes-timeline-item color="info">Info</andes-timeline-item>
          <andes-timeline-item color="neutral">Neutral</andes-timeline-item>
          <andes-timeline-item color="#7c3aed">Any CSS colour: #7c3aed</andes-timeline-item>
        </andes-timeline>`,
        ]),
      )}`,
  }),
};

export const StatusIcons: Story = {
  name: 'Status icons',
  parameters: about(
    'The icon input draws a registered icon in a tinted circle, outlined or filled, and dotLabel says the status to assistive technology.',
  ),
  render: () => ({
    template: `${grid(
      '16rem',
      ...['outlined', 'filled'].map((variant): [string, string] => [
        variant,
        `<andes-timeline aria-label="Pipeline ${variant}" variant="${variant}">
          <andes-timeline-item icon="lucideCircleCheck" color="success" dotLabel="Succeeded">Build passed</andes-timeline-item>
          <andes-timeline-item icon="lucideCircleX" color="danger" dotLabel="Failed">Integration tests failed</andes-timeline-item>
          <andes-timeline-item icon="lucideCircleAlert" color="warning" dotLabel="Warning">Coverage dropped below 80%</andes-timeline-item>
          <andes-timeline-item icon="lucideClock" color="neutral" dotLabel="Waiting">Waiting for review</andes-timeline-item>
        </andes-timeline>`,
      ]),
    )}`,
  }),
};

export const CustomDot: Story = {
  name: 'Any marker from a template',
  parameters: about(
    'The dot input replaces the marker with any template, here an avatar for who did each thing.',
  ),
  render: () => ({
    template: `
      <div style="${column}">
        <andes-timeline aria-label="Support ticket">
          <andes-timeline-item [dot]="lucia">Lucia Paredes wrote in</andes-timeline-item>
          <andes-timeline-item [dot]="marco">Marco Rojas took the ticket</andes-timeline-item>
          <andes-timeline-item [dot]="mail" color="info">A reply was sent by email</andes-timeline-item>
        </andes-timeline>
      </div>
      <ng-template #lucia><andes-avatar [size]="24" aria-hidden="true"><andes-avatar-fallback>LP</andes-avatar-fallback></andes-avatar></ng-template>
      <ng-template #marco><andes-avatar [size]="24" aria-hidden="true"><andes-avatar-fallback>MR</andes-avatar-fallback></andes-avatar></ng-template>
      <ng-template #mail><ng-icon name="lucideMail" aria-hidden="true" /></ng-template>`,
  }),
};

export const Connectors: Story = {
  name: 'Line styles',
  parameters: about(
    'The connector input draws the line solid, dashed or dotted, for the whole timeline or for the stretch after one entry.',
  ),
  render: () => ({
    template: `
      <div style="${column}">
        <andes-timeline aria-label="Plan" connector="dashed">
          <andes-timeline-item color="success" connector="solid" heading="Design signed off">
            <p style="${detail}">Solid line: this stretch is finished.</p>
            <p style="${detail}">Owner: Lucia Paredes.</p>
          </andes-timeline-item>
          <andes-timeline-item  heading="Build">
            <p style="${detail}">Dashed line, taken from the timeline: dates still open.</p>
            <p style="${detail}">Owner: Lucia Paredes.</p>
          </andes-timeline-item>
          <andes-timeline-item color="neutral" connector="dotted" heading="Pilot">
            <p style="${detail}">Dotted line: not confirmed yet.</p>
            <p style="${detail}">Owner: Lucia Paredes.</p>
          </andes-timeline-item>
          <andes-timeline-item color="neutral" heading="Rollout">
            <p style="${detail}">Last entry, so no line follows.</p>
            <p style="${detail}">Owner: Lucia Paredes.</p>
          </andes-timeline-item>
        </andes-timeline>
      </div>`,
  }),
};
