# splitter

## Use it for

Areas side by side or stacked that the person resizes by dragging the line between them, such as a list and its detail.

## Not for

- Fixed or responsive columns that nobody resizes: a layout grid.
- A side panel that opens over the page: a sheet.
- Sections that open and close: `andes-accordion` or a collapsible section.

## Import

```ts
import { AndesSplitter, AndesSplitterPanel } from '@andes-ng/ui';
```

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

## API

### `AndesSplitter`

Selector: `andes-splitter`

Resizable panes separated by draggable, keyboard-operable handles. Horizontal puts the panes
side by side, vertical stacks them; both follow the reading direction. Splitters nest.

```html
<andes-splitter [(sizes)]="sizes">
  <andes-splitter-panel size="30%" min="160" collapsible>Navigation</andes-splitter-panel>
  <andes-splitter-panel>Content</andes-splitter-panel>
</andes-splitter>
```

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `orientation` | input | `AndesSplitterOrientation` | `'horizontal'` | `horizontal` lays panes out side by side, `vertical` stacks them. |
| `stackBelow` | input | `number \| undefined` | `undefined` | Stacks the panes while the splitter itself is narrower than this many pixels. The splitter needs a height of its own for the stacked panes to share. |
| `lazy` | input | `boolean` | `false` | Lazy mode keeps the panes still while dragging, shows a preview line and applies the new size only when the pointer is released. |
| `storageKey` | input | `string \| undefined` | `undefined` | When set, sizes and collapsed state persist in `localStorage` under this key. |
| `sizes` | two-way | `number[] \| undefined` | `undefined` | Two-way pixel size of every pane, in DOM order. |
| `step` | input | `number` | `DEFAULT_STEP` | Pixels an arrow key moves a handle; with Shift it moves five times as far. |
| `handleLabel` | input | `string` | `'Resize panels'` | Accessible name shared by the handles. |
| `collapseLabel` | input | `string` | `'Collapse panel'` | — |
| `expandLabel` | input | `string` | `'Expand panel'` | — |
| `resizeStart` | output | `AndesSplitterResizeEvent` | — | — |
| `resized` | output | `AndesSplitterResizeEvent` | — | Fires continuously while a pane is being resized (once on release in lazy mode). |
| `resizeEnd` | output | `AndesSplitterResizeEvent` | — | — |
| `collapse` | output | `AndesSplitterCollapseEvent` | — | — |

### `AndesSplitterPanel`

Selector: `andes-splitter-panel`

One pane of an `andes-splitter`. The pane only declares its constraints; the splitter renders
the projected content inside its own pane element so it can place the drag handles between
neighbours.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `size` | input | `AndesSplitterSize` | `undefined` | Initial size: pixels (`240`, `'240px'`), a share (`'30%'`) or `auto` for "what is left". |
| `min` | input | `AndesSplitterSize` | `undefined` | Smallest size the pane may be dragged to (pixels or a share). |
| `max` | input | `AndesSplitterSize` | `undefined` | Largest size the pane may be dragged to (pixels or a share). |
| `snap` | input | `readonly AndesSplitterSize[] \| undefined` | `undefined` | Sizes (pixels or shares) the pane is held on when a drag comes close to them. |
| `collapsible` | input | `boolean` | `false` | Lets the pane fold away to `collapsedSize` through the handle button or Enter. |
| `collapsedSize` | input | `number` | `0` | Size, in pixels, a collapsed pane keeps. |
| `resizable` | input | `boolean` | `true` | Whether the handles next to this pane may be dragged. |
| `collapsed` | two-way | `boolean` | `false` | Two-way collapsed state (only honoured while `collapsible`). |

Content slots: `default`

## Types

```ts
interface AndesSplitterCollapseEvent {
  /** Index of the pane that collapsed or expanded. */
  index: number;
  collapsed: boolean;
  sizes: number[];
}

type AndesSplitterOrientation = 'horizontal' | 'vertical';

interface AndesSplitterResizeEvent {
  /** Pixel size of every pane, in DOM order. */
  sizes: number[];
  /** Index of the handle being moved (it sits between pane `handleIndex` and the next). */
  handleIndex: number;
}

type AndesSplitterSize = number | string | undefined;
```

## Tokens it reads

`--andes-color-accent`, `--andes-color-background`, `--andes-color-border`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-muted-foreground`, `--andes-color-primary`, `--andes-font-family`, `--andes-motion-duration-mid`, `--andes-motion-duration-slow`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-1-5`, `--andes-px-14`, `--andes-px-16`, `--andes-px-2`, `--andes-px-4`, `--andes-px-5`, `--andes-px-9`, `--andes-radius-sm`, `--andes-splitter-hit-area`, `--andes-splitter-line`, `--andes-splitter-line-active`, `--andes-text-font-size`, `--andes-text-line-height`, `--andes-z-index-lifted`, `--andes-z-index-raised`
