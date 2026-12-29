# toast

## Use it for

Brief, non-blocking feedback after something happened: call `AndesToastService` (notifications) or `AndesMessageService` (short messages) and mount one `andes-toast-viewport` in the app.

## Not for

- Information that must stay in the page: `andes-alert`.
- A decision the person has to make before going on: `andes-alert-dialog` or `andes-popconfirm`.

## Import

```ts
import { AndesToastViewport } from '@andes-ng/ui';
```

## Example

```html
<!-- Once, in the root component -->
<andes-toast-viewport position="bottom-right" />

<!-- save() ends with: inject(AndesToastService).success('Changes saved.'),
     with the service injected in a class field -->
<andes-button (click)="save()">Save</andes-button>
```

## API

### `AndesToastViewport`

Selector: `andes-toast-viewport`

Mount this once, e.g. near the root of an app (`app.html`), to render both toast flavors:
the notifications `AndesToastService` manages (one fixed stack per placement in use) and
the compact messages `AndesMessageService` manages (always top-center). Fixed-position,
always-visible, and deliberately *not* built on `AndesOverlayPrimitive` - see the
ADR-style note below.

```html
<!-- app.html, once -->
<router-outlet />
<andes-toast-viewport position="bottom-right" />
```

```ts
// anywhere else
private readonly toasts = inject(AndesToastService);
this.toasts.success('Changes saved.');
inject(AndesMessageService).success('Copied.');
```

Rendering requires this explicit mount point, which keeps toasts inside the app's own
component tree (SSR-safe, no `ApplicationRef` side-attachment) - the same
trade-off `<router-outlet>` makes. Pass `container` to have the viewport move itself into
another element (a shadow root's host, a micro-frontend's mount node) - it still covers the
whole screen.

Keyboard: the `hotkey` (default `Alt+T`) moves focus to the newest toast, which expands a
deck and holds every countdown until focus leaves; Escape dismisses the focused toast and
hands focus back to where it was.

## Why not `AndesOverlayPrimitive`

The shared overlay primitive is built around one `OverlayRef` per component instance,
opened by a trigger and closed with focus restored to it - the shape Dialog, Popover and
Dropdown Menu all share. A toast stack doesn't fit that shape on any axis that matters:

- It renders an arbitrary-length, independently-timed *list* of items, not one
  open/closed piece of content - there's no single `TemplateRef`/`ComponentType` to hand
  `open()`, and reusing the primitive would mean one `AndesOverlayPrimitive` (and one CDK
  `OverlayRef`, focus trap, scroll strategy) per toast, torn down and recreated constantly.
- It must never trap focus, show a backdrop, or lock page scroll - a toast is
  non-modal by definition, so most of what the primitive exists to manage
  (`ConfigurableFocusTrap`, backdrop styling, `disposeOnNavigation`) is dead weight here.
- There's no anchor to position against; the viewport just sits in a fixed corner.
  `position: fixed` escapes normal document flow on its own (mounting this deep in an
  app's component tree doesn't change where it renders on screen, aside from the same
  `transform`-on-an-ancestor caveat any `position: fixed` element has) - CDK's overlay
  container buys nothing over that for this shape.

`--andes-z-index-toast` still comes from the same token scale the primitive's
`AndesOverlayLayer`s use, so a toast still stacks correctly above dialogs/popovers/etc.
without either side hard-coding a number.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `position` | input | `AndesToastPosition \| undefined` | `undefined` | Where notifications without their own `placement` go. Default: the global `placement` from `provideAndesToastConfig()` (built-in `'bottom-right'`). |
| `hotkey` | input | `string \| false` | `'Alt+T'` | Chord that focuses the newest toast, e.g. `'Alt+T'` or `'Ctrl+Shift+N'`. `false` turns it off. Default `'Alt+T'`. |
| `container` | input | `string \| HTMLElement \| null` | `null` | An element (or a selector for one) the viewport moves itself into, so toasts render inside it rather than where the viewport is declared. The toasts are still fixed to the screen. |

## Types

```ts
type AndesToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';
```

## Also exported

- `ANDES_MESSAGE_CONFIG`: App-wide defaults for `AndesMessageService`, also adjustable with its `config()`.
- `ANDES_TOAST_CONFIG`: App-wide defaults for `AndesToastService` (notifications), set once at bootstrap and adjustable later with `config()`. Prefer `provideAndesToastConfig()` over providing this directly; the service still reads it when it's absent.
- `AndesMessageService`: Compact, single-line status messages pinned to the top-center of the screen, exposed as a static-style API for lightweight operation feedback ("Saved", "Copied to clipboard"). Rendered by the same `AndesToastViewport` as notifications (mount it once), in its own top-center region.
- `AndesToastService`: Imperative notification queue with a static-style API (title + message, corner placements, actions). Injectable anywhere (`providedIn: 'root'`) to show toasts; `AndesToastViewport` renders them. For the compact single-line `message` flavor, use `AndesMessageService`.
- `provideAndesMessageConfig`: Global defaults for `AndesMessageService`. Messages always render top-center.
- `provideAndesToastConfig`: ```ts bootstrapApplication(App, { providers: [provideAndesToastConfig({ placement: 'top-right', duration: 8000 })], }); ```

## Tokens it reads

`--andes-color-border`, `--andes-color-card`, `--andes-color-card-foreground`, `--andes-color-danger`, `--andes-color-danger-text`, `--andes-color-focus-ring`, `--andes-color-info`, `--andes-color-info-text`, `--andes-color-muted-foreground`, `--andes-color-success`, `--andes-color-success-text`, `--andes-color-warning-hover`, `--andes-color-warning-text`, `--andes-font-family`, `--andes-font-size-sm`, `--andes-font-weight-medium`, `--andes-font-weight-regular`, `--andes-line-height-sm`, `--andes-motion-duration-cycle`, `--andes-motion-duration-cycle-reduced`, `--andes-motion-duration-mid`, `--andes-motion-duration-slow`, `--andes-motion-ease-in-out`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-lg`, `--andes-radius-sm`, `--andes-shadow-popup`, `--andes-shadow-popup-inverse`, `--andes-size-0-5`, `--andes-size-16`, `--andes-size-2-25`, `--andes-size-2-5`, `--andes-size-3`, `--andes-size-3-25`, `--andes-size-3-5`, `--andes-size-4`, `--andes-size-5`, `--andes-size-6`, `--andes-size-7`, `--andes-size-90`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-space-5`, `--andes-text-line-height`, `--andes-toast-duration`, `--andes-toast-progress-bg`, `--andes-toast-radius`, `--andes-toast-shadow`, `--andes-toast-width`, `--andes-z-index-stack-front`, `--andes-z-index-toast`
