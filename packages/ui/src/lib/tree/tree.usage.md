## Use it for

Browsing, selecting or checking items in a hierarchy that stays visible on the screen.

## Not for

- Picking from a hierarchy inside a form field: `andes-tree-select` or `andes-cascader`.
- A reporting structure drawn as a chart: `andes-org-chart`.
- Records compared by columns: `andes-table`.

## Example

```html
<andes-tree
  aria-label="Folders"
  [nodes]="folders"
  checkable
  [(checkedKeys)]="checked"
/>
```
