## Use it for

Entering a date, a date range, several dates or a time from a form field, by typing or from a panel that opens on demand. `picker` selects weeks, months, quarters or years.

## Not for

- A calendar that stays visible on the page: `andes-calendar`.

## Example

```html
<andes-date-picker aria-label="Due date" [(value)]="dueDate" />
<andes-date-picker mode="range" aria-label="Stay" [(value)]="stay" />
<andes-date-picker
  picker="month"
  aria-label="Billing month"
  [(value)]="month"
/>
```
