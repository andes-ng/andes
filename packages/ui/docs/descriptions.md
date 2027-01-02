# descriptions

## Use it for

Read-only label and value pairs of one record, such as an order header or a settings summary.

## Not for

- Several records compared by the same columns: `andes-table`.
- Values the person edits: `andes-form-field` with its control.

## Import

```ts
import { AndesDescriptionItem, AndesDescriptions } from '@andes-ng/ui';
```

## Example

```html
<andes-descriptions title="Order 4012" bordered [column]="{ xs: 1, md: 2 }">
  <andes-description-item label="Customer"
    >Lucia Paredes</andes-description-item
  >
  <andes-description-item label="Region">Lima</andes-description-item>
  <andes-description-item label="Notes" span="filled"
    >Leave at reception</andes-description-item
  >
</andes-descriptions>
```

## API

### `AndesDescriptionItem`

Selector: `andes-description-item`

One label/value pair of an `andes-descriptions`. The element itself renders nothing: its
label and content are handed to the parent, which places them in a list or a table.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | input | `AndesDescriptionsContent \| undefined` | `undefined` | The term: text or a template. |
| `span` | input | `AndesDescriptionsSpan` | `1` | Columns the item covers, or `'filled'` for the rest of its row. |
| `ellipsis` | input | `boolean \| undefined` | `undefined` | Single-line truncation for this item; unset follows the parent. |

Content slots: `default`

### `AndesDescriptions`

Selector: `andes-descriptions`

A read-only grid of label/value pairs: record details, order headers, settings summaries.

Without `bordered` it is a description list (`dl`, `dt`, `dd`); with it, a real `table` whose
label cells are `th`. `column` is a number or a map of container-width breakpoints (`xs`
0px, `sm` 576, `md` 768, `lg` 992, `xl` 1200, `xxl` 1600) measured on the element itself, so
it adapts inside a narrow card on a wide screen.

Style it through custom properties: `--andes-descriptions-title-color`,
`--andes-descriptions-label-color`, `--andes-descriptions-label-weight`,
`--andes-descriptions-label-background` (bordered), `--andes-descriptions-label-width`,
`--andes-descriptions-content-color`, `--andes-descriptions-border-color`.

@example
<andes-descriptions title="Order 4012" bordered [column]="{ xs: 1, md: 2, xl: 3 }">
  <andes-description-item label="Customer">Lucia Paredes</andes-description-item>
  <andes-description-item label="Notes" span="filled">Leave at reception</andes-description-item>
</andes-descriptions>

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `title` | input | `AndesDescriptionsContent \| undefined` | `undefined` | — |
| `extra` | input | `AndesDescriptionsContent \| undefined` | `undefined` | — |
| `bordered` | input | `boolean` | `false` | A table with a border and shaded label cells. |
| `layout` | input | `AndesDescriptionsLayout` | `'horizontal'` | — |
| `column` | input | `number \| Partial<Record<AndesDescriptionsBreakpoint, number>>` | `{ xs: 1, sm: 2, md: 3, }` | Columns per row: a number, or a map keyed by container-width breakpoint. The default keeps labels and values readable in a narrow container: 1 column, 2 from 576px, 3 from 768px. |
| `size` | input | `AndesDescriptionsSize` | `'default'` | — |
| `colon` | input | `boolean` | `true` | Colon after labels; applies to the plain, horizontal form. |
| `ellipsis` | input | `boolean` | `false` | Truncate long values to one line instead of wrapping. |
| `loading` | input | `boolean` | `false` | Swaps every value for a placeholder bar and marks the block busy; labels stay. |
| `placeholder` | input | `string` | `'—'` | Shown for a value that renders no text and no element; `''` leaves it blank. |
| `labels` | input | `AndesDescriptionsLabels \| undefined` | `undefined` | — |
| `aria-label` | input | `string \| undefined` | `undefined` | — |

Content slots: `[andesDescriptionsTitle]`, `[andesDescriptionsExtra]`

## Types

```ts
type AndesDescriptionsBreakpoint =
  'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';

type AndesDescriptionsContent = string | TemplateRef<unknown>;

interface AndesDescriptionsLabels {
  /** Announced, visually hidden, while `loading`. */
  loading?: string;
}

type AndesDescriptionsLayout = 'horizontal' | 'vertical';

type AndesDescriptionsSize = 'default' | 'middle' | 'small';

type AndesDescriptionsSpan = number | 'filled';
```

## Also exported

- `ANDES_DESCRIPTIONS_BREAKPOINTS`: Minimum container width in px for each breakpoint.
- `ANDES_DESCRIPTIONS_DEFAULT_LABELS`

## Tokens it reads

`--andes-color-border`, `--andes-color-foreground`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-descriptions-border-color`, `--andes-descriptions-content-color`, `--andes-descriptions-label-background`, `--andes-descriptions-label-color`, `--andes-descriptions-label-weight`, `--andes-descriptions-label-width`, `--andes-descriptions-title-color`, `--andes-font-family`, `--andes-font-size-md`, `--andes-font-weight-regular`, `--andes-font-weight-semibold`, `--andes-px-1`, `--andes-radius-md`, `--andes-size-0-5`, `--andes-size-6`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-space-5`, `--andes-text-font-size`, `--andes-text-line-height`
