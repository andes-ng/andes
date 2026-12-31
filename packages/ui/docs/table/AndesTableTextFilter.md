# table: AndesTableTextFilter

### `AndesTableTextFilter`

Selector: `andes-table-text-filter`

Text search filter body: an operator (contains, equals, starts with...) and a
query. Writes `[operator, text]` to the column's filter, or nothing while the
query is empty. Match rows with `andesTextFilter(row => row.name)`; a server
reads the same state with `andesReadTextFilter`. Enter applies.

```html
<andes-table-filter column="client" label="Filter client">
  <andes-table-text-filter placeholder="Client name" />
</andes-table-filter>
```

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `operators` | input | `readonly AndesTextFilterOperator[]` | `[ 'contains', 'equals', 'startsWith', ]` | Operators offered, in order; the first is the default. One hides the picker. |
| `operatorLabels` | input | `Readonly<Record<AndesTextFilterOperator, string>>` | `DEFAULT_OPERATOR_LABELS` | Visible names of the operators. |
| `operatorLabel` | input | `string` | `'Condition'` | Accessible name of the operator picker. |
| `placeholder` | input | `string` | `'Search'` | Placeholder and accessible name of the query field. |

## Types

```ts
type AndesTextFilterOperator =
  'contains' | 'equals' | 'startsWith' | 'endsWith' | 'notContains';
```
