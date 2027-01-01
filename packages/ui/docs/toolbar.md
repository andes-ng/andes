# toolbar

## Use it for

A row of controls that act on the same thing, such as the formatting of a text or the rows of a table: one tab stop, arrow keys between the controls, and a "More" panel for what does not fit. Pin the controls that must stay in the row.

## Not for

- A few related buttons that always fit: `andes-button-group`.
- Exclusive or independent options of one setting: `andes-toggle-group`.
- Moving between views of the same content: `andes-tabs`.

## Import

```ts
import { AndesToolbar, AndesToolbarGroup, AndesToolbarItem } from '@andes-ng/ui';
```

## Example

```html
<andes-toolbar aria-label="Table tools">
  <ng-container andesToolbarGroup>
    <ng-template andesToolbarItem pinned>
      <andes-button size="sm">Add row</andes-button>
    </ng-template>
    <ng-template andesToolbarItem>
      <andes-button variant="ghost" size="sm">Header row</andes-button>
    </ng-template>
  </ng-container>
</andes-toolbar>
```

## API

### `AndesToolbar`

Selector: `andes-toolbar`

A row of controls that is one `role="toolbar"` and one tab stop (a roving tabindex): the arrow
keys, Home and End move between the controls, and a text field keeps its own tab stop. Controls
are written as `andesToolbarItem` templates, gathered in `andesToolbarGroup`s.

```html
<andes-toolbar aria-label="Table tools">
  <ng-container andesToolbarGroup>
    <ng-template andesToolbarItem [pinned]="true">...</ng-template>
  </ng-container>
</andes-toolbar>
```

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `layout` | input | `AndesToolbarLayout` | `'collapse'` | — |
| `size` | input | `AndesToolbarSize` | `'md'` | — |
| `moreLabel` | input | `string` | `'More'` | The name of the button that opens the controls that did not fit, and of its panel. |
| `panelSide` | input | `"bottom" \| "top"` | `'bottom'` | Where the "More" panel opens. |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `moreOpen` | two-way | `boolean` | `false` | Whether the "More" panel is open. |
| `escaped` | output | `void` | — | Escape was pressed on a control, with no panel to close: the owner may take the focus. |

### `AndesToolbarGroup`

Selector: `[andesToolbarGroup]`

Related controls of an `andes-toolbar`: a line parts them from the next group, and in a wrapping
toolbar they move to another row together. Write it on an `ng-container`.

### `AndesToolbarItem`

Selector: `ng-template[andesToolbarItem]`

One control of an `andes-toolbar`. It is a template, so the toolbar can draw it in the row or in
its "More" panel.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `pinned` | input | `boolean` | `false` | A pinned control never moves into the "More" panel. |
| `key` | input | `string \| undefined` | — | A name for `AndesToolbar.reveal()`. |

## Types

```ts
type AndesToolbarLayout = 'collapse' | 'wrap' | 'scroll';

type AndesToolbarSize = 'sm' | 'md';
```

## Tokens it reads

`--andes-color-border`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-divider-color`, `--andes-px-1`, `--andes-radius-md`, `--andes-shadow-md`, `--andes-size-0-5`, `--andes-size-1`, `--andes-size-1-5`, `--andes-size-3`, `--andes-space-1`, `--andes-space-2`, `--andes-toolbar-gap`, `--andes-toolbar-padding`, `--andes-toolbar-row-gap`, `--andes-toolbar-separator`, `--andes-z-index-raised-top`
