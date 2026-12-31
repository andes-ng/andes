# sheet

## Use it for

A panel that slides in from an edge of the screen to complement the current page: a record detail, filters or a secondary form.

## Not for

- A short task or detail in a centered modal window: `andes-dialog`.
- A panel that rises from the bottom as its main form: `andes-drawer`.
- Small content anchored to an element without blocking the page: `andes-popover`.
- Areas that stay on screen and are resized: `andes-splitter`.

## Import

```ts
import { AndesEdgePanelLazyOutlet, AndesSheet, AndesSheetClose, AndesSheetContent, AndesSheetDescription, AndesSheetFooter, AndesSheetHeader, AndesSheetTitle, AndesSheetTrigger } from '@andes-ng/ui';
```

## Example

```html
<andes-sheet side="right">
  <andes-button andesSheetTrigger>View order</andes-button>
  <andes-sheet-header>
    <andes-sheet-title>Order #1042</andes-sheet-title>
    <andes-sheet-description>Placed 2 hours ago</andes-sheet-description>
  </andes-sheet-header>
  <p>Three items, paid.</p>
  <andes-sheet-footer>
    <andes-button variant="outline" andesSheetClose>Close</andes-button>
  </andes-sheet-footer>
</andes-sheet>
```

## API

### `AndesEdgePanelLazyOutlet`

Selector: `[andesEdgePanelLazyOutlet]`

Renders the panel's lazy content in place. Internal to Sheet/Drawer's panel
templates.

### `AndesSheet`

Selector: `andes-sheet`

A side panel that complements the main content of the screen.

Built on the same `@andes-ng/primitives` overlay primitive as Dialog, configured
with the `drawer` preset (modal semantics: focus trap, scroll lock, backdrop) and
`positioning: { kind: 'edge' }` for the slide-in placement.

The header and footer parts are laid out around a scrolling body, so they stay
put while long content scrolls. Body content is either projected directly
(always rendered, owned by your view) or put in an
`<ng-template andesSheetContent>` to render it lazily on first open - see
`destroyOnHidden`.

```html
<andes-sheet side="right" size="large">
  <button andesSheetTrigger>Open</button>

  <andes-sheet-header>
    <andes-sheet-title>Edit profile</andes-sheet-title>
    <andes-sheet-description>Make changes to your profile here.</andes-sheet-description>
    <button andesSheetExtra>Help</button>
  </andes-sheet-header>

  <p>Body content…</p>

  <andes-sheet-footer>
    <button andesSheetClose>Cancel</button>
  </andes-sheet-footer>
</andes-sheet>
```

