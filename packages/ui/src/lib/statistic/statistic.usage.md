## Use it for

A formatted number with its title, unit and trend. `andes-countdown` shows the time left until a moment, or the time elapsed since it.

## Not for

- Many records with several figures each, compared by column: `andes-table`.
- A share of a task that is done: `andes-progress`.

## Example

```html
<andes-statistic
  title="Revenue"
  [value]="revenue"
  [precision]="2"
  prefix="$"
  trend="up"
/>
<andes-countdown
  title="Offer ends in"
  [value]="deadline"
  format="HH:mm:ss"
  (finish)="close()"
/>
```
