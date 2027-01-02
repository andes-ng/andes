## Use it for

Moving many items between an available list and a selected list, with search and select all, and `loading` while the items are on their way. It works with `formControlName` and `ngModel`; the value is the array of target keys.

## Not for

- Picking a few values from a compact field: `andes-select` with `mode="multiple"`.
- Options arranged as a tree: `andes-tree-select`.
- A handful of options that stay visible: `andes-checkbox`.

## Example

```html
<!-- items: [{ key: 'ana', title: 'Ana' }, { key: 'luis', title: 'Luis' }] -->
<andes-transfer
  aria-label="Team members"
  [dataSource]="items"
  [(targetKeys)]="memberKeys"
  [titles]="['Available', 'Selected']"
  showSearch
/>
```
