# dialog: AndesAlertDialogCountdown

### `AndesAlertDialogCountdown`

Selector: `andes-alert-dialog-countdown`

A pause before a destructive action unlocks: the action stays unavailable for
`seconds`, with a visible count and a thin progress bar. The countdown starts each time
the dialog opens.

```html
<andes-alert-dialog-countdown [seconds]="5" />
```

The ticking is not read aloud second by second; a screen reader hears the wait once
when it starts and once when the action unlocks. Under `prefers-reduced-motion` the
bar steps instead of gliding.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `seconds` | input | `number` | `5` | How long the action stays unavailable, in whole seconds. |
| `label` | input | `string` | `'You can continue in {seconds}s.'` | Shown while waiting. `{seconds}` is the time left. |
| `readyLabel` | input | `string` | `'You can continue now.'` | Shown, and announced, once the action unlocks. |
| `startLabel` | input | `string` | `'You can continue in {seconds} seconds.'` | Announced once when the wait starts. `{seconds}` is the whole wait. |
