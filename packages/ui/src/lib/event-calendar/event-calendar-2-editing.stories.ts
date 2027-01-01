import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  base,
  caption,
  eventStore,
  mono,
  sampleEvents,
  stage,
  TODAY,
  withDescription,
  withEventCalendarKit,
} from '../../testing/event-calendar-story-kit';
import { AndesEventCalendar } from './event-calendar';

const meta: Meta<AndesEventCalendar> = {
  title: 'Data Display/Event Calendar/Editing',
  component: AndesEventCalendar,
  decorators: [withDescription, withEventCalendarKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesEventCalendar>;

/** What the calendar reported, printed under the example. */
const logLines = `<div style="margin-block-start: 0.75rem;">
  <div style="${caption}">What the calendar reported</div>
  @for (line of log(); track $index) { <div style="${mono}">{{ line }}</div> } @empty { <div style="${mono}">Nothing yet.</div> }
</div>`;

const editable = (view: string, extra = '') => ({
  props: { ...eventStore(), today: TODAY, date: TODAY },
  template: `<div style="${stage}">
    <andes-event-calendar aria-label="Studio calendar" [events]="events()" [(date)]="date" view="${view}" [editable]="true" ${base} ${extra}
      (eventChange)="onChange($event)" (eventCreate)="onCreate($event)" (eventDelete)="onDelete($event)" (slotSelect)="note('selected ' + $event.start.toDateString())" />
    ${logLines}
  </div>`,
});

/** Drag over empty slots to create. */
export const CreateByDragging: Story = {
  parameters: about(
    'In an editable calendar, drag over empty slots of a column (or days of the month): a block follows the pointer with its range and length, and on release it stays as a draft you can move and resize, with a quick popover to name it. slotSelect reports the range. Double-click an empty slot for a single one.',
  ),
  render: () => editable('week'),
};

/** The "Add event" button of the toolbar. */
export const AddEventButton: Story = {
  parameters: about(
    'An editable calendar has a primary "Add event" button first in its toolbar. It puts a draft on the next free hour of the day shown, opens its quick popover and reports slotSelect; showAddEvent="false" hides it.',
  ),
  render: () => editable('day'),
};

/** Drag to move, drag the edge to resize. */
export const MoveAndResize: Story = {
  parameters: about(
    'Drag an event to move it, in time or to another day, and drag its bottom edge to change its length. The calendar reports each change in eventChange; the story stores it, because the calendar never changes the events itself.',
  ),
  render: () => editable('week'),
};

/** The month grid, editable. */
export const MonthEditing: Story = {
  parameters: about(
    'In the month, drag across days: a bar shows the range, and on release it stays as a draft with its quick popover. Drag a bar to move it and drag its end to make it longer or shorter. A one-line event moves to another day and keeps its time.',
  ),
  render: () => editable('month'),
};

/** The editor dialog. */
export const EditorDialog: Story = {
  parameters: about(
    'The editor is an Andes dialog: a title, the start and end side by side, a color picker with the palette as swatches (the default color is always shown), a resource and the repeat rule with a card that sums the series up. Open an event and choose Edit, or choose More options in the quick popover of a draft.',
  ),
  render: () => editable('week', `[resources]="[]"`),
};

/** The draft and its quick popover. */
export const DraftWithQuickPopover: Story = {
  parameters: about(
    'Releasing a drag leaves a draft block that moves and resizes like an event; its popover asks for the title, time, color and resource. Enter saves (eventCreate), Escape or a click outside discards it (draftDiscard), More options opens the full editor.',
  ),
  render: () => editable('week', `[resources]="[]"`),
};

/** The previous behaviour: the dialog right away. */
export const DialogMode: Story = {
  parameters: about(
    'createMode="dialog" skips the draft: choosing a range opens the editor dialog at once, filled with that range.',
  ),
  render: () => editable('week', `createMode="dialog"`),
};

/** Details in a popover. */
export const DetailsPopover: Story = {
  parameters: about(
    'Clicking an event opens its details in a popover anchored to it: when, who, and the repeat. In an editable calendar it carries Edit and Delete.',
  ),
  render: () => ({
    props: { events: sampleEvents(), today: TODAY, date: TODAY },
    template: `<div style="${stage}"><andes-event-calendar aria-label="Studio calendar" [events]="events" [(date)]="date" view="month" ${base} /></div>`,
  }),
};

/** No details, no editor: only the outputs. */
export const OutputsOnly: Story = {
  parameters: about(
    'detail="none" and editor="none" turn the popover and the dialog off: the calendar only draws and reports, and the application opens its own screens from eventClick and slotSelect.',
  ),
  render: () => ({
    props: { ...eventStore(), today: TODAY, date: TODAY },
    template: `<div style="${stage}">
      <andes-event-calendar aria-label="Studio calendar" [events]="events()" [(date)]="date" view="week" [editable]="true" detail="none" editor="none" ${base}
        (eventClick)="note('click: ' + $event.event.title)" (slotSelect)="note('slot: ' + $event.start.toLocaleString('en-US') + ' to ' + $event.end.toLocaleString('en-US'))" (eventChange)="onChange($event)" />
      ${logLines}
    </div>`,
  }),
};

/** A calendar that cannot be changed. */
export const ReadOnly: Story = {
  parameters: about(
    'Without editable the calendar draws, navigates and opens details, but nothing can be created, moved or resized, and the handles are not drawn.',
  ),
  render: () => ({
    props: { events: sampleEvents(), today: TODAY, date: TODAY },
    template: `<div style="${stage}"><andes-event-calendar aria-label="Studio calendar" [events]="events" [(date)]="date" view="week" ${base} /></div>`,
  }),
};

/** Events that cannot move. */
export const DisabledEvents: Story = {
  parameters: about(
    'An event with disabled: true is drawn dimmer and cannot be moved, resized, edited or deleted, while the rest of the calendar stays editable.',
  ),
  render: () => ({
    props: {
      ...eventStore(
        sampleEvents().map((event) =>
          ['review', 'lunch', 'launch'].includes(event.id)
            ? { ...event, disabled: true }
            : event,
        ),
      ),
      today: TODAY,
      date: TODAY,
    },
    template: `<div style="${stage}">
      <andes-event-calendar aria-label="Studio calendar" [events]="events()" [(date)]="date" view="week" [editable]="true" ${base} (eventChange)="onChange($event)" (eventCreate)="onCreate($event)" (eventDelete)="onDelete($event)" />
    </div>`,
  }),
};
