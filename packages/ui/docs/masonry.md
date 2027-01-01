# masonry

## Use it for

A wall of cards or pictures of different heights, packed into columns without the holes a row layout leaves: notes,
dashboard panels, galleries, search results with summaries of uneven length.

## Not for

- Records to compare, sort or filter by several fields: `andes-table`.
- One slide at a time: `andes-carousel`.
- Cards of one height, or rows that must line up: `andes-card` inside your own CSS grid.

## Import

```ts
import { AndesMasonry, AndesMasonryItem } from '@andes-ng/ui';
```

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

## API

### `AndesMasonry`

Selector: `andes-masonry`

Packs items of different heights into columns, always placing the next item into the
shortest column. Items keep their source order in the DOM (screen readers and the tab order
read them in that order); only their visual position is computed.

The host should not have padding. Without JavaScript (server rendering, before the first
measurement) the items flow through CSS columns instead.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `columns` | input | `AndesMasonryResponsive<number>` | `3` | Number of columns, or a map by breakpoint (`xs` 0, `sm` 576, `md` 768, `lg` 992, `xl` 1200, `xxl` 1600). |
| `minColumnWidth` | input | `number \| undefined` | `undefined` | Narrowest a column may get, in pixels. When set, the number of columns follows the width of the masonry itself instead of the viewport, and `columns` is ignored. |
| `gutter` | input | `AndesMasonryResponsive<AndesMasonryGutter>` | `16` | Space between items in pixels: one number, `[horizontal, vertical]`, or a map by breakpoint. |
| `items` | input | `AndesMasonryItemConfig<unknown>[]` | `[]` | Data-driven items, rendered with `itemTemplate`. |
| `itemTemplate` | input | `TemplateRef<AndesMasonryItemContext<unknown>> \| undefined` | `undefined` | — |
| `fresh` | input | `boolean` | `false` | Stable placement (the default) keeps every item in the column it was first given, so appending or resizing items never makes the rest jump. `fresh` re-packs everything from scratch on every pass. |
| `sequential` | input | `boolean` | `false` | Deals the columns left to right in source order instead of filling the shortest one, so the order on screen is the order a keyboard or screen reader follows. Columns end up less even. |
| `layoutChanged` | output | `AndesMasonryLayoutItem[]` | — | Emits the column of every data-driven item whenever any of them moves to another one. |

Content slots: `default`

### `AndesMasonryItem`

Selector: `andes-masonry-item`

An item projected into an `andes-masonry`. The element itself is what gets positioned, so it
stays in source order in the DOM.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `itemKey` | input | `string \| number \| undefined` | `undefined` | Identity for stable placement; defaults to the element itself. |
| `column` | input | `number \| undefined` | `undefined` | Pins the item to a column (0-based). |
| `span` | input | `number \| undefined` | `undefined` | Columns the item covers, one by default; never more than the masonry has. |
| `height` | input | `number \| undefined` | `undefined` | Estimated height in pixels, used until the item can be measured. |

Content slots: `default`

## Types

```ts
type AndesMasonryBreakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';

type AndesMasonryGutter = number | [number, number];

interface AndesMasonryItemConfig<T = unknown> {
  /** Stable identity: it is how an item keeps its column between layouts. */
  key: string | number;
  /** Estimated height in pixels, used until the rendered item can be measured. */
  height?: number;
  /** Pins the item to a column (0-based). */
  column?: number;
  /** Columns the item covers, one by default; never more than the masonry has. */
  span?: number;
  /** Anything the `itemTemplate` needs to render the item. */
  data?: T;
}

interface AndesMasonryItemContext<T = unknown> {
  $implicit: AndesMasonryItemConfig<T>;
  index: number;
}

interface AndesMasonryLayoutItem {
  key: string | number;
  column: number;
}

type AndesMasonryResponsive<T> =
  T | Partial<Record<AndesMasonryBreakpoint, T>>;
```

## Tokens it reads

`--andes-masonry-columns-lg`, `--andes-masonry-columns-md`, `--andes-masonry-columns-sm`, `--andes-masonry-columns-xl`, `--andes-masonry-columns-xs`, `--andes-masonry-columns-xxl`, `--andes-masonry-gutter-x-lg`, `--andes-masonry-gutter-x-md`, `--andes-masonry-gutter-x-sm`, `--andes-masonry-gutter-x-xl`, `--andes-masonry-gutter-x-xs`, `--andes-masonry-gutter-x-xxl`, `--andes-masonry-gutter-y`, `--andes-masonry-gutter-y-lg`, `--andes-masonry-gutter-y-md`, `--andes-masonry-gutter-y-sm`, `--andes-masonry-gutter-y-xl`, `--andes-masonry-gutter-y-xs`, `--andes-masonry-gutter-y-xxl`, `--andes-masonry-min-column-width`, `--andes-px-16`
