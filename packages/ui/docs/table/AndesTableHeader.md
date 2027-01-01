# table: AndesTableHeader

### `AndesTableHeader`

Selector: `thead[andesTableHeader]`

Styles a native `<thead>`. Only ever applied to a real `<thead>`, so the implicit
`rowgroup` role and the header/body association come from the element itself.

It is also the drop zone for column reordering (`AndesTable.reorderable`): a
horizontal CDK drop list whose items are the header cells, each a CDK drag
(see `AndesTableHead`). It stays disabled - inert - unless the table is
reorderable, and never lets a column land on a fixed or unkeyed one.
