## Use it for

Moving through a long set of records one page at a time, with an optional page size changer, quick jumper and total.

## Not for

- Stages of a flow that are completed in order: `andes-steps`.
- Switching between different views of a screen: `andes-tabs`.
- Showing where a page sits in a hierarchy: `andes-breadcrumb`.

## Example

```html
<andes-pagination
  [total]="total"
  [(current)]="page"
  [(pageSize)]="pageSize"
  showSizeChanger
/>
```
