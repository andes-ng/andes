# table: AndesTableRangeFilter

### `AndesTableRangeFilter`

Selector: `andes-table-range-filter`

Number range filter body: a minimum and a maximum, either left open. Writes
`[min, max]` (`null` for an open end), or nothing when both are empty.
Match rows with `andesRangeFilter(row => row.total)`; a server reads the same
state with `andesReadRangeFilter`. OK stays disabled while a field is not a
number or the minimum exceeds the maximum.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `minLabel` | input | `string` | `'Min'` | — |
| `maxLabel` | input | `string` | `'Max'` | — |
| `minPlaceholder` | input | `string` | `''` | — |
| `maxPlaceholder` | input | `string` | `''` | — |
