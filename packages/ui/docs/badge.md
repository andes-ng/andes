# badge

## Use it for

A small count, dot or status marker attached to another element or shown beside a label, such as unread items or a process state. `andes-badge-ribbon` marks a whole card or block with a corner label.

## Not for

- A label or category the person reads, removes or toggles: `andes-tag`.
- A message with an explanation: `andes-alert`.

## Import

```ts
import { AndesBadge, AndesBadgeRibbon } from '@andes-ng/ui';
```

## Example

```html
<andes-badge [count]="unread" [max]="99">
  <andes-button variant="outline">Inbox</andes-button>
</andes-badge>
<andes-badge status="success" text="Published" />
<andes-badge-ribbon text="New">
  <div>Quarterly report</div>
</andes-badge-ribbon>
```

## API

### `AndesBadge`

Selector: `andes-badge`

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `count` | input | `string \| number \| TemplateRef<unknown> \| null \| undefined` | `undefined` | Value to display: a number (capped by `max`/`overflowCount`), a short string shown as-is in the bubble (`"new"`, `"!"` - a numeric string counts as that number), or a `TemplateRef` rendered as a custom indicator (e.g. an icon) in place of the bubble. Leave unset (and pass `dot`) for a plain presence dot. With `dot`, a count of exactly 0 still hides the dot unless `showZero` is set - so `[count]="unread" dot` disappears once nothing is unread. |
| `max` | input | `number` | `99` | Counts above this are shown as `${max}+`. |
| `overflowCount` | input | `number \| undefined` | `undefined` | Alternative name for `max`; wins over `max` when both are set. |
| `dot` | input | `boolean` | `false` | Renders a small dot instead of a numeric value - the badge only signals presence. |
| `showZero` | input | `boolean` | `false` | Keep the badge visible when `count` is exactly 0 (hidden by default). |
| `variant` | input | `AndesBadgeVariant` | `'danger'` | — |
| `color` | input | `AndesBadgeColor \| undefined` | `undefined` | Overrides `variant` (and `status`'s color): a preset name, a palette hue, or any CSS color with auto-contrast text. In standalone mode with no `count`, a color on its own renders a colored dot - `<andes-badge standalone color="pink" text="Pink" />`. |
| `size` | input | `AndesBadgeSize` | `'default'` | — |
| `processing` | input | `boolean` | `false` | Adds a looping pulse ring, the same treatment `status="processing"` gets. Typically paired with `dot`. |
| `status` | input | `AndesBadgeStatus \| undefined` | `undefined` | Status indicator: a colored dot (pulsing for `processing`) with an optional `text` label beside it. Implies `standalone` + `dot` - the badge renders inline instead of pinned over projected content, and `count` is ignored. |
| `text` | input | `string \| TemplateRef<unknown> \| undefined` | `undefined` | Label rendered beside the indicator in standalone/`status` mode - a string or a `TemplateRef`. A projected `slot=label` element still works and renders after it. |
| `offset` | input | `[number, number] \| undefined` | `undefined` | [x, y] pixel offset applied on top of the default corner position. |
| `title` | input | `string \| undefined` | `undefined` | Native tooltip shown when hovering the count/dot indicator itself. |
| `standalone` | input | `boolean` | `false` | Renders the badge as a normal inline element instead of an absolutely positioned overlay - for a standalone status indicator (optionally paired with `text` or a `slot=label` projected description) rather than a marker pinned to a sibling element. |
| `aria-label` | input | `string \| undefined` | `undefined` | — |

Content slots: `default`, `[slot=label]`

### `AndesBadgeRibbon`

Selector: `andes-badge-ribbon`

A ribbon badge: a banner hanging off a top corner of the wrapped block (a card, an
image), overhanging its edge with a folded-back corner. Wraps its projected content.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `text` | input | `string \| TemplateRef<unknown> \| undefined` | `undefined` | Ribbon content - a string or a `TemplateRef`. |
| `color` | input | `AndesBadgeColor` | `'primary'` | A preset name or any CSS color (auto-contrast text). Defaults to `primary`. |
| `placement` | input | `AndesBadgeRibbonPlacement` | `'end'` | — |

Content slots: `default`

## Types

```ts
type AndesBadgeColor =
  AndesBadgeVariant | AndesPaletteColor | (string & {});

type AndesBadgeRibbonPlacement = 'start' | 'end';

type AndesBadgeSize = 'default' | 'small';

type AndesBadgeStatus =
  'success' | 'processing' | 'default' | 'error' | 'warning';

type AndesBadgeVariant =
  'primary' | 'secondary' | 'danger' | 'success' | 'warning' | 'info';
```

## Tokens it reads

`--andes-badge-color`, `--andes-badge-fg`, `--andes-badge-offset-x`, `--andes-badge-offset-y`, `--andes-color-background`, `--andes-color-danger`, `--andes-color-danger-foreground`, `--andes-color-foreground`, `--andes-color-info`, `--andes-color-info-foreground`, `--andes-color-muted-foreground`, `--andes-color-primary`, `--andes-color-primary-foreground`, `--andes-color-secondary`, `--andes-color-secondary-foreground`, `--andes-color-success`, `--andes-color-success-foreground`, `--andes-color-warning`, `--andes-color-warning-active`, `--andes-color-warning-hover`, `--andes-font-family`, `--andes-font-size-xs`, `--andes-font-weight-medium`, `--andes-motion-duration-2000ms`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-motion-ease-out`, `--andes-px-2`, `--andes-radius-full`, `--andes-radius-sm`, `--andes-ribbon-bg`, `--andes-ribbon-color`, `--andes-ribbon-fg`, `--andes-size-0-75`, `--andes-size-1`, `--andes-size-1-5`, `--andes-size-2`, `--andes-size-3-5`, `--andes-size-5`, `--andes-size-5-5`, `--andes-space-1`, `--andes-space-2`, `--andes-swatch-white`, `--andes-text-font-size`, `--andes-text-line-height`, `--andes-z-index-lifted`
