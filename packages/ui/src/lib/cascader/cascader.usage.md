## Use it for

Picking one or several paths through a hierarchy, one column per level, from a field that opens on demand: country, region and city.

## Not for

- A flat list of options: `andes-select`.
- A hierarchy browsed as an expandable tree in a field: `andes-tree-select`.
- A tree that stays visible on the page: `andes-tree`.

## Example

```html
<andes-cascader
  aria-label="Location"
  [options]="locations"
  [(value)]="location"
  placeholder="Choose a city"
  allowClear
/>
```
