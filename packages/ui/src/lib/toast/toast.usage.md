## Use it for

Brief, non-blocking feedback after something happened: call `AndesToastService` (notifications) or `AndesMessageService` (short messages) and mount one `andes-toast-viewport` in the app.

## Not for

- Information that must stay in the page: `andes-alert`.
- A decision the person has to make before going on: `andes-alert-dialog` or `andes-popconfirm`.

## Example

```html
<!-- Once, in the root component -->
<andes-toast-viewport position="bottom-right" />

<!-- save() ends with: inject(AndesToastService).success('Changes saved.'),
     with the service injected in a class field -->
<andes-button (click)="save()">Save</andes-button>
```
