# list

## Use it for

A vertical collection of similar rows, with optional avatar, actions, selection, grid layout or virtual scrolling (`endReached` asks for more rows).

## Not for

- Records compared by the same columns: `andes-table`.
- A hierarchy: `andes-tree`.
- Buttons or links inside a selectable or clickable row: the row is one control. Put actions in a list without selection.

## Import

```ts
import { AndesList, AndesListItem, AndesListItemActions, AndesListItemMeta } from '@andes-ng/ui';
```

## Example

```html
<andes-list bordered label="Team">
  @for (person of people; track person.id) {
  <andes-list-item [value]="person.id">
    <andes-list-item-meta [title]="person.name" [description]="person.role" />
    <andes-list-item-actions>
      <andes-button variant="outline" (click)="edit(person)">Edit</andes-button>
    </andes-list-item-actions>
  </andes-list-item>
  }
</andes-list>
```

## API

### `AndesList`

Selector: `andes-list`

A vertical collection of rows: plain, bordered, split, in a grid, selectable, virtualised.

Compose rows with `andes-list-item` (and `andes-list-item-meta`, `andes-list-item-actions`
inside it), either as content or from a `dataSource` and an `itemTemplate`. Slots: `header`,
`footer`, `load-more` and `pagination` (the list does not depend on a pagination component:
it exposes `page`, `pageSize` and `total` and leaves the controls to the slot).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `size` | input | `AndesListSize` | `'md'` | — |
| `itemLayout` | input | `AndesListItemLayout` | `'horizontal'` | — |
| `bordered` | input | `boolean` | `false` | — |
| `split` | input | `boolean` | `true` | Divider between rows. |
| `clickable` | input | `boolean` | `false` | Hover feedback and keyboard activation for rows that act as a whole. |
| `selectable` | input | `AndesListSelectable` | `'none'` | `single` or `multiple` turns the list into a listbox of options. A bare attribute means `single`. |
| `selected` | two-way | `unknown[]` | `[]` | Values of the selected rows. Rows need a `value` to be selectable. |
| `label` | input | `string \| undefined` | `undefined` | Accessible name of the list. |
| `labelledby` | input | `string \| undefined` | `undefined` | — |
| `loading` | input | `boolean` | `false` | — |
| `loadingRows` | input | `number` | `3` | — |
| `loadingLabel` | input | `string` | `'Loading…'` | — |
| `dataSource` | input | `readonly T[] \| null \| undefined` | `undefined` | Renders `itemTemplate` once per entry instead of projected rows. |
| `itemTemplate` | input | `TemplateRef<AndesListItemContext<T>> \| undefined` | `undefined` | — |
| `trackBy` | input | `(index: number, item: T) => unknown` | `(_index, item) => item` | Identity of an entry across updates; defaults to the entry itself. |
| `notFoundContent` | input | `string \| TemplateRef<unknown> \| null \| undefined` | `undefined` | Shown when there are no rows: text or a template. `null` shows no empty state at all; left unset it is an `andes-empty` (the `list` preset at the default size - the simple picture with 32px above and below), which follows `provideAndesEmpty()`. |
| `columns` | input | `number \| Partial<Record<AndesListBreakpoint, number>> \| undefined` | `undefined` | Setting `columns` lays the rows out as a grid. A number is a fixed count. |
| `gutter` | input | `number \| readonly [number, number]` | `16` | Gap between grid cells in pixels, or `[horizontal, vertical]`. |
| `page` | two-way | `number` | `1` | Current page, 1-based. Two-way. |
| `pageSize` | input | `number \| undefined` | `undefined` | Rows per page. With `dataSource` and no `total` the list slices the data itself; with a `total` the data source is taken to be the current page already. |
| `total` | input | `number \| undefined` | `undefined` | — |
| `virtualScroll` | input | `boolean` | `false` | Renders only the rows in view. Needs `dataSource`, `itemTemplate` and `itemSize`. |
| `itemSize` | input | `number` | `56` | Row height in pixels while `virtualScroll` is on. |
| `viewportHeight` | input | `number` | `400` | Height of the scrolling area in pixels while `virtualScroll` is on. |
| `itemActivated` | output | `AndesListActivation` | — | A clickable or selectable row was activated. |
| `endReached` | output | `void` | — | A `virtualScroll` list was scrolled to within a row of its end: the moment to fetch more. Said once per `dataSource` length, so a slow answer is not asked for twice. |

Content slots: `[slot=header]`, `default`, `[slot=load-more]`, `[slot=footer]`, `[slot=pagination]`

### `AndesListItem`

Selector: `andes-list-item`

One row of an `andes-list`. Content goes in the default slot; the `andes-list-item-meta`
and `andes-list-item-actions` parts and a `[slot=extra]` element (shown beside the text of
a vertical list, typically an image) are placed for you.

A `value` makes the row selectable in a selectable list.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | input | `unknown` | `undefined` | Identity of the row for selection. |
| `disabled` | input | `boolean` | `false` | — |

Content slots: `andes-list-item-meta`, `default`, `andes-list-item-actions, [slot=actions]`, `[slot=extra]`

### `AndesListItemActions`

Selector: `andes-list-item-actions`

The actions of a row: any inline elements (buttons, links), laid out in a line with a thin
divider between them in a `split` list. Place it inside `andes-list-item`.

Content slots: `default`

### `AndesListItemMeta`

Selector: `andes-list-item-meta`

The lead of a row: an avatar (`[slot=avatar]`), a title and a description. `title` and
`description` take text or a template; the `[slot=title]` and `[slot=description]` slots are
the markup alternative.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `title` | input | `AndesListItemMetaContent` | `undefined` | — |
| `description` | input | `AndesListItemMetaContent` | `undefined` | — |

Content slots: `[slot=avatar]`, `[slot=title]`, `[slot=description]`

## Types

```ts
interface AndesListActivation {
  value: unknown;
  /** Position among the rendered rows. */
  index: number;
}

type AndesListBreakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';

interface AndesListItemContext<T = unknown> {
  $implicit: T;
  /** Position in the whole data source, not within the current page. */
  index: number;
}

type AndesListItemLayout = 'horizontal' | 'vertical';

type AndesListItemMetaContent =
  string | TemplateRef<unknown> | null | undefined;

type AndesListSelectable = 'none' | 'single' | 'multiple';

type AndesListSize = 'sm' | 'md' | 'lg';
```

## Tokens it reads

`--andes-color-accent`, `--andes-color-border`, `--andes-color-card`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-muted-foreground`, `--andes-color-primary`, `--andes-color-primary-subtle`, `--andes-color-primary-text`, `--andes-em-0-875`, `--andes-font-family`, `--andes-font-weight-medium`, `--andes-font-weight-semibold`, `--andes-list-columns-lg`, `--andes-list-columns-md`, `--andes-list-columns-sm`, `--andes-list-columns-xl`, `--andes-list-columns-xs`, `--andes-list-columns-xxl`, `--andes-list-divider`, `--andes-list-gutter-x`, `--andes-list-gutter-y`, `--andes-list-meta-title-leading`, `--andes-list-meta-title-size`, `--andes-list-meta-title-weight`, `--andes-list-padding-block`, `--andes-list-padding-inline`, `--andes-motion-duration-mid`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-lg`, `--andes-size-0-5`, `--andes-size-2`, `--andes-size-3`, `--andes-size-3-5`, `--andes-size-4`, `--andes-size-5-5`, `--andes-size-6`
