## Use it for

Choosing how often something repeats and when it ends. It works with `formControlName` and `ngModel`; `valueFormat` picks an object or a string value.

## Not for

- Picking a single date: `andes-date-picker`.
- A calendar of events that repeat: `andes-event-calendar`.
- Showing the repeated events on a calendar: `andes-calendar` marks dates.

## Example

```html
<andes-recurrence-picker
  aria-label="Repeat"
  [start]="startDate"
  valueFormat="string"
  [(value)]="rule"
/>
```

## Shifts and other timed series

`timeRange` adds start, end and break (`[(time)]`), `fields` adds your own fields (`[(fieldValues)]`) and `templates`
offers ready-made choices. These travel beside the value, which stays the rule. `sectioned` titles each block and
`hiddenSections` leaves blocks out. The picker captures and shows: overtime, pay and coverage are the application's.

```html
<andes-recurrence-picker
  aria-label="Shift"
  sectioned
  timeRange
  [(value)]="rule"
  [(time)]="hours"
  [fields]="fields"
  [(fieldValues)]="values"
/>
```
