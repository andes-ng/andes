# dialog: AndesAlertDialogAction

### `AndesAlertDialogAction`

Selector: `[andesAlertDialogAction]`

The affirmative action. Closes the alert dialog;
bind your own `(click)` for the work it confirms.

On its own it is the plain confirm button: one click, the dialog closes. Around it
sit the guards that make a click harder to get wrong, all opt-in:

- **Gates.** With a gating part in the dialog (`andes-alert-dialog-confirm-phrase`,
  `-acknowledge`, `-countdown`) the action is unavailable until every gate is
  satisfied. It stays focusable (`aria-disabled`, never `disabled`) and its
  description says what is missing; an early attempt shakes it and is announced.
- **`confirm`.** An asynchronous handler. The dialog stays open with the action
  showing a spinner until the promise settles; resolving closes it, rejecting keeps
  it open with the failure in `andes-alert-dialog-error` so the user can retry.
- **`holdDuration`.** A deliberate press-and-hold (pointer, touch or Space/Enter),
  with a progress fill. Releasing early cancels.
- **`armDelay`.** Ignores activation for a moment after the dialog opens, so an
  Enter still held from the trigger cannot confirm it.

For an asynchronous confirmation with the built-in footer instead, use the root's
`footer="default"`, `(ok)` and `[confirmLoading]`, or
`AndesDialogService.confirm()` with an `onOk` that returns a promise.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `confirm` | input | `(() => unknown) \| null` | `null` | The work this action confirms. Return a promise to keep the dialog open, with the action in its pending state, until it settles: resolving closes the dialog, rejecting (or throwing) keeps it open and shows the failure so the user can retry. Any other return value closes the dialog at once, like an action without one. |
| `errorMessage` | input | `string \| ((error: unknown) => string) \| null` | `null` | Replaces the message shown when `confirm` fails: a fixed text, or a function of what was rejected. By default the rejection's own message is used. |
| `holdDuration` | input | `number` | `0` | Milliseconds the action must be pressed and held before it confirms; `0` (default) is a plain click. Space and Enter hold too, and a screen reader that can only "click" starts a cancellable countdown of the same length instead. |
| `holdMessages` | input | `Partial<AndesAlertDialogHoldMessages>` | `{}` | Texts the hold announces; any subset overrides the defaults. |
| `armDelay` | input | `number` | `0` | Milliseconds after the dialog opens during which the action ignores activation (clicks and Enter alike), so a key still held down from the trigger cannot answer the dialog. `0` (default) is off; 300 is a good value for a destructive action. |

## Types

```ts
interface AndesAlertDialogHoldMessages {
  /** Announced when the hold starts. */
  readonly start: string;
  /** Announced when the hold is released before it completes. */
  readonly release: string;
  /**
   * Announced when a screen reader activates the action without a real press and hold.
   * `{seconds}` is replaced with the hold time.
   */
  readonly assistive: string;
}
```