Styling hooks, settable on the panel via `panelClass` or globally:
`--andes-sheet-size` (width for left/right, height for top/bottom; default
378px), `--andes-sheet-padding` (header/body/footer padding),
`--andes-sheet-push-distance` and `--andes-sheet-gutter` (viewport space the
panel always leaves uncovered on a small screen; default 40px).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `side` | input | `AndesOverlayEdge` | `'right'` | Which viewport edge the panel slides in from. Default `'right'`. |
| `width` | input | `AndesEdgePanelLength \| null` | `null` | Explicit width (number = px, or a CSS length). Wins over `size` when the panel slides horizontally (left/right); ignored for top/bottom. |
| `open` | two-way | `boolean` | `false` | Controls visibility. Two-way bindable: `[(open)]="isOpen"`. Leave unbound for uncontrolled use via the trigger, `open()`/`close()`/`toggle()`. Turns `false` as soon as a close starts; `afterOpenChange` reports when it has finished. |
| `size` | input | `AndesEdgePanelSize` | `'default'` | Preset size (`'default'` 378px, `'large'` 736px) or a number/CSS length. |
| `height` | input | `AndesEdgePanelLength \| null` | `null` | Explicit height (number = px, or a CSS length). Wins over `size` when the panel slides vertically (top/bottom); ignored for left/right. |
| `mask` | input | `boolean` | `true` | Render the backdrop mask. `false` makes the panel non-modal (no focus trap, scroll lock or `aria-modal`). Default `true`. |
| `closeOnEscape` | input | `boolean` | `true` | Escape closes the panel. Default `true`. |
| `closeOnOutsideClick` | input | `boolean` | `true` | A click on the backdrop or outside the panel closes it. Default `true`. |
| `closable` | input | `boolean` | `true` | Render the built-in close button. Default `true`. |
| `closeIcon` | input | `TemplateRef<unknown> \| null` | `null` | Replaces the close button's default X icon. |
| `closeLabel` | input | `string` | `'Close'` | Accessible name of the close button. Default `'Close'`. |
| `closePlacement` | input | `AndesEdgePanelClosePlacement` | `'end'` | Header corner the close button sits in. Default `'end'`. |
| `closeDisabled` | input | `boolean` | `false` | Render the close button disabled. Only the button: Escape, the backdrop and `andes…Close` elements keep their own settings. |
| `maskBlur` | input | `boolean` | `false` | Blur the page behind the backdrop mask. No effect without `mask`. |
| `loading` | input | `boolean` | `false` | Show a skeleton in place of the body. The header, footer and close button stay. |
| `destroyOnHidden` | input | `boolean` | `false` | Destroy `<ng-template andes…Content>` content on close, so the next open starts fresh. By default it is created on first open and kept alive (with its state) between opens. Projected (non-template) content is owned by the consumer's view and always stays alive. |
| `forceRender` | input | `boolean` | `false` | Create the `<ng-template andes…Content>` content right away instead of on first open, so its components (and anything they load) are ready before the panel is shown. Projected (non-template) content is always rendered. |
| `resizable` | input | `boolean` | `false` | Let the user drag the panel's inner edge (or use the arrow keys on it) to change its size along the slide axis. The resized size lasts until `size`, `width`/`height` or the edge changes. |
| `maxSize` | input | `number \| null` | `null` | Upper bound for `resizable`, in px. The viewport is always a bound too. |
| `resizeLabel` | input | `string` | `'Resize panel'` | Accessible name of the resize handle. Default `'Resize panel'`. |
| `push` | input | `boolean \| AndesEdgePanelLength` | `false` | Push this panel aside while a nested Sheet/Drawer is open. `true` pushes 180px; a number (px) or CSS length sets the distance. Opt-in. |
| `zIndex` | input | `number \| null` | `null` | Explicit `z-index` for the panel and its backdrop, overriding the `--andes-z-index-overlay` layer token. Prefer the token; this is an escape hatch for embedding in third-party stacking contexts. |
| `trapFocus` | input | `boolean \| null` | `null` | Keep Tab/Shift+Tab inside the panel while it is open. Unset (the default) follows `mask`: a masked panel traps focus, an unmasked one does not. |
| `restoreFocus` | input | `boolean` | `true` | Return focus to the trigger (or what was focused before) on close. Default `true`. |
| `autoFocus` | input | `AndesOverlayAutoFocus` | `'first-tabbable'` | What receives focus on open. Default: the first tabbable element. |
| `panelClass` | input | `string \| string[] \| null` | `null` | Extra classes on the panel - the hook for `--andes-sheet-*`/`--andes-drawer-*` overrides. |
| `afterOpenChange` | output | `boolean` | — | Emits after the open (`true`) or close (`false`) slide animation has finished. |
| `resizeStart` | output | `number` | — | A resize (drag or arrow key) started; emits the size it started from, in px. |
| `resizing` | output | `number` | — | The size changed during a resize; emits the new size in px. |
| `resizeEnd` | output | `number` | — | A resize finished; emits the final size in px. |
| `beforeClose` | input | `AndesEdgePanelBeforeClose \| null` | `null` | Guards a close the user asked for, for instance with unsaved changes. |

Content slots: `[andesSheetTrigger]`, `andes-sheet-header`, `default`, `andes-sheet-footer`

### `AndesSheetClose`

Selector: `[andesSheetClose]`

Closes the enclosing sheet when activated, with its slide-out animation.
Compose onto any element inside the sheet's content, typically a footer
"Cancel" button - the panel already renders its own close-icon button in the
corner (unless `closable` is off), this is for consumer-authored ones.

It deliberately does not compose `AndesOverlayClosePrimitive`: that closes the
overlay synchronously, skipping the slide-out.

```html
<andes-sheet-footer>
  <button andesSheetClose>Cancel</button>
</andes-sheet-footer>
```

### `AndesSheetContent`

Selector: `ng-template[andesSheetContent]`

Marks an `<ng-template>` as the sheet's lazily rendered body content, so the
body is only rendered once the sheet is first opened.

The content is created on first open and, by default, kept alive between opens
so its state (form values, scroll position of inner widgets…) survives; set
`destroyOnHidden` on the sheet to destroy it on every close instead. Content
projected *without* this template is created with your own view and so is
always rendered and kept alive.

```html
<andes-sheet destroyOnHidden>
  <ng-template andesSheetContent>
    <app-expensive-form />
  </ng-template>
</andes-sheet>
```

