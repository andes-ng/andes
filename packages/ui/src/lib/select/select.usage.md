## Use it for

Picking one or several values from a list that opens on demand, inside a form or a filter bar.

## Not for

- Two to five options that should all stay visible: `andes-radio-group` or `andes-segmented`.
- A text field with suggestions while typing: `andes-combobox`.
- Options arranged as a tree: `andes-tree-select` or `andes-cascader`.
- A list of actions: `andes-dropdown-menu`.

## Example

```html
<andes-select aria-label="Region" [options]="regions" [(value)]="region" />
```
