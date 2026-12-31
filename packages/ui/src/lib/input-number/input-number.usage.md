## Use it for

Typing or stepping a numeric value with limits, precision and formatting as a decimal, a currency or a percentage.

## Not for

- Digits that are not a quantity, such as phone or document numbers: `andes-input`.
- Picking an approximate value along a range: `andes-slider`.
- A score in stars: `andes-rate`.

## Example

```html
<andes-input-number
  aria-label="Price"
  [(value)]="price"
  [min]="0"
  [precision]="2"
  format="currency"
  currency="EUR"
/>
```
