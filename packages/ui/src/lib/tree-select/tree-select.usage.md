## Use it for

Picking one or several values from a hierarchy shown in a panel that opens on demand, inside a form or a filter bar.

## Not for

- A flat list of options: `andes-select`.
- Choosing one path level by level, in columns: `andes-cascader`.
- A hierarchy that should stay on the screen: `andes-tree`.

## Example

```html
<andes-tree-select
  aria-label="Department"
  placeholder="Choose a department"
  [nodes]="departments"
  [(value)]="department"
  showSearch
/>
```
