import { signal } from '@angular/core';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import {
  about,
  actions,
  column,
  detail,
  withDescription,
  withTimelineIcons,
} from '../../testing/timeline-story-kit';
import { AndesButton } from '../button';
import {
  AndesCollapsible,
  AndesCollapsibleContent,
  AndesCollapsibleTrigger,
} from '../collapsible';
import { AndesTag } from '../tag';
import { AndesTimeline } from './timeline';
import { AndesTimelineItem } from './timeline-item';

const meta: Meta<AndesTimeline> = {
  title: 'Data Display/Timeline/Content and actions',
  component: AndesTimeline,
  tags: ['autodocs'],
  decorators: [
    withDescription,
    withTimelineIcons,
    moduleMetadata({
      imports: [
        AndesTimeline,
        AndesTimelineItem,
        AndesButton,
        AndesCollapsible,
        AndesCollapsibleContent,
        AndesCollapsibleTrigger,
        AndesTag,
      ],
    }),
  ],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesTimeline>;

export const RichContent: Story = {
  name: 'Rich content',
  parameters: about(
    'The body of an entry takes any markup, such as a tag beside the heading and a paragraph under it.',
  ),
  render: () => ({
    template: `
      <div style="${column}">
        <andes-timeline aria-label="Document revisions" labelWidth="3rem">
          <andes-timeline-item heading="Initial draft" label="v1.0" color="success">
            <andes-tag color="success">Published</andes-tag>
            <p style="${detail}">Covers scope, budget and the calendar of the first phase.</p>
          </andes-timeline-item>
          <andes-timeline-item heading="Budget revision" label="v2.0" color="warning">
            <andes-tag color="warning">Awaiting sign-off</andes-tag>
            <p style="${detail}">Clauses 4 and 9 reworded after the purchasing review.</p>
          </andes-timeline-item>
        </andes-timeline>
      </div>`,
  }),
};

export const Actions: Story = {
  name: 'Actions on an entry',
  parameters: about(
    'Buttons go in the body, in a wrapping row with a gap so they never touch.',
  ),
  render: () => ({
    template: `
      <div style="${column}">
        <andes-timeline aria-label="Requests">
          <andes-timeline-item heading="Leave request" icon="lucideUser" color="info">
            Marco asks for 3 days in December.
            <div style="${actions}">
              <andes-button size="sm">Approve</andes-button>
              <andes-button size="sm" variant="outline">Reject</andes-button>
              <andes-button size="sm" variant="ghost">Open request</andes-button>
            </div>
          </andes-timeline-item>
          <andes-timeline-item color="success">Payslip sent</andes-timeline-item>
        </andes-timeline>
      </div>`,
  }),
};

export const Details: Story = {
  name: 'Details that unfold',
  parameters: about(
    'A collapsible inside an entry keeps long detail out of the way until asked for.',
  ),
  render: () => ({
    template: `
      <div style="${column}">
        <andes-timeline aria-label="Deployments">
          <andes-timeline-item heading="Deploy 128 failed" icon="lucideCircleX" color="danger">
            <andes-collapsible>
              <andes-button size="sm" variant="outline" andesCollapsibleTrigger>Show log</andes-button>
              <andes-collapsible-content>
                <p style="${detail}">Health check timed out after 60 seconds in region 2.</p>
              </andes-collapsible-content>
            </andes-collapsible>
          </andes-timeline-item>
          <andes-timeline-item heading="Deploy 127" icon="lucideCircleCheck" color="success">Healthy in both regions.</andes-timeline-item>
        </andes-timeline>
      </div>`,
  }),
};

export const GroupedByDay: Story = {
  name: 'Grouped by day',
  parameters: about(
    'One timeline per day under its own title groups a long feed without losing the list semantics.',
  ),
  render: () => ({
    template: `
      <div style="${column} display: grid; gap: 1.5rem;">
        @for (day of days; track day.title) {
          <section>
            <p style="margin: 0 0 0.75rem; font-weight: var(--andes-font-weight-semibold); font-family: var(--andes-font-family), sans-serif;">{{ day.title }}</p>
            <andes-timeline [aria-label]="day.title" density="compact">
              @for (event of day.events; track event) {
                <andes-timeline-item>{{ event }}</andes-timeline-item>
              }
            </andes-timeline>
          </section>
        }
      </div>`,
    props: {
      days: [
        { title: 'Today', events: ['Invoice 4012 paid', 'Supplier added'] },
        { title: 'Yesterday', events: ['Order 88 received'] },
      ],
    },
  }),
};

export const LoadMore: Story = {
  name: 'Load older entries',
  parameters: about(
    'A button under the timeline appends older entries, so a long record loads a page at a time.',
  ),
  render: () => {
    const all = [
      'Ticket closed',
      'Fix verified',
      'Fix deployed',
      'Cause found',
      'Ticket assigned',
      'Ticket opened',
    ];
    const count = signal(3);
    return {
      props: {
        all,
        count,
        more: () => count.update((value) => value + 3),
      },
      template: `
        <div style="${column}">
          <andes-timeline aria-label="Ticket history">
            @for (event of all.slice(0, count()); track event) {
              <andes-timeline-item>{{ event }}</andes-timeline-item>
            }
          </andes-timeline>
          @if (count() < all.length) {
            <div style="${actions}">
              <andes-button variant="outline" size="sm" (click)="more()">Show older</andes-button>
            </div>
          }
        </div>`,
    };
  },
};
