## Use it for

Asking for a quick confirmation next to the control that triggered a small, low-stakes action.

## Not for

- A consequential or irreversible decision that must block the screen: `andes-alert-dialog`.
- Showing information or controls that are not a yes or no question: `andes-popover`.
- Reporting the result after the action ran: `AndesToastService`.

## Example

```html
<andes-popconfirm
  title="Archive this project?"
  okText="Archive"
  (confirm)="archive()"
>
  <andes-button variant="outline" andesPopconfirmTrigger>Archive</andes-button>
</andes-popconfirm>
```
