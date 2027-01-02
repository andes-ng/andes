## Use it for

Read-only label and value pairs of one record, such as an order header or a settings summary.

## Not for

- Several records compared by the same columns: `andes-table`.
- Values the person edits: `andes-form-field` with its control.

## Example

```html
<andes-descriptions title="Order 4012" bordered [column]="{ xs: 1, md: 2 }">
  <andes-description-item label="Customer"
    >Lucia Paredes</andes-description-item
  >
  <andes-description-item label="Region">Lima</andes-description-item>
  <andes-description-item label="Notes" span="filled"
    >Leave at reception</andes-description-item
  >
</andes-descriptions>
```
