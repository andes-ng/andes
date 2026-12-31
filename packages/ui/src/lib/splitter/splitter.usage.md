## Use it for

Areas side by side or stacked that the person resizes by dragging the line between them, such as a list and its detail.

## Not for

- Fixed or responsive columns: `andes-row` with `andes-col`, or `andes-flex`.
- A side panel that opens over the page: `andes-sheet`.
- Sections that open and close: `andes-accordion` or `andes-collapsible`.

## Example

```html
<andes-splitter stackBelow="560" step="20" storageKey="orders-layout">
  <andes-splitter-panel
    size="30%"
    min="140"
    max="60%"
    [snap]="[240, '50%']"
    collapsible
  >
    Orders
  </andes-splitter-panel>
  <andes-splitter-panel min="200"> Order detail </andes-splitter-panel>
</andes-splitter>
```

## Sizes

- A double click on a handle puts every pane back to its declared size and opens the collapsed ones, like `reset()`.
- An arrow key moves a handle by `step` pixels (10 by default); with Shift, five times as far.
- `snap` lists sizes, in pixels or shares, that hold a drag within 10px of them. The keyboard is not affected.
- `stackBelow` stacks the panes while the splitter itself is narrower than that many pixels. Give the splitter a height for the stacked panes to share.

## Motion

Panes slide only when they fold or unfold from a handle button or from code. Dragging and keyboard moves are immediate, and reduced motion turns the slide off.