### `AndesSheetDescription`

Selector: `andes-sheet-description`

The sheet's description (`<p>`). Registers
itself with the enclosing `AndesSheet` so the panel's `aria-describedby` points
at it.

Content slots: `default`

### `AndesSheetFooter`

Selector: `andes-sheet-footer`

Layout wrapper for a sheet's footer actions, pinned below the scrolling body.

Content slots: `default`

### `AndesSheetHeader`

Selector: `andes-sheet-header`

Layout wrapper for a sheet's title + description, pinned above the scrolling
body. Place it directly inside `<andes-sheet>`.

An element marked `andesSheetExtra` is laid out at the header's trailing end,
opposite the title - a slot for header actions:

```html
<andes-sheet-header>
  <andes-sheet-title>Edit profile</andes-sheet-title>
  <andes-button andesSheetExtra size="sm">Help</andes-button>
</andes-sheet-header>
```

Content slots: `default`, `[andesSheetExtra]`

### `AndesSheetTitle`

Selector: `andes-sheet-title`

The sheet's heading (`<h2>`). Registers itself with
the enclosing `AndesSheet` so the panel's `aria-labelledby` points at it.

Content slots: `default`

### `AndesSheetTrigger`

Selector: `[andesSheetTrigger]`

Marks an element as the sheet's trigger. Composes
`AndesOverlayTriggerPrimitive` (positioning anchor + ARIA `aria-expanded`/
`aria-controls`/`aria-haspopup`) and toggles the sheet on click.

```html
<andes-sheet>
  <button andesSheetTrigger>Open</button>
  …
</andes-sheet>
```

## Types

```ts
type AndesEdgePanelBeforeClose = (
  reason: AndesOverlayCloseReason,
) => boolean | PromiseLike<boolean>;

type AndesEdgePanelClosePlacement = 'start' | 'end';

type AndesEdgePanelLength = number | string;

type AndesEdgePanelSize = 'default' | 'large' | number | string;
```

## Also exported

- `ANDES_EDGE_PANEL`: Lets a Sheet or Drawer find the panel it is nested in (for `push`) and lets the shared lazy-content outlet find the panel it renders into.
- `AndesEdgePanel`: Shared behavior of `AndesSheet` and `AndesDrawer`: both are the same modal edge panel on the overlay primitive, differing only in which edges they allow and in their styling. Not part of the public API - use the two components.
  - `open(): void`: Opens the panel. A no-op if already open.
  - `close(): void`: Closes the panel (with its slide-out). A no-op if already closed.
  - `toggle(): void`: Opens the panel if closed, closes it if open.
  - `requestClose(reason?: AndesOverlayCloseReason): void`: Closes as a user dismissal (close button, Escape, backdrop). Used by the built-in close button and the `andes…Close` directives.
  - `registerTitleId(id: string | null): void`: Registers the id of the projected title, for `aria-labelledby`.
  - `registerDescriptionId(id: string | null): void`: Registers the id of the projected description, for `aria-describedby`.
  - `registerLazyContent(template: TemplateRef<unknown> | null): void`: Registers the lazy `<ng-template andes…Content>`. Called by that directive.
  - `childOpened(): void`: A nested panel opened. Called by the child panel.
  - `childClosed(): void`: A nested panel finished closing. Called by the child panel.
  - `mountLazyContent(host: HTMLElement): void`: Renders the lazy content into `host`, creating it on first use. The view is attached to the application rather than to the panel, so it survives the panel being torn down on close (unless `destroyOnHidden`).

## Tokens it reads

`--andes-color-accent`, `--andes-color-border`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-muted-foreground`, `--andes-color-panel-shadow`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-secondary`, `--andes-font-family`, `--andes-motion-duration-1800ms`, `--andes-motion-duration-mid`, `--andes-motion-duration-slow`, `--andes-px-1`, `--andes-px-10`, `--andes-px-180`, `--andes-px-2`, `--andes-px-378`, `--andes-px-40`, `--andes-radius-sm`, `--andes-sheet-gutter`, `--andes-sheet-padding`, `--andes-sheet-push-distance`, `--andes-sheet-size`, `--andes-size-0-5`, `--andes-size-1-5`, `--andes-size-2`, `--andes-size-3-5`, `--andes-size-4`, `--andes-size-5`, `--andes-size-7`, `--andes-space-3`, `--andes-space-4`, `--andes-space-5`, `--andes-text-font-size`, `--andes-text-line-height`, `--andes-z-index-lifted`, `--andes-z-index-raised`
