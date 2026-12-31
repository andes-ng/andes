## Use it for

Records compared by the same columns, with sorting, filtering, selection or pagination.

## Not for

- Laying out a screen: use CSS grid or flex.
- A hierarchy with no columns: `andes-tree`.

## Example

```html
<andes-table>
  <caption andesTableCaption>
    Recent invoices
  </caption>
  <thead andesTableHeader>
    <tr andesTableRow>
      <th andesTableHead>Invoice</th>
      <th andesTableHead align="end">Total</th>
    </tr>
  </thead>
  <tbody andesTableBody>
    @for (row of rows; track row.id) {
    <tr andesTableRow>
      <td andesTableCell>{{ row.id }}</td>
      <td andesTableCell align="end">{{ row.total }}</td>
    </tr>
    }
  </tbody>
</andes-table>
```
