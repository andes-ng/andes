# divider

## Use it for

A thin line that separates blocks, or inline items when vertical. A horizontal one can carry a short text. `andes-separator` is the same component.

## Not for

- Only adding space between elements: the screen's own layout decides the gap.
- Switching between views under titles: `andes-tabs`.

## Import

```ts
import { AndesDivider, AndesSeparator } from '@andes-ng/ui';
```

## Example

```html
<p>Invoices are issued monthly.</p>
<andes-divider align="start">Billing</andes-divider>
<p>Late payments accrue fees.</p>

<span>Edit</span>
<andes-divider orientation="vertical" />
<span>Delete</span>
```

## API

### `AndesDivider`

Selector: `andes-divider, andes-separator`

A thin line that separates content, horizontally between blocks or vertically between inline
items, optionally carrying a short text (horizontal only). `andes-separator` is the same
component under its other common name.

The separator semantics live on the inner line element (`role="separator"` plus
`aria-orientation`): a separator's children are presentational, so putting the role on the
host would hide the text it carries. `decorative` swaps the role for `none` when the line
only adds visual rhythm.

Styling hooks (set on the element): `--andes-divider-color`, `--andes-divider-margin`,
`--andes-divider-thickness`, `--andes-divider-text-gap`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `orientation` | input | `AndesDividerOrientation` | `'horizontal'` | — |
| `variant` | input | `AndesDividerVariant` | `'solid'` | Line style. The `dashed` / `dotted` shorthands below win over a `solid` variant. |
| `dashed` | input | `boolean` | `false` | — |
| `dotted` | input | `boolean` | `false` | — |
| `align` | input | `AndesDividerAlign` | `'center'` | Text placement along a horizontal divider: `start`, `center` (default) or `end`. |
| `orientationMargin` | input | `string \| number \| undefined` | `undefined` | Distance between the line's short end and the text when `align` is `start` or `end`. Numbers are pixels; a string is any CSS length (`'10%'`, `'2rem'`). Default 5%. |
| `plain` | input | `boolean` | `false` | Plain text: regular weight and muted colour instead of the medium-weight title look. |
| `size` | input | `AndesDividerSpacing` | `'md'` | Spacing around the line: `sm`, `md` (default), `lg`, or a pixel number / CSS length. |
| `decorative` | input | `boolean` | `false` | Purely visual: the line is hidden from assistive technology (`role="none"`) instead of announced as a separator. |
| `aria-label` | input | `string \| undefined` | `undefined` | Accessible name of the separator; leave unset when the surrounding text already says it. |

Content slots: `default`

### `AndesSeparator`

Selector: `andes-divider, andes-separator`

A thin line that separates content, horizontally between blocks or vertically between inline
items, optionally carrying a short text (horizontal only). `andes-separator` is the same
component under its other common name.

The separator semantics live on the inner line element (`role="separator"` plus
`aria-orientation`): a separator's children are presentational, so putting the role on the
host would hide the text it carries. `decorative` swaps the role for `none` when the line
only adds visual rhythm.

Styling hooks (set on the element): `--andes-divider-color`, `--andes-divider-margin`,
`--andes-divider-thickness`, `--andes-divider-text-gap`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `orientation` | input | `AndesDividerOrientation` | `'horizontal'` | — |
| `variant` | input | `AndesDividerVariant` | `'solid'` | Line style. The `dashed` / `dotted` shorthands below win over a `solid` variant. |
| `dashed` | input | `boolean` | `false` | — |
| `dotted` | input | `boolean` | `false` | — |
| `align` | input | `AndesDividerAlign` | `'center'` | Text placement along a horizontal divider: `start`, `center` (default) or `end`. |
| `orientationMargin` | input | `string \| number \| undefined` | `undefined` | Distance between the line's short end and the text when `align` is `start` or `end`. Numbers are pixels; a string is any CSS length (`'10%'`, `'2rem'`). Default 5%. |
| `plain` | input | `boolean` | `false` | Plain text: regular weight and muted colour instead of the medium-weight title look. |
| `size` | input | `AndesDividerSpacing` | `'md'` | Spacing around the line: `sm`, `md` (default), `lg`, or a pixel number / CSS length. |
| `decorative` | input | `boolean` | `false` | Purely visual: the line is hidden from assistive technology (`role="none"`) instead of announced as a separator. |
| `aria-label` | input | `string \| undefined` | `undefined` | Accessible name of the separator; leave unset when the surrounding text already says it. |

Content slots: `default`

## Types

```ts
type AndesDividerAlign = 'start' | 'center' | 'end';

type AndesDividerOrientation = 'horizontal' | 'vertical';

type AndesDividerSize = 'sm' | 'md' | 'lg';

type AndesDividerSpacing = AndesDividerSize | number | string;

type AndesDividerVariant = 'solid' | 'dashed' | 'dotted';
```

## Tokens it reads

`--andes-color-border`, `--andes-color-foreground`, `--andes-color-muted-foreground`, `--andes-divider-color`, `--andes-divider-margin`, `--andes-divider-offset`, `--andes-divider-text-gap`, `--andes-divider-thickness`, `--andes-font-family`, `--andes-font-weight-medium`, `--andes-font-weight-regular`, `--andes-px-1`, `--andes-size-1`, `--andes-size-2`, `--andes-size-3`, `--andes-size-4`, `--andes-size-6`, `--andes-text-font-size`, `--andes-text-line-height`
