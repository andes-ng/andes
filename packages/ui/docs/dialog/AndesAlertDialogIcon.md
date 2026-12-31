# dialog: AndesAlertDialogIcon

### `AndesAlertDialogIcon`

Selector: `andes-alert-dialog-icon`

The status icon for the dialog's `tone`: the filled disc `andes-alert` and the dialog
service draw, with a cross for danger, an exclamation mark for warning, an "i" for info
and a check for success, so the tone never rests on colour alone. Place it first in the
header; the header makes room for it. Decorative - the title says what is at stake.

```html
<div andesAlertDialogHeader>
  <andes-alert-dialog-icon />
  <h2 andesAlertDialogTitle>Delete project acme-web?</h2>
</div>
```

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `tone` | input | `AndesAlertDialogTone \| null` | `null` | Overrides the dialog's tone. |

## Types

```ts
type AndesAlertDialogTone = 'danger' | 'warning' | 'info' | 'success';
```
