# event-calendar: AndesEventCalendarEditor

### `AndesEventCalendarEditor`

Selector: `andes-event-calendar-editor`

The form inside the event calendar's dialog: a title, the start and end (dates only for an
all-day event), a color, a resource and the repeat rule. It writes nothing itself; `saved`
carries the draft, `deleted` and `cancelled` say what the user chose.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `draft` | input | `AndesEventCalendarDraft` | `required` | — |
| `resources` | input | `readonly AndesCalendarResource[]` | `[]` | — |
| `deletable` | input | `boolean` | `false` | — |
| `locale` | input | `string \| undefined` | `undefined` | — |
| `weekStart` | input | `number \| undefined` | `undefined` | — |
| `labels` | input | `AndesEventCalendarLabels` | `ANDES_EVENT_CALENDAR_LABELS` | — |
| `saved` | output | `AndesEventCalendarDraft` | — | The draft the user confirmed. |
| `deleted` | output | `void` | — | — |
| `cancelled` | output | `void` | — | — |

## Types

```ts
interface AndesCalendarResource {
  readonly id: string;
  readonly label: string;
  /** A palette hue (`teal`) or any CSS color: the resource's own events default to it. */
  readonly color?: string;
  readonly disabled?: boolean;
  /** Anything the application wants back in a template or an output. */
  readonly data?: unknown;
}

interface AndesEventCalendarDraft {
  readonly id: string | null;
  readonly title: string;
  readonly start: Date;
  readonly end: Date;
  readonly allDay: boolean;
  readonly color: string | null;
  readonly resourceId: string | null;
  readonly recurrence: AndesRecurrenceRule | null;
}

interface AndesEventCalendarLabels {
  readonly today: string;
  /** The primary button of the toolbar of an editable calendar. */
  readonly addEvent: string;
  /** The week-number chip: "W 12". */
  readonly weekNumber: (week: number) => string;
  /** The accessible name of the week-number chip: "Week 12". */
  readonly weekLabel: (week: number) => string;
  /** The button of the "+N more" popover that opens the day. */
  readonly openDay: string;
  readonly previous: AndesEventCalendarViewWords;
  readonly next: AndesEventCalendarViewWords;
  readonly views: AndesEventCalendarViewWords;
  /** The name of the few-days view in the switcher: "2-Day". */
  readonly dayCount: (count: number) => string;
  /** The words of the repeat control in the editor (see `AndesRecurrencePickerLabels`), written by the same `labels`. */
  readonly recurrence?: Partial<AndesRecurrencePickerLabels>;
  readonly viewSwitch: string;
  readonly toolbar: string;
  readonly allDay: string;
  /** The list's time column on the last day of an event that goes on past midnight: "until 2:00 AM". */
  readonly until: (time: string) => string;
  readonly moreEvents: (count: number) => string;
  readonly noEvents: string;
  readonly untitled: string;
  readonly resourceColumn: string;
  /** The accessible name of an event: title, when, and the resource. */
  readonly eventLabel: (
    title: string,
    when: string,
    resource: string | null,
    recurring: boolean,
  ) => string;
  readonly dayLabel: (date: string, count: number) => string;
  readonly slotLabel: (date: string) => string;
  readonly gridLabel: (view: string, title: string) => string;
  readonly repeats: string;
  readonly detail: string;
  readonly edit: string;
  readonly delete: string;
  readonly close: string;
  readonly newEvent: string;
  readonly editEvent: string;
  readonly save: string;
  readonly cancel: string;
  readonly fieldTitle: string;
  readonly fieldStart: string;
  readonly fieldEnd: string;
  readonly fieldAllDay: string;
  readonly fieldColor: string;
  readonly fieldResource: string;
  readonly fieldRepeat: string;
  readonly noResource: string;
  readonly noColor: string;
  readonly endBeforeStart: string;
  readonly titleRequired: string;
  /** Live announcements. */
  readonly moved: (title: string, when: string) => string;
  readonly resized: (title: string, when: string) => string;
  readonly selected: (when: string) => string;
  readonly moveHint: string;
  /** The link of the quick popover that opens the whole editor. */
  readonly moreOptions: string;
  /** Context menu: open the details of an event. */
  readonly openDetails: string;
  readonly duplicate: string;
  readonly copy: string;
  readonly paste: string;
  readonly changeColor: string;
  readonly viewDay: string;
  readonly viewWeek: string;
  readonly goToDay: string;
  readonly newEventHere: string;
  readonly newEventThisDay: string;
  readonly saveDraft: string;
  readonly discardDraft: string;
  /** The name of the context menu, spoken when it opens. */
  readonly contextMenuLabel: string;
  /** The names of the palette colors in the menu; the palette name itself for the ones left out. */
  readonly colorNames?: Readonly<Record<string, string>>;
  /** The accessible name of the draft block: "New event, Monday, March 9, 11:00 AM - 12:00 PM". */
  readonly draftLabel: (when: string, resource: string | null) => string;
}
```
