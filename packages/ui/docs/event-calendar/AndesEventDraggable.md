# event-calendar: AndesEventDraggable

### `AndesEventDraggable`

Selector: `[andesEventDraggable]`

Makes any element a source of calendar events: drag it onto an `andes-event-calendar` with
`droppable`, or focus it, press Enter to pick it up, move to a day or a slot of the calendar
with the arrow keys and press Enter again (Escape puts it down).

```html
<div [andesEventDraggable]="{ title: 'Review', duration: 90, color: 'teal' }">Review</div>
<andes-button [andesEventDraggable]="{ title: 'Call', duration: 30 }">Call</andes-button>
```

A `div` or `span` gets a tab stop and the button role; give it a visible `:focus-visible` style.
A button, a link or an `andes-button` keeps its own tab stop and focus ring.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `andesEventDraggable` | input | `AndesExternalEvent` | `required` | The event this element stands for. |

## Types

```ts
type AndesCalendarConstraint = string | AndesCalendarHours;

interface AndesCalendarEvent {
  readonly id: string;
  readonly title: string;
  readonly start: Date | string | number;
  /**
   * Exclusive end. Left out, a timed event lasts one slot and an all-day event one day. For an
   * all-day event the end is rounded up to a whole day.
   */
  readonly end?: Date | string | number | undefined;
  readonly allDay?: boolean | undefined;
  /** A palette hue (`teal`) or any CSS color. */
  readonly color?: string | undefined;
  /** The resource the event belongs to; with `resources`, it picks the column. */
  readonly resourceId?: string | undefined;
  /** A disabled event is shown but cannot be moved, resized or edited. */
  readonly disabled?: boolean | undefined;
  /**
   * `background` draws the event as a tinted band under the regular events (a holiday, a closed
   * range, an availability), `inverse-background` shades everything around it. Background events
   * are never moved, resized, focused or listed.
   */
  readonly display?: 'auto' | 'background' | 'inverse-background' | undefined;
  /**
   * Where the event may be moved or resized to: `'businessHours'`, the `id` of a background event
   * (it must stay inside it), or a range of hours.
   */
  readonly constraint?: AndesCalendarConstraint | undefined;
  /** `false` keeps this event from being moved, resized or edited, even in an editable calendar. */
  readonly editable?: boolean | undefined;
  /** `false` keeps this event from being moved (it may still be resized). */
  readonly startEditable?: boolean | undefined;
  /** `false` keeps this event from being resized (it may still be moved). */
  readonly durationEditable?: boolean | undefined;
  /** `false` keeps other events from being dropped over this one, and this one from being dropped over others. */
  readonly overlap?: boolean | undefined;
  /** Repeats the event. Expanded for the visible window only; never stored. */
  readonly recurrence?: AndesRecurrenceRule | undefined;
  /** Anything the application wants back in a template or an output. */
  readonly data?: unknown | undefined;
}

interface AndesCalendarHours {
  /** `HH:MM`. */
  readonly from: string;
  /** `HH:MM`; `24:00` is the end of the day. */
  readonly to: string;
  readonly days?: readonly number[];
}

interface AndesExternalEvent {
  readonly id?: string;
  readonly title: string;
  /** Minutes, or `HH:MM`. Left out, the calendar uses one hour (all-day drops take one day). */
  readonly duration?: number | string;
  /** Force an all-day event (`true`) or a timed one (`false`); left out, the place it lands decides. */
  readonly allDay?: boolean;
  /** A palette hue or any CSS color. */
  readonly color?: string;
  /** Lands in this resource; left out, the column it is dropped on decides. */
  readonly resourceId?: string;
  /** Where the event may be put, as `AndesCalendarEvent.constraint`. */
  readonly constraint?: AndesCalendarConstraint;
  /** `false` keeps it from being put over other events. */
  readonly overlap?: boolean;
  /** Anything the application wants back. */
  readonly data?: unknown;
}
```
