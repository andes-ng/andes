# space

## Use it for

An even gap between a few things that sit in a row or a column, such as the actions of a toolbar or the links of a footer, with an optional separator between them. `andes-space-compact` joins neighbouring controls into one: a field and its button, a currency and an amount, a small pager.

## Not for

- A group made only of buttons, with one size, a shared disabled state or arrow-key movement: `andes-button-group`.
- Text or actions that belong inside one field: the addons of `andes-input`.
- A line that separates sections of a page: `andes-divider`.

## Import

```ts
import { AndesSpace, AndesSpaceAddon, AndesSpaceCompact, AndesSpaceItem } from '@andes-ng/ui';
```

## Example

```html
<andes-space size="md" wrap>
  <andes-button>Approve</andes-button>
  <andes-button variant="outline">Send back</andes-button>
</andes-space>

<andes-space-compact block aria-label="Website">
  <andes-space-addon>https://</andes-space-addon>
  <andes-input aria-label="Domain" />
  <andes-button variant="outline">Check</andes-button>
</andes-space-compact>
```

## API

### `AndesSpace`

Selector: `andes-space`

Lays its children out in a row or a column with an even gap - a flex container using the
`gap` property, so there are no margins on the children and no wrapper elements.

`split` draws a separator between children: a string (`'|'`, `'/'`) or a template. Mark each
child with `andesSpaceItem` so the space knows where the separators go; they are rendered as
real, `aria-hidden` sibling elements, so they take part in the gap like any other item.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `direction` | input | `AndesSpaceDirection` | `'horizontal'` | — |
| `size` | input | `AndesSpaceSize` | `'sm'` | `sm` 8px, `md` 16px, `lg` 24px (spacing tokens), a number of pixels, any CSS length or a `[horizontal, vertical]` pair. |
| `align` | input | `AndesSpaceAlign \| undefined` | `undefined` | Cross-axis alignment. Defaults to `center` in a row and to stretching in a column. |
| `wrap` | input | `boolean` | `false` | Lets a horizontal space wrap onto more lines instead of overflowing. |
| `split` | input | `string \| TemplateRef<unknown> \| null \| undefined` | `undefined` | Separator drawn between items: text, or a template (`<ng-template #sep>`). |

Content slots: `default`

### `AndesSpaceAddon`

Selector: `andes-space-addon`

A non-interactive cell of an `andes-space-compact`: a unit, a currency, a protocol or a short
label joined to the control next to it. It draws the same border and radius as a field, so the
group treats it like any other child, and it stretches to the height of the group.

It names nothing: give the control beside it its own accessible name.

```html
<andes-space-compact aria-label="Website">
  <andes-space-addon>https://</andes-space-addon>
  <andes-input aria-label="Domain" />
</andes-space-compact>
```

Content slots: `default`

### `AndesSpaceCompact`

Selector: `andes-space-compact`

Joins adjacent controls - buttons, inputs, selects, date pickers - into one visually
continuous group: the inner corners are squared and the shared borders collapse onto one line
(the next control is pulled over the previous one's border by 1px). The control under the
pointer or with focus is raised above its neighbours so its ring is never covered.

It works on the **direct children** of the group and on the elements inside them, so it needs
no knowledge of the control: a native `<button>`, `andes-button`, a field wrapper `<div>`
holding an `<input>`, or an Andes field - as long as it draws its border and radius on the
child or at most two elements down. Put `data-grow` on a child to make it take the remaining width (`block` does so for
text inputs and selects on its own).

```html
<andes-space-compact aria-label="Search">
  <andes-input placeholder="Search invoices" />
  <andes-button>Search</andes-button>
</andes-space-compact>
```

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `direction` | input | `AndesSpaceCompactDirection` | `'horizontal'` | — |
| `block` | input | `boolean` | `false` | Fills the available width (or height, when vertical) instead of fitting its content. |

Content slots: `default`

### `AndesSpaceItem`

Selector: `[andesSpaceItem]`

Marks a direct child of `<andes-space>` as one of its items. Only needed for `split`: the
space uses the marked children to know where a separator goes, and each item renders the
separator that follows it as a real sibling element, so the last item never gets one.

```html
<andes-space split="|">
  <a andesSpaceItem href="/a">Edit</a>
  <a andesSpaceItem href="/b">Archive</a>
</andes-space>
```

Items hidden with `@if` are simply absent, so the separators always sit between what is shown.

## Types

```ts
type AndesSpaceAlign =
  'start' | 'end' | 'center' | 'baseline' | 'stretch';

type AndesSpaceCompactDirection = 'horizontal' | 'vertical';

type AndesSpaceDirection = 'horizontal' | 'vertical';

type AndesSpaceSize =
  AndesSpaceSizeValue | readonly [AndesSpaceSizeValue, AndesSpaceSizeValue];

type AndesSpaceSizePreset = 'sm' | 'md' | 'lg';

type AndesSpaceSizeValue = AndesSpaceSizePreset | number | string;
```

## Also exported

- `andesSpaceGaps(size: AndesSpaceSize): { horizontal: string; vertical: string; }`: Resolves `size` to the horizontal and vertical gap. A single value applies to both axes; a `[horizontal, vertical]` pair sets them separately (the vertical one only matters when wrapping, or in a vertical space).

## Tokens it reads

`--andes-color-input`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-control-height-md`, `--andes-font-family`, `--andes-px-1`, `--andes-radius-md`, `--andes-space-2`, `--andes-space-3`, `--andes-text-font-size`, `--andes-text-line-height`, `--andes-z-index-lifted`
