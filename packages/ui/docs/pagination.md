# pagination

## Use it for

Moving through a long set of records one page at a time, with an optional page size changer, quick jumper and total.

## Not for

- Stages of a flow that are completed in order: `andes-steps`.
- Switching between different views of a screen: `andes-tabs`.
- Showing where a page sits in a hierarchy: `andes-breadcrumb`.

## Import

```ts
import { AndesPagination } from '@andes-ng/ui';
```

## Example

```html
<andes-pagination
  [total]="total"
  [(current)]="page"
  [(pageSize)]="pageSize"
  showSizeChanger
/>
```

## API

### `AndesPagination`

Selector: `andes-pagination`

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `current` | two-way | `number` | `1` | 1-indexed current page. Two-way bindable: `[(current)]`. |
| `pageSize` | two-way | `number` | `10` | Items per page. Two-way bindable: `[(pageSize)]`. |
| `defaultCurrent` | input | `number \| undefined` | `undefined` | The page to start on when `current` is not bound (an uncontrolled control). Applied once, when the control is created. |
| `defaultPageSize` | input | `number \| undefined` | `undefined` | The page size to start with when `pageSize` is not bound. Applied once. |
| `total` | input | `number` | `0` | Total item count. Drives the page count together with `pageSize`. |
| `totalPages` | input | `number \| undefined` | `undefined` | Explicit page count, for when the item count isn't known. Takes precedence over `total`/`pageSize` when provided. |
| `hasNextPage` | input | `boolean \| undefined` | `undefined` | Cursor mode, for a source that does not know its total: set it to whether another page follows the current one. The control then draws previous / "Page n" / next, Next is disabled while this is `false`, and `total` and `totalPages` are ignored. |
| `siblingCount` | input | `number` | `1` | Page buttons kept visible on either side of the current page. |
| `boundaryCount` | input | `number` | `1` | Page buttons kept visible at the very start and end of the range. |
| `showLessItems` | input | `boolean` | `false` | Shows one fewer sibling page on each side, and jumpers move 3 pages instead of 5. |
| `showPrevNextJumpers` | input | `boolean` | `true` | Renders collapsed ranges as buttons that jump 5 (or 3, with `showLessItems`) pages. When `false` they're a purely decorative ellipsis. |
| `showTitle` | input | `boolean` | `true` | Adds a native `title` tooltip to every item. |
| `hideOnSinglePage` | input | `boolean` | `false` | Hides the whole control when there is at most one page. |
| `disabled` | input | `boolean` | `false` | — |
| `loading` | input | `boolean` | `false` | Marks the control busy while the next page is being fetched: the current page shows a spinner, `aria-busy` is set and page changes are ignored until it is `false` again. |
| `size` | input | `AndesPaginationSize` | `'default'` | — |
| `variant` | input | `AndesPaginationVariant` | `'default'` | How the items are drawn: `default`, `outline`, `ghost` or `filled`. |
| `shape` | input | `AndesPaginationShape` | `'default'` | The corner shape of the items: `default` or `pill`. |
| `color` | input | `AndesButtonColor` | `'primary'` | The colour that marks the current page, from the library palette. The `default`, `outline` and `ghost` looks take their coloured text from the library button, which keeps 4.5:1 on the dark theme for `primary` only; the `filled` variant works with every colour. |
| `layout` | input | `AndesPaginationLayout` | `'default'` | What the control draws: the numbered pages (`default`), a `compact` previous / "Page 2 of 10" / next, or the `table` footer: "Rows per page [10]", the item range and the first / previous / next / last buttons. The table layout turns on the size changer and the first / last buttons unless `showSizeChanger` / `showFirstLast` say otherwise, and shows "from-to of total" when `showTotal` is not set. |
| `align` | input | `AndesPaginationAlign` | `'start'` | Horizontal alignment of the whole control. |
| `simple` | input | `AndesPaginationSimpleConfig` | `toSimpleConfig(false)` | Compact `‹ [current] / total ›` layout. Pass `{ readOnly: true }` to show the current page as text instead of an editable input. |
| `responsive` | input | `boolean` | `false` | Collapses to the small, simple layout on viewports narrower than 576px. |
| `showFirstLast` | input | `boolean \| undefined` | `undefined` | Adds the first-page and last-page buttons. On in the `table` layout unless set. |
| `showSizeChanger` | input | `boolean \| undefined` | `undefined` | Shows the page-size changer. Left unset, it appears automatically once `total` exceeds `totalBoundaryShowSizeChanger` (and always in the `table` layout), so short lists aren't cluttered with it. |
| `totalBoundaryShowSizeChanger` | input | `number` | `50` | — |
| `pageSizeOptions` | input | `readonly (string \| number)[]` | `[ 10, 20, 50, 100, ]` | Page sizes offered by the size changer. Numeric strings are accepted too. |
| `sizeChangerRender` | input | `TemplateRef<AndesPaginationSizeChangerContext> \| null` | `null` | Template that replaces the built-in size changer, e.g. to plug in a segmented control. Context: `AndesPaginationSizeChangerContext`. Visibility still follows `showSizeChanger` / `totalBoundaryShowSizeChanger`. |
| `showQuickJumper` | input | `boolean` | `false` | Shows a "Go to [ ]" page input. |
| `goButton` | input | `string \| boolean \| TemplateRef<void>` | `false` | Adds a confirm button to the quick jumper: `true` for the default (`jumpToConfirmLabel`), a string for a custom label, or a template for custom content. Without it, the jumper commits on Enter or blur. In editable simple mode (with `showQuickJumper` on) the button confirms the page input instead. |
| `jumperIcon` | input | `boolean` | `false` | Draws an arrow icon in the go button that `goButton` adds. |
| `showTotal` | input | `TemplateRef<AndesPaginationTotalContext> \| AndesPaginationShowTotalFn \| null` | `null` | The "x-y of z items" text: a template (context: `AndesPaginationTotalContext`) or a function `(total, range) => string` for plain text. |
| `itemRender` | input | `TemplateRef<AndesPaginationItemRenderContext> \| null` | `null` | Template that replaces the content of page/prev/next/first/last/jumper items. |
| `prevText` | input | `string` | `''` | Text drawn on the Previous button next to its chevron (or instead of it, with `showNavIcons` off): "Previous". Empty draws the chevron alone. |
| `nextText` | input | `string` | `''` | Text drawn on the Next button next to its chevron: "Next". |
| `showNavIcons` | input | `boolean` | `true` | Keeps the chevrons on Previous and Next when `prevText` / `nextText` are set. |
| `linkFor` | input | `((page: number) => string \| null) \| null` | `null` | A function that returns the address of a page, so the items render as links (`<a href>`) that open in a new tab with the usual modifier keys. A plain click still updates the control and emits `pageChange`, so the app can route to the page. Return `null` to leave a page without a link. |
| `classNames` | input | `Partial<Record<AndesPaginationPart, string>> \| ((state: AndesPaginationState) => Partial<Record<AndesPaginationPart, string>>) \| null` | `null` | Extra class names for the parts of the control: an object, or a function of its state. |
| `styles` | input | `Partial<Record<AndesPaginationPart, Record<string, string \| number>>> \| ((state: AndesPaginationState) => Partial<Record<AndesPaginationPart, Record<string, string \| number>>>) \| null` | `null` | Inline styles for the parts of the control: an object, or a function of its state. |
| `aria-label` | input | `string` | `'Pagination'` | — |
| `previousLabel` | input | `string` | `'Previous page'` | — |
| `nextLabel` | input | `string` | `'Next page'` | — |
| `firstLabel` | input | `string` | `'First page'` | — |
| `lastLabel` | input | `string` | `'Last page'` | — |
| `pageLabel` | input | `string` | `'Page'` | Prefix of each page button's accessible name: "Page 3". |
| `jumpPrevLabel` | input | `string` | `'Previous {count} pages'` | `{count}` is replaced by the jump distance. |
| `jumpNextLabel` | input | `string` | `'Next {count} pages'` | `{count}` is replaced by the jump distance. |
| `itemsPerPageLabel` | input | `string` | `'/ page'` | Suffix of each size-changer option: "10 / page". |
| `pageSizeLabel` | input | `string` | `'Items per page'` | Accessible name of the size changer. |
| `rowsPerPageLabel` | input | `string` | `'Rows per page'` | The text before the size changer in the `table` layout: "Rows per page". |
| `jumpToLabel` | input | `string` | `'Go to'` | — |
| `jumpToConfirmLabel` | input | `string` | `'Go'` | — |
| `jumpToSuffixLabel` | input | `string` | `''` | Text after the quick jumper's input, for languages that wrap the number ("Go to [ ] page"). Empty by default. |
| `currentPageLabel` | input | `string` | `'Current page'` | Accessible name of the simple-mode page input. |
| `statusLabel` | input | `string` | `'Page {page} of {pages}'` | The status text: `{page}` and `{pages}`. Drawn by `compact`, announced on every change. |
| `rangeLabel` | input | `string` | `'{from}-{to} of {total}'` | The item range: `{from}`, `{to}` and `{total}`. Drawn by `table`, announced on every change. |
| `pageChange` | output | `AndesPaginationChange` | — | Emits `{ page, pageSize }` whenever either changes through the UI. |
| `showSizeChange` | output | `AndesPaginationSizeChange` | — | Emits `{ current, pageSize }` when the size changer picks a new size. |

