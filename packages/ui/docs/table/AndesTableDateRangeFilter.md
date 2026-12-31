# table: AndesTableDateRangeFilter

### `AndesTableDateRangeFilter`

Selector: `andes-table-date-range-filter`

Date range filter body: a first and a last day, either left open, picked with
the library date picker. Writes `[from, to]` as `YYYY-MM-DD` (`null` for an
open end), or nothing when both are empty. Match rows with
`andesDateRangeFilter(row => row.issued)`; a server reads the same state with
`andesReadDateRangeFilter`. Both days are inclusive.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `fromLabel` | input | `string` | `'From'` | — |
| `toLabel` | input | `string` | `'To'` | — |
