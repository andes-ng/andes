# dialog: AndesAlertDialogConfirmPhrase

### `AndesAlertDialogConfirmPhrase`

Selector: `andes-alert-dialog-confirm-phrase`

"Type the name to confirm": a labelled field that keeps the alert dialog's action
unavailable until what is typed equals `phrase`. The pattern GitHub uses to delete a
repository and Vercel or AWS use for projects and buckets - a deliberate act of
reading that a button click is not.

```html
<andes-alert-dialog-confirm-phrase phrase="acme-web" />
```

The phrase is shown in a monospace chip the user can read, and select, without the field stealing focus. A wrong entry
is only flagged once it has stopped being a prefix of the phrase (or the field lost
focus), so typing the right thing never shows an error on the way. Match and mismatch
are announced through the field's own status line, Enter in the field activates the
action, and `blockPaste` makes the user type the text rather than paste it.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `phrase` | input | `string` | `required` | The text the user has to type. |
| `label` | input | `string` | `'Type {phrase} to confirm.'` | The label. `{phrase}` is replaced by the phrase, shown in its monospace chip; put it where it belongs in your language. Without the token the label is used as is. |
| `placeholder` | input | `string \| undefined` | `undefined` | Placeholder of the field. |
| `ignoreCase` | input | `boolean` | `false` | Ignore letter case. |
| `trim` | input | `boolean` | `true` | Ignore whitespace around the typed text. On by default. |
| `blockPaste` | input | `boolean` | `false` | Refuse pasted and dropped text, so the phrase has to be typed. |
| `matchedMessage` | input | `string` | `'Matches. You can continue.'` | Said (and shown) once the text matches. |
| `mismatchMessage` | input | `string` | `"That doesn't match yet."` | Shown once the text can no longer become the phrase by typing more. |
| `pasteBlockedMessage` | input | `string` | `'Pasting is turned off. Type the text to continue.'` | Announced when a paste is refused under `blockPaste`. |
| `value` | two-way | `string` | `''` | What has been typed. Two-way bindable. |
