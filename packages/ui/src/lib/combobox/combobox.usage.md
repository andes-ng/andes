## Use it for

A text field that filters a list of suggestions while the person types and keeps the picked value, single or multiple. It can also accept free text or create new options.

## Not for

- Picking from a short list without typing: `andes-select`.
- Suggestions after a trigger character inside longer text: `andes-mentions`.
- A search box with no suggestion list: `andes-input-search`.
- Hierarchical options: `andes-cascader` or `andes-tree-select`.

## Example

```html
<andes-combobox
  aria-label="Assignee"
  [options]="people"
  [(value)]="assigneeId"
  placeholder="Search people"
  allowClear
/>
```
