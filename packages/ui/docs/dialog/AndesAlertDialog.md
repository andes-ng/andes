# dialog: AndesAlertDialog

### `AndesAlertDialog`

Selector: `andes-alert-dialog`

Root of the Alert Dialog compound: a modal that interrupts the user and expects
an explicit answer, for destructive confirmations.

Deliberately more restrictive than `AndesDialog`: it renders
`role="alertdialog"` and refuses outside-click dismissal, so the only ways out
are its own actions (or Escape). Both come from the shared overlay's
`alert-dialog` preset rather than from config assembled here, and outside-click
dismissal is not exposed as an input — re-enabling it would erase the semantic
distinction the component exists for.

```html
<andes-alert-dialog>
  <button type="button" andesAlertDialogTrigger>Delete project</button>

  <andes-alert-dialog-content *andesAlertDialogContent>
    <div andesAlertDialogHeader>
      <h2 andesAlertDialogTitle>Delete this project?</h2>
      <p andesAlertDialogDescription>This cannot be undone.</p>
    </div>

    <div andesAlertDialogFooter>
      <button type="button" andesAlertDialogCancel>Cancel</button>
      <button type="button" andesAlertDialogAction (click)="destroy()">Delete</button>
    </div>
  </andes-alert-dialog-content>
</andes-alert-dialog>
```

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `tone` | input | `AndesAlertDialogTone \| null` | `null` | What kind of interruption this is. Colours the status icon (`andes-alert-dialog-icon`) and the countdown bar; the surface itself stays neutral. It is purely visual: the title and description still have to say what is at stake. |
| `initialFocus` | input | `AndesAlertDialogInitialFocus \| null` | `null` | The control that receives focus on open, overriding the DOM order (which already puts the safe Cancel first when it precedes the action). `'input'` targets the confirmation phrase field. Takes effect on the next open. |
| `actionsLayout` | input | `AndesDialogActionsLayout` | `'end'` | How the built-in footer (`footer="default"`) lays its buttons out: `'end'` (default), `'stretch'` or `'stacked'`. Your own `[andesAlertDialogFooter]` takes `layout` itself. |
| `open` | two-way | `boolean` | `false` | Two-way open state (`[(open)]`). |
| `closeOnEscape` | input | `boolean` | `true` | Escape closes the dialog. |
| `lockScroll` | input | `boolean` | `true` | Block document scroll while open. |
| `size` | input | `AndesDialogSize` | `'md'` | Max-width step of the surface. |
| `width` | input | `AndesDialogWidth \| null` | `null` | Explicit surface width, overriding `size`: px number, CSS length, or a per-breakpoint map (`{ xs: '90%', md: 640 }`). |
| `centered` | input | `boolean` | `true` | Centre the surface vertically. On by default; set it off to park the surface near the top of the viewport, where it does not jump as its content grows. |
| `mask` | input | `boolean` | `true` | Render the backdrop scrim. Takes effect on the next open. Without it the page behind stays visible but is still inert: focus stays trapped and scroll stays locked. |
| `maskClass` | input | `string \| readonly string[] \| null` | `null` | Extra class (or classes) on the backdrop scrim, for restyling the mask - a gradient instead of the flat dim, say. Takes effect on the next open. |
| `maskBlur` | input | `boolean` | `false` | Blur the page behind the backdrop scrim, on top of dimming it. Takes effect on the next open, and only while `mask` is on. |
| `zIndex` | input | `number \| null` | `null` | Explicit `z-index` for the dialog and its backdrop, overriding the `--andes-z-index-modal` layer. Reach for it only to stack above third-party overlays, since the token layers already order andes-ng's own. |
| `loading` | input | `boolean` | `false` | Replace the body with a skeleton while its data loads, keeping the header (so the dialog stays labelled) and hiding the footer. |
| `fullscreen` | two-way | `boolean` | `false` | Fill the viewport edge to edge instead of floating as a card: the surface drops its width, height cap and rounded corners. Two-way (`[(fullscreen)]`), so the built-in maximize control (`maximizable`) and the consumer stay in sync. |
| `maximizable` | input | `boolean` | `false` | Render a maximize/restore control beside the "x" that toggles `fullscreen`. Only the default dialog surface has one: an alert dialog has no controls in its corner. |
| `destroyOnClose` | input | `boolean` | `true` | Destroy the surface's content when the dialog closes, re-creating it on the next open. On by default, because an Angular template view only exists while attached and lazy creation is what this component always did. Turn it off to keep form state and child components alive across a close. |
| `forceRender` | input | `boolean` | `false` | Create the surface's content up front, before the first open, and keep it alive from then on: child components are constructed (and can start loading data) before the user asks for the dialog. |
| `restoreFocusTo` | input | `HTMLElement \| null` | `null` | Element focus returns to on close, overriding the trigger. |
| `restoreFocus` | input | `boolean` | `true` | Return focus to the trigger (or `restoreFocusTo`) when the dialog closes. Turn it off when the close navigates away or moves focus somewhere of its own. |
| `trapFocus` | input | `boolean` | `true` | Keep Tab and Shift+Tab inside the surface while it is open. On by default, as a modal requires; switch it off only for a surface that hosts a widget managing focus itself across the page (an embedded editor, a third-party picker). Initial focus still moves into the surface either way. Takes effect on the next open. |
| `footer` | input | `AndesDialogFooterOption` | `null` | The footer rendered after the content. See `AndesDialogFooterOption`. |
| `okText` | input | `string` | `'OK'` | Built-in footer: OK label. |
| `cancelText` | input | `string` | `'Cancel'` | Built-in footer: Cancel label. |
| `okType` | input | `AndesButtonVariant` | `'primary'` | Built-in footer: OK button variant; `'danger'` marks a destructive confirm. |
| `okDisabled` | input | `boolean` | `false` | Built-in footer: disable OK. |
| `cancelDisabled` | input | `boolean` | `false` | Built-in footer: disable Cancel. |
| `confirmLoading` | input | `boolean` | `false` | Built-in footer: OK shows a spinner and is inert. |
| `cancelLoading` | input | `boolean` | `false` | Built-in footer: Cancel shows a spinner. |
| `showCancel` | input | `boolean` | `true` | Built-in footer: render the Cancel button. Off gives an OK-only acknowledgement. |
| `autoFocusButton` | input | `AndesDialogAutoFocusButton` | `null` | Built-in footer: button that receives initial focus instead of the first tabbable element. |
| `okButtonProps` | input | `AndesDialogButtonProps \| null` | `null` | Built-in footer: extra OK button settings (size, ghost, accessible name, classes) beyond the dedicated inputs. See `AndesDialogButtonProps`. |
| `cancelButtonProps` | input | `AndesDialogButtonProps \| null` | `null` | Built-in footer: extra Cancel button settings. See `AndesDialogButtonProps`. |
| `opened` | output | `void` | — | Emits after the dialog has opened. |
| `closed` | output | `AndesOverlayCloseReason` | — | Emits why the dialog closed, after it has closed and focus has been restored. There is no exit animation to wait for. |
| `ok` | output | `void` | — | The built-in OK button (or a custom footer's `ok()`) was activated. Does not close the dialog, so async work can finish first: set `open` to false when the work is done, typically after toggling `confirmLoading` around it. |
| `cancelled` | output | `AndesOverlayCloseReason` | — | The user backed out: Escape, a backdrop/outside click, the built-in "x" or the built-in Cancel (or an alert dialog's `andesAlertDialogCancel`). Emits the close reason, just before `closed`. |
| `afterOpenChange` | output | `boolean` | — | Emits `true` once the open transition has finished and `false` once the dialog has closed. |

Content slots: `default`

## Types

```ts
type AndesAlertDialogInitialFocus = 'cancel' | 'action' | 'input';

type AndesAlertDialogTone = 'danger' | 'warning' | 'info' | 'success';

type AndesDialogActionsLayout = 'end' | 'stretch' | 'stacked';

type AndesDialogAutoFocusButton = 'ok' | 'cancel' | null;

type AndesDialogBreakpoint =
  'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'xxxl';

interface AndesDialogButtonProps {
  /** Visual variant. For OK this overrides `okType`; Cancel defaults to `'secondary'`. */
  readonly variant?: AndesButtonVariant;
  /** Control size. Default `'md'`. */
  readonly size?: AndesButtonSize;
  /** Render the transparent, outlined form of the variant. */
  readonly ghost?: boolean;
  /** Disable the button. */
  readonly disabled?: boolean;
  /** Show a spinner and make the button inert. */
  readonly loading?: boolean;
  /** Accessible name, when the visible label alone is ambiguous. */
  readonly ariaLabel?: string;
  /** Extra classes on the button's host element. */
  readonly className?: string;
}

interface AndesDialogFooterActions {
  readonly ok: () => void;
  readonly cancel: () => void;
}

interface AndesDialogFooterContext {
  /** The same object as the named fields, for `let-actions`. */
  readonly $implicit: AndesDialogFooterActions;
  /** Runs the OK action (the root's `ok` output, or a service dialog's `onOk`). */
  readonly ok: () => void;
  /** Runs the Cancel action: emits `cancelled` and closes. */
  readonly cancel: () => void;
  /** The built-in OK button, for `ngTemplateOutlet`. */
  readonly okButton?: TemplateRef<void>;
  /** The built-in Cancel button, for `ngTemplateOutlet`. */
  readonly cancelButton?: TemplateRef<void>;
  /**
   * The built-in pair exactly as the default footer renders it (Cancel only when
   * `showCancel` is on), for `ngTemplateOutlet`.
   */
  readonly defaultButtons?: TemplateRef<void>;
}

type AndesDialogFooterOption =
  'default' | TemplateRef<AndesDialogFooterContext> | null;

type AndesDialogSize = 'sm' | 'md' | 'lg' | 'xl';

type AndesDialogWidth =
  number | string | Partial<Record<AndesDialogBreakpoint, number | string>>;
```
