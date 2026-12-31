## Use it for

Picking a number, or a range between two numbers, by dragging along a bounded scale where the approximate position matters.

## Not for

- Typing an exact figure: `andes-input-number`.
- A score in stars: `andes-rate`.
- Showing progress the person cannot change: an HTML `<progress>`.

## Example

```html
<andes-slider
  aria-label="Price"
  range
  [min]="0"
  [max]="500"
  [(value)]="priceRange"
  (valueCommit)="search($event)"
/>
```
