## Use it for

A bounded surface that groups the content and actions of one subject, with an optional header, tabs and loading state. The whole card can be a link (`href`), a button (`clickable`), a toggle (`selectable`) or `collapsible`. Name an actionable card with `andes-card-title` or `actionLabel`.

## Not for

- Uniform rows of a collection: `andes-table`.
- Content that floats over the page next to its trigger: `andes-popover`.

## Example

```html
<andes-card>
  <andes-card-header>
    <andes-card-title>Monthly close</andes-card-title>
    <andes-card-description>Pending tasks for March.</andes-card-description>
  </andes-card-header>
  <andes-card-content>
    <p>Three reconciliations are still open.</p>
  </andes-card-content>
  <andes-card-footer>
    <andes-button (click)="review()">Review</andes-button>
  </andes-card-footer>
</andes-card>
```
