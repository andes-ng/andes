# dialog: AndesAlertDialogAcknowledge

### `AndesAlertDialogAcknowledge`

Selector: `andes-alert-dialog-acknowledge`

"I understand this cannot be undone": a checkbox that keeps the alert dialog's action
unavailable until it is ticked. The label is the projected content.

```html
<andes-alert-dialog-acknowledge>
  I understand that deleted projects cannot be restored.
</andes-alert-dialog-acknowledge>
```

Add one per consequence for a confirmation that has several; every box has to be
ticked. The box clears whenever the dialog closes, so each opening asks again.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `checked` | two-way | `boolean` | `false` | Whether the box is ticked. Two-way bindable. |
| `requirement` | input | `string` | `'Tick the box to confirm that you understand.'` | What the blocked action tells the user is missing. |

Content slots: `default`
