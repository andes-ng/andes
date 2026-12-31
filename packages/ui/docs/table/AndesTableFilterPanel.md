# table: AndesTableFilterPanel

### `AndesTableFilterPanel`

Selector: `[andesTableFilterPanel]`

Marks projected content as the body of an `andes-table-filter` panel. Inside,
inject `AndesTableFilter` to read `draft()` and call `setDraft`, `confirm`,
`reset` or `close`.

```html
<andes-table-filter column="tags" label="Filter tags">
  <my-tag-picker andesTableFilterPanel />
</andes-table-filter>
```
