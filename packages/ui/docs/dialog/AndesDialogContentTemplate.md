# dialog: AndesDialogContentTemplate

### `AndesDialogContentTemplate`

Selector: `[andesDialogContent]`

Marks the `<ng-template>` holding a dialog's surface, so the body is only
instantiated while the dialog is open.

Written as a structural directive on the surface itself, which keeps the
consumer's markup to one line:

```html
<andes-dialog-content *andesDialogContent> ... </andes-dialog-content>
```
