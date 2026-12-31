# dialog: AndesDialogContent

### `AndesDialogContent`

Selector: `andes-dialog-content`

The dialog's surface. Carries `role="dialog"`, `aria-modal="true"` and the
`aria-labelledby`/`aria-describedby` pointing at the title and description
parts, and renders the built-in close control.

Styles are unencapsulated on purpose: every part inside it (header, title,
footer) is consumer markup projected from the consumer's own view, which an
encapsulated stylesheet could not reach. Class names are namespaced
`andes-dialog*` to keep that safe.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `showCloseButton` | input | `boolean` | `true` | Render the built-in close ("x") control. Activating it counts as a cancel (emits the root's `cancelled`). |
| `closeLabel` | input | `string` | `'Close'` | Accessible label for the built-in close control. |
| `maximizeLabel` | input | `string` | `'Maximize'` | Accessible label for the maximize control (`maximizable` on the root). |
| `restoreLabel` | input | `string` | `'Restore'` | Accessible label for the maximize control while the dialog is fullscreen. |
| `closeDisabled` | input | `boolean` | `false` | Render the built-in close control but disable it, for a step the user must not abandon midway (a payment being captured). Escape and outside clicks are separate switches: turn off `closeOnEscape`/`closeOnOutsideClick` on the root as well. |
| `closeIcon` | input | `TemplateRef<unknown> \| null` | `null` | Replaces the built-in "x" glyph. The button, its label and its hit area stay the component's, so the icon should be decorative (`aria-hidden="true"`). |

Content slots: `default`
