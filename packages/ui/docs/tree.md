# tree

## Use it for

Browsing, selecting or checking items in a hierarchy that stays visible on the screen.

## Not for

- Picking from a hierarchy inside a form field: `andes-tree-select` or `andes-cascader`.
- A reporting structure drawn as a chart: `andes-org-chart`.
- Records compared by columns: `andes-table`.

## Import

```ts
import { AndesTree, AndesTreeNodeTemplate } from '@andes-ng/ui';
```

## Example

```html
<andes-tree
  aria-label="Folders"
  [nodes]="folders"
  checkable
  [(checkedKeys)]="checked"
/>
```

## Parts

Read the page of each part you write.

| Part | Selector |
| --- | --- |
| [`AndesTree`](tree/AndesTree.md) | `andes-tree` |
| [`AndesTreeNodeTemplate`](tree/AndesTreeNodeTemplate.md) | `ng-template[andesTreeNode]` |

## Also exported

- `andesCheckedKeysByStrategy`: Narrows the checked keys to what a consumer wants reported: `all` every checked node, `parent` only the topmost ones (a checked folder stands for everything in it), `child` only the leaves.
- `andesConductCheck`: Works out the full check state from the keys a consumer considers checked.
- `andesCreateTreeIndex`: Resolves a tree of node objects into keyed entries: each carries its level, its position among its siblings, its parent and its resolved flags. A node without a key gets its position path (`'0-2-1'`) as one. Nodes whose keys are in `disabledKeys` are resolved as disabled, as though their own `disabled` flag were set.
- `andesFilterTree`: Filters a tree: a node is shown when it matches, when something below it matches (so a match is never orphaned from its ancestors), or when it sits under a match (a matched folder shows its contents). `expand` lists the nodes that must be open to reveal a match.
- `andesFindTreeEntry`: Finds a node's entry by key.
- `andesFindTreeNode`: Finds a node object by key.
- `andesFlattenEntries`: Flattens already indexed entries into rows, depth first. Position and set size count only the entries `include` lets through, so a filtered tree still reports correct `aria-posinset` and `aria-setsize`.
- `andesFlattenTree`: Flattens a tree of nodes into rows, depth first, each with its level, its position among its siblings and the connector-line flags. Without `expandedKeys` every node is returned; with it, only the nodes whose ancestors are all expanded (the rows a tree shows).
- `andesGetExpandableKeys`: The keys of every node that has children: what "expand all" opens.
- `andesGetTreeAncestors`: The entries above a node, from the root down to its parent.
- `andesGetTreeDescendants`: Every entry below a node, depth first.
- `andesGetTreePath`: The keys from the root down to a node, the node included: the branches to open before the node can be shown. Empty when no node has the key.
- `andesHighlightSegments`: Splits text around the places a query matches, ignoring case and accents, so a template can wrap the matches in a mark. Text with no match, or an empty query, comes back as one segment.
- `andesIsTreeDescendantOrSelf`: Whether `candidate` is `entry` itself or lies anywhere below it.
- `andesMoveTreeNode`: Returns a copy of the tree with one node moved before, inside (as the first child of) or after another. Only the arrays along the changed paths are copied. `null` when the move makes no sense: a missing key, or a node dropped onto itself or into its own subtree.
- `andesToggleCheck`: The check state after one node is checked or unchecked. Unchecking also clears the node's ancestors, so a parent whose children were all checked does not re-check the node on the way back down.
- `andesTreeFromFlat`: Builds `nodes` from flat data, where each item names its parent by id (`{ id, pId, title }`) instead of holding its children - rows from a table, say.
- `andesTreeTitleMatches`: Whether a title contains the query, ignoring case and accents.

## Tokens it reads

`--andes-color-background`, `--andes-color-border`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-input`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-primary`, `--andes-color-primary-foreground`, `--andes-color-primary-subtle`, `--andes-color-primary-text`, `--andes-font-family`, `--andes-font-weight-medium`, `--andes-motion-duration-0-01ms`, `--andes-motion-duration-1400ms`, `--andes-motion-duration-cycle-reduced`, `--andes-motion-duration-mid`, `--andes-motion-duration-slow`, `--andes-motion-ease-in`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-2`, `--andes-px-3`, `--andes-px-8`, `--andes-px-9999`, `--andes-radius-md`, `--andes-radius-sm`, `--andes-shadow-md`, `--andes-shadow-popup-compact`, `--andes-size-1`, `--andes-size-1-5`, `--andes-size-3`, `--andes-size-3-5`, `--andes-size-4`, `--andes-size-6`, `--andes-size-7`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-swatch-0f172a`, `--andes-swatch-2563eb`, `--andes-swatch-64748b`, `--andes-swatch-cbd5e1`, `--andes-swatch-f1f5f9`, `--andes-swatch-white`, `--andes-text-font-size`, `--andes-text-line-height`, `--andes-tree-background-fallback`, `--andes-tree-foreground-fallback`, `--andes-tree-input-fallback`, `--andes-tree-muted-fallback`, `--andes-tree-muted-foreground-fallback`, `--andes-tree-primary-fallback`, `--andes-tree-primary-foreground-fallback`, `--andes-tree-shadow-md-fallback`, `--andes-z-index-behind`, `--andes-z-index-lifted`, `--andes-z-index-raised`
