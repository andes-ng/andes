## Use it for

Events placed in time: a month grid, a week or a day with hours, a list and a year, with an optional column per resource. It is controlled: it reports what the user changed and never changes `events`. Every event needs an `id`, a `title` and a `start`.

## Not for

- Picking a date or a range of dates: `andes-calendar` or `andes-date-picker`.
- Rows of records that happen to have a date: `andes-table`.

## Example

```html
<andes-event-calendar
  aria-label="Studio calendar"
  view="week"
  editable
  [events]="events()"
  [(date)]="date"
  (eventCreate)="create($event)"
  (eventChange)="save($event)"
  (eventDelete)="remove($event)"
/>
```
