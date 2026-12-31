## Use it for

A date grid that is always visible on the page, to pick a day, a range or several dates, or to show content inside each day with a full-size layout.

## Not for

- Entering a date or a time in a form field: `andes-date-picker`.

## Example

```html
<andes-calendar
  aria-label="Delivery date"
  [(value)]="deliveryDate"
  [min]="today"
/>
```
