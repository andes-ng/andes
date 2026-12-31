# tree: AndesTreeNodeTemplate

### `AndesTreeNodeTemplate`

Selector: `ng-template[andesTreeNode]`

Marks the `ng-template` that draws a node's content, in place of its plain title. The switcher,
checkbox and icon stay the tree's own.

```html
<andes-tree [nodes]="nodes">
  <ng-template andesTreeNode let-node let-selected="selected">
    {{ node.title }} <small>{{ node['count'] }}</small>
  </ng-template>
</andes-tree>
```
