## Use it for

A bounded surface that groups the content and actions of one subject, with an optional header, tabs and loading state.

## Not for

- Uniform rows of a collection: `andes-table`.
- Content that floats over the page next to its trigger: `andes-popover`.

## The whole card as a control

- The whole card as one destination or action: `href`, or `clickable` with `(cardClick)`. Its own buttons and links keep working on their own.
- Choosing a plan or an option: `selectable` with `selected`.
- A group of settings the reader can close: `collapsible` with `collapsed`. The toggle lives in `andes-card-header`, so a collapsible card needs one. The height animates where the browser supports `interpolate-size`, and snaps elsewhere.

Give an actionable card an `andes-card-title` or an `actionLabel` so its link or button has a name. Text under it can't be selected with the pointer, and `selectable` is ignored when `href` is set.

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
