## Use it for

A wall of cards or pictures of different heights, packed into columns without the holes a row layout leaves: notes,
dashboard panels, galleries, search results with summaries of uneven length.

## Not for

- Records to compare, sort or filter by several fields: `andes-table`.
- One slide at a time: `andes-carousel`.
- Cards of one height, or rows that must line up: `andes-card` inside your own CSS grid.

## Example

```html
<andes-masonry
  aria-label="Open orders"
  [minColumnWidth]="240"
  [gutter]="[16, 12]"
>
  <andes-masonry-item [span]="2">Month closing</andes-masonry-item>
  <andes-masonry-item itemKey="10482">Order 10482</andes-masonry-item>
  <andes-masonry-item [column]="0">Order 10483</andes-masonry-item>
</andes-masonry>
```

For data, bind `items` and `itemTemplate`; each entry takes `key`, and optionally `column`, `span`, `height` and `data`.

## Options

- Columns: `columns` (a number or a map by viewport breakpoint) or `minColumnWidth` to follow the width of the masonry.
- Space: `gutter` as one number, `[horizontal, vertical]` or a map by breakpoint.
- Order: the shortest column by default; `sequential` deals left to right, so the screen matches the keyboard order.
- Stability: a card keeps its column between layouts; `fresh` packs them again on every change.
- `layoutChanged` reports the column of each data-driven item, to save an arrangement and restore it with `column`.
- Before the first measurement, and on the server, the cards flow in CSS columns one column wide, whatever their `span`.
