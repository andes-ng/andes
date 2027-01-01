# drawer

## Use it for

A panel that slides up from the bottom edge for a short task or detail over the page.

## Not for

- A panel from the side or the top: `andes-sheet`.
- A centered modal window: `andes-dialog`.

## Import

```ts
import { AndesDrawer, AndesDrawerClose, AndesDrawerContent, AndesDrawerDescription, AndesDrawerFooter, AndesDrawerHeader, AndesDrawerTitle, AndesDrawerTrigger } from '@andes-ng/ui';
```

## Example

```html
<andes-drawer>
  <andes-button andesDrawerTrigger>Set goal</andes-button>
  <andes-drawer-header>
    <andes-drawer-title>Daily goal</andes-drawer-title>
    <andes-drawer-description>Choose your target.</andes-drawer-description>
  </andes-drawer-header>
  <andes-input aria-label="Goal" [(value)]="goal" />
  <andes-drawer-footer>
    <andes-button andesDrawerClose (click)="save()">Save</andes-button>
  </andes-drawer-footer>
</andes-drawer>
```

## API

### `AndesDrawer`

Selector: `andes-drawer`

A bottom-anchored panel (the bottom-sheet pattern).

Shares its whole behavior with `AndesSheet` (same overlay primitive, `drawer`
preset, dismissal, slide-out, `size`/`height`, `push`, `loading`, lazy
content…); only the edge is fixed to `bottom`, since a drawer is specifically
the bottom-sheet pattern. Use `AndesSheet` for the other three edges.

Dragging the handle or the header down closes it (`swipeToDismiss`), and `snapPoints`
lets it rest at several heights.

```html
<andes-drawer>
  <button andesDrawerTrigger>Open</button>

  <andes-drawer-header>
    <andes-drawer-title>Move goal</andes-drawer-title>
    <andes-drawer-description>Set your daily activity goal.</andes-drawer-description>
  </andes-drawer-header>

  <p>Body content…</p>

  <andes-drawer-footer>
    <button andesDrawerClose>Cancel</button>
  </andes-drawer-footer>
</andes-drawer>
```

Styling hooks, settable on the panel via `panelClass` or globally:
`--andes-drawer-size` (height; default 378px), `--andes-drawer-padding`
(header/body/footer padding), `--andes-drawer-push-distance` and
`--andes-drawer-gutter` (viewport height the panel always leaves uncovered on
a short screen; default 40px).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `swipeToDismiss` | input | `boolean \| null` | `null` | Whether dragging the handle or the header down closes the drawer. Unset, it follows `closeOnOutsideClick`: a drawer that ignores the backdrop is not dragged away either. |
| `snapPoints` | input | `readonly number[]` | `[]` | The shares of the viewport height the drawer rests at, such as `[0.4, 0.9]`. It opens at the first one and is as tall as the largest. |
| `activeSnapPoint` | two-way | `number \| null` | `null` | The snap point the drawer rests at. Two-way bindable. |
| `handleLabel` | input | `string` | `'Change panel height'` | Accessible name of the handle, which moves between snap points. |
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

Content slots: `[andesDrawerTrigger]`, `andes-drawer-header`, `default`, `andes-drawer-footer`

### `AndesDrawerClose`

Selector: `[andesDrawerClose]`

Closes the enclosing drawer when activated, with its slide-out animation.
Compose onto any element inside the drawer's content, typically a footer
"Cancel" button - the panel already renders its own close-icon button in the
corner (unless `closable` is off), this is for consumer-authored ones.

Note this is the *only* dismissal path besides Escape/backdrop/trigger - see
`AndesDrawer`'s class doc for why swipe-to-dismiss is not implemented here.

It deliberately does not compose `AndesOverlayClosePrimitive`: that closes the
overlay synchronously, skipping the slide-out.

```html
<andes-drawer-footer>
  <button andesDrawerClose>Cancel</button>
</andes-drawer-footer>
```

### `AndesDrawerContent`

Selector: `ng-template[andesDrawerContent]`

Marks an `<ng-template>` as the drawer's lazily rendered body content, so the
body is only rendered once the drawer is first opened.

The content is created on first open and, by default, kept alive between opens
so its state (form values, scroll position of inner widgets…) survives; set
`destroyOnHidden` on the drawer to destroy it on every close instead. Content
projected *without* this template is created with your own view and so is
always rendered and kept alive.

```html
<andes-drawer destroyOnHidden>
  <ng-template andesDrawerContent>
    <app-expensive-form />
  </ng-template>
</andes-drawer>
```

### `AndesDrawerDescription`

Selector: `andes-drawer-description`

The drawer's description (`<p>`). Registers
itself with the enclosing `AndesDrawer` so the panel's `aria-describedby`
points at it.

Content slots: `default`

### `AndesDrawerFooter`

Selector: `andes-drawer-footer`

Layout wrapper for a drawer's footer actions, pinned below the scrolling body.

Content slots: `default`

### `AndesDrawerHeader`

Selector: `andes-drawer-header`

Layout wrapper for a drawer's title + description, pinned above the scrolling
body. Place it directly inside `<andes-drawer>`.

An element marked `andesDrawerExtra` is laid out at the header's trailing end,
opposite the title - a slot for header actions:

```html
<andes-drawer-header>
  <andes-drawer-title>Edit profile</andes-drawer-title>
  <andes-button andesDrawerExtra size="sm">Help</andes-button>
</andes-drawer-header>
```

Content slots: `default`, `[andesDrawerExtra]`

### `AndesDrawerTitle`

Selector: `andes-drawer-title`

The drawer's heading (`<h2>`). Registers itself
with the enclosing `AndesDrawer` so the panel's `aria-labelledby` points at it.

Content slots: `default`

### `AndesDrawerTrigger`

Selector: `[andesDrawerTrigger]`

Marks an element as the drawer's trigger. Composes
`AndesOverlayTriggerPrimitive` (positioning anchor + ARIA `aria-expanded`/
`aria-controls`/`aria-haspopup`) and toggles the drawer on click.

```html
<andes-drawer>
  <button andesDrawerTrigger>Open</button>
  …
</andes-drawer>
```

## Tokens it reads

`--andes-color-accent`, `--andes-color-border`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-muted-foreground`, `--andes-color-panel-shadow`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-secondary`, `--andes-drawer-drag-touch`, `--andes-drawer-gutter`, `--andes-drawer-padding`, `--andes-drawer-push-distance`, `--andes-drawer-size`, `--andes-font-family`, `--andes-motion-duration-1800ms`, `--andes-motion-duration-mid`, `--andes-motion-duration-slow`, `--andes-px-1`, `--andes-px-10`, `--andes-px-180`, `--andes-px-2`, `--andes-px-378`, `--andes-px-40`, `--andes-radius-full`, `--andes-radius-sm`, `--andes-radius-xl`, `--andes-size-0-5`, `--andes-size-1`, `--andes-size-1-5`, `--andes-size-10`, `--andes-size-3`, `--andes-size-3-5`, `--andes-size-4`, `--andes-size-5`, `--andes-size-7`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-space-5`, `--andes-text-font-size`, `--andes-text-line-height`, `--andes-z-index-lifted`, `--andes-z-index-raised`