## Types

```ts
type AndesPaginationAlign = 'start' | 'center' | 'end';

interface AndesPaginationChange {
  page: number;
  pageSize: number;
}

interface AndesPaginationItemRenderContext {
  /** The page the control navigates to. */
  $implicit: number;
  page: number;
  type: AndesPaginationItemType;
  /**
   * The default content. Render it with
   * `*ngTemplateOutlet="originalElement; context: { $implicit: page, type }"`.
   */
  originalElement: TemplateRef<AndesPaginationOriginalItemContext>;
}

type AndesPaginationItemType =
  'page' | 'prev' | 'next' | 'first' | 'last' | 'jump-prev' | 'jump-next';

type AndesPaginationLayout = 'default' | 'compact' | 'table';

interface AndesPaginationOriginalItemContext {
  $implicit: number;
  type: AndesPaginationItemType;
}

type AndesPaginationPart =
  | 'root'
  | 'list'
  | 'item'
  | 'activeItem'
  | 'prev'
  | 'next'
  | 'first'
  | 'last'
  | 'jump'
  | 'options'
  | 'sizeChanger'
  | 'jumper'
  | 'total';

type AndesPaginationShape = 'default' | 'pill';

type AndesPaginationShowTotalFn = (
  total: number,
  range: [number, number],
) => string;

interface AndesPaginationSimpleConfig {
  enabled: boolean;
  readOnly: boolean;
}

type AndesPaginationSize = 'small' | 'default' | 'medium' | 'large';

interface AndesPaginationSizeChange {
  current: number;
  pageSize: number;
}

interface AndesPaginationSizeChangerContext {
  /** The current page size. */
  $implicit: number;
  pageSize: number;
  /** The sorted page-size options, including the current size. */
  options: readonly number[];
  disabled: boolean;
  /** The resolved size of the pagination, so the control can match its height. */
  size: 'small' | 'default' | 'large';
  /** Accessible name for the control (`pageSizeLabel`, or `rowsPerPageLabel` in the table layout). */
  label: string;
  /** Suffix shown after each option (`itemsPerPageLabel`). */
  itemsPerPageLabel: string;
  change: (pageSize: number) => void;
}

interface AndesPaginationState {
  current: number;
  pageSize: number;
  total: number;
  totalPages: number;
  size: 'small' | 'default' | 'large';
  variant: AndesPaginationVariant;
  shape: AndesPaginationShape;
  layout: AndesPaginationLayout;
  disabled: boolean;
  loading: boolean;
  simple: boolean;
}

interface AndesPaginationTotalContext {
  /** Total item count. */
  $implicit: number;
  total: number;
  /** 1-indexed `[from, to]` item range of the current page (`[0, 0]` when empty). */
  range: [number, number];
}

type AndesPaginationVariant = 'default' | 'outline' | 'ghost' | 'filled';
```

## Tokens it reads

`--andes-button-color`, `--andes-color-foreground`, `--andes-color-muted-foreground`, `--andes-color-primary-text`, `--andes-control-font-size-md`, `--andes-control-height-lg`, `--andes-control-height-md`, `--andes-control-height-sm`, `--andes-font-family`, `--andes-font-weight-semibold`, `--andes-motion-duration-80ms`, `--andes-motion-duration-900ms`, `--andes-motion-duration-mid`, `--andes-pagination-gap`, `--andes-pagination-item-size`, `--andes-pagination-radius`, `--andes-pagination-section-gap`, `--andes-px-1`, `--andes-radius-full`, `--andes-radius-lg`, `--andes-size-1`, `--andes-size-1-5`, `--andes-size-14`, `--andes-size-2`, `--andes-size-4`, `--andes-size-4-5`, `--andes-size-6`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-text-font-size`, `--andes-text-line-height`
