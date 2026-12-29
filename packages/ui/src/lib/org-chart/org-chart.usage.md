## Use it for

Drawing a reporting hierarchy as connected cards that can be panned, zoomed, expanded, searched and exported.

## Not for

- A hierarchy browsed as an indented list: `andes-tree`.
- Picking a node in a form field: `andes-tree-select`.
- A linear sequence of stages: `andes-steps`.

## Example

```html
<andes-org-chart
  aria-label="Company organization"
  [data]="organization"
  [(search)]="query"
  (nodeClick)="openProfile($event)"
/>
```
