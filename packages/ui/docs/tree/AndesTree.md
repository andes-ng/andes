# tree: AndesTree

### `AndesTree`

Selector: `andes-tree`

A tree view: a hierarchy of nodes that expand and collapse, can be selected, checked,
filtered, loaded on demand and reordered by dragging.

```html
<andes-tree
  [nodes]="nodes"
  checkable
  [(expandedKeys)]="expanded"
  [(checkedKeys)]="checked"
  aria-label="Warehouses"
/>
```

## Data

`nodes` is a plain array of {@link AndesTreeNode} objects (`key`, `title`, `children`, and the
optional `icon`, `disabled`, `selectable`, `checkable`, `disableCheckbox` and `isLeaf`). Data
with other property names is read through `fieldNames`. A custom `andesTreeNode` template draws
the node content instead of the title.

## State

`expandedKeys`, `selectedKeys`, `checkedKeys` and `loadedKeys` are two-way models. Checking
cascades by default: a parent is checked when all its children are and half-checked when some
are; `checkStrictly` makes every node independent. `checkedKeys` holds the fully checked nodes
(parents included); `halfCheckedKeys()` the partly checked parents.

## Keyboard

The tree follows the WAI-ARIA treeview pattern with a roving tabindex: arrow keys move
between the visible nodes, Right / Left open, close or step to the child / parent, Home / End
jump to the ends, Enter selects (or toggles a node that cannot be selected), Space checks or
selects, `*` opens every sibling and typing jumps to the next matching title. With dragging
on, Alt + arrow keys move the focused node: Up / Down past a sibling, Right into the sibling
above it, Left out to its parent's level.

## Moving nodes

A drop (or an Alt + arrow move) emits `nodeDrop`; the tree never changes `nodes` itself. Apply
the move to your data - `andesMoveTreeNode()` returns the moved copy - and once the node
shows up in its new place the tree announces it and, after a keyboard move, keeps focus on it.

```ts
onDrop(event: AndesTreeDropEvent) {
  const moved = andesMoveTreeNode(this.nodes(), event.dragKey, event.targetKey, event.position);
  if (moved) this.nodes.set(moved);
}
```

## Large trees

`virtualScroll` renders only the rows in view (the tree then needs a `height`); every row still
reports its level, position and set size so assistive technology sees the whole tree.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `nodes` | input | `AndesTreeNode[]` | `[]` | The nodes. The tree only reads them: a drop is reported through `nodeDrop`. |
| `fieldNames` | input | `AndesTreeFieldNames \| undefined` | `undefined` | Renames the properties read from each node. |
| `expandedKeys` | two-way | `AndesTreeKey[]` | `[]` | — |
| `selectedKeys` | two-way | `AndesTreeKey[]` | `[]` | — |
| `checkedKeys` | two-way | `AndesTreeKey[]` | `[]` | Fully checked nodes. Parents are included when everything below them is checked. |
| `loadedKeys` | two-way | `AndesTreeKey[]` | `[]` | Nodes whose children have been loaded (or that `loadData` has been called for). |
| `disabledKeys` | input | `readonly AndesTreeKey[]` | `[]` | Nodes to treat as disabled on top of their own `disabled` flag: not selectable, checkable or draggable, still expandable. The tree select uses it to lock the rest of the tree once its `maxCount` is reached. |
| `autoExpandParent` | input | `boolean` | `false` | Opens the ancestors of every key in `expandedKeys`, writing them into the model, so a deep key alone is enough to show its node. While it is on, a parent cannot close over an open descendant; turn it off once the user starts opening and closing branches. |
| `defaultExpandAll` | input | `boolean` | `false` | Open every node that has children, once, when the first nodes arrive. |
| `multiple` | input | `boolean` | `false` | Select several nodes: a click toggles a node, Shift + click adds a range. A directory tree works like a file browser instead: a click selects only that node, Ctrl / Cmd + click adds or removes one, and Shift + click selects the range from the last clicked node. From the keyboard, Space and Enter act as a click and Ctrl / Cmd + Space as a Ctrl / Cmd + click. |
| `selectable` | input | `boolean` | `true` | `false` turns selection off (a checkable tree often wants that). |
| `deselectable` | input | `boolean` | `true` | Whether clicking the selected node again clears the selection. |
| `checkable` | input | `boolean` | `false` | — |
| `checkStrictly` | input | `boolean` | `false` | Checking a node affects only that node, not its parents or children. |
| `showLine` | input | `boolean` | `false` | Connector lines between parents and children, and a boxed +/- switcher. |
| `showLeafIcon` | input | `boolean \| TemplateRef<AndesTreeNodeContext>` | `false` | With `showLine`, draws an icon in each leaf's switcher, where the line would otherwise run on to the label: `true` for a file glyph, or a template (it gets the node context) of your own. A leaf's tick then stops at the icon, as a parent's stops at its box. |
| `showIcon` | input | `boolean` | `false` | Show node icons, with a folder or file when a node has none of its own. |
| `directory` | input | `boolean` | `false` | File-browser look and feel: folder and file icons, rows whose hover and selected fill span the full width (the selected one solid), a click opens a folder, and with `multiple`, Ctrl / Cmd + click to add to the selection. |
| `blockNode` | input | `boolean` | `false` | Rows (and their hover and selected background) span the full width. |
| `density` | input | `AndesTreeDensity` | `'default'` | — |
| `expandAction` | input | `AndesTreeExpandAction \| undefined` | `undefined` | What toggles a parent besides its switcher. Directory trees default to `'click'`. |
| `draggable` | input | `boolean \| ((node: AndesTreeNode) => boolean)` | `false` | Lets nodes be dragged to reorder or re-parent them. A function picks which nodes. |
| `dragHandle` | input | `boolean` | `true` | Draws a grip of six dots at the start of every row while dragging is on, so rows read as movable; the grip and the node's content both start a drag. `false` hides the grips. |
| `allowDrop` | input | `AndesTreeAllowDrop \| undefined` | `undefined` | Veto a drop; the default allows every drop that is not into the node's own subtree. |
| `loadData` | input | `AndesTreeLoadData \| undefined` | `undefined` | Loads the children of a node that has not got any yet, the first time it opens. |
| `loading` | input | `boolean` | `false` | Shows the loading state in place of the nodes (for the initial fetch). |
| `filter` | input | `string` | `''` | Text to filter by, ignoring case and accents. |
| `filterFn` | input | `((node: AndesTreeNode, query: string) => boolean) \| undefined` | `undefined` | Replaces the default title match. |
| `filterMode` | input | `AndesTreeFilterMode` | `'filter'` | `'filter'` hides non-matching branches; `'highlight'` keeps every node and only marks. |
| `highlightMatches` | input | `boolean` | `true` | — |
| `expandOnFilter` | input | `boolean` | `true` | Open the ancestors of the matches when the filter changes. |
| `virtualScroll` | input | `boolean` | `false` | Render only the visible rows. Needs a `height`. |
| `height` | input | `string \| number` | `320` | Height of the scrolling area when `virtualScroll` is on (a number is px). |
| `nodeTemplate` | input | `TemplateRef<AndesTreeNodeContext> \| undefined` | `undefined` | — |
| `iconTemplate` | input | `TemplateRef<AndesTreeNodeContext> \| undefined` | `undefined` | — |
| `switcherIcon` | input | `TemplateRef<AndesTreeNodeContext> \| undefined` | `undefined` | Replaces the expand arrow of every branch, with or without `showLine`. Draw it pointing toward the inline end: it turns a quarter when the node opens and mirrors in right-to-left, as the default chevron does. The context is the node's, `expanded` and `loading` included; a loading node still shows the spinner. |
| `labels` | input | `Partial<AndesTreeLabels>` | `{}` | — |
| `emptyContent` | input | `TemplateRef<unknown> \| null \| undefined` | `undefined` | What an empty tree shows instead of the tray and the `empty` label: a template. `null` shows nothing at all (a loading tree still shows its spinner); unset keeps the tray. |
| `classNames` | input | `Partial<Record<AndesTreePart, string>>` | `{}` | Classes for the tree's parts: `root`, every row (`item`), its `itemIcon` and `itemTitle`. They are added beside the tree's own classes; style them from a global stylesheet. |
| `styles` | input | `Partial<Record<AndesTreePart, Record<string, string \| number>>>` | `{}` | Inline styles for the same parts, as `{ item: { 'font-weight': 600 } }`. |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `nodeClick` | output | `AndesTreeNodeEvent` | — | A node was clicked (before selection and expansion react). |
| `nodeDoubleClick` | output | `AndesTreeNodeEvent` | — | — |
| `nodeContextMenu` | output | `AndesTreeNodeEvent` | — | — |
| `nodeExpand` | output | `AndesTreeExpandEvent` | — | A node opened or closed. |
| `nodeSelect` | output | `AndesTreeSelectEvent` | — | A node was selected or deselected by the user. |
| `nodeCheck` | output | `AndesTreeCheckEvent` | — | A node was checked or unchecked by the user. |
| `nodeLoaded` | output | `AndesTreeLoadEvent` | — | A node's children finished loading. |
| `nodeLoadError` | output | `AndesTreeLoadErrorEvent` | — | — |
| `nodeDragStart` | output | `AndesTreeDragEvent` | — | A drag started on a node (`node` is the dragged one). |
| `nodeDragEnter` | output | `AndesTreeDragEvent` | — | The pointer, dragging a node, entered a node's row. |
| `nodeDragOver` | output | `AndesTreeDragEvent` | — | The drop the pointer would make changed: another node, or another part of one (`position`, `null` where nothing can be dropped). Emitted on change, not on every `dragover`. |
| `nodeDragLeave` | output | `AndesTreeDragEvent` | — | The pointer, dragging a node, left a node's row. |
| `nodeDragEnd` | output | `AndesTreeDragEvent` | — | The drag ended, dropped or not (`node` is the dragged one). |
| `nodeDrop` | output | `AndesTreeDropEvent` | — | A node was dropped, or moved from the keyboard. Apply the move to `nodes`. |

## Types

```ts
type AndesTreeAllowDrop = (info: AndesTreeDropInfo) => boolean;

interface AndesTreeCheckEvent {
  node: AndesTreeNode;
  key: AndesTreeKey;
  checked: boolean;
  checkedKeys: AndesTreeKey[];
  halfCheckedKeys: AndesTreeKey[];
  checkedNodes: AndesTreeNode[];
}

type AndesTreeDensity = 'default' | 'compact';

interface AndesTreeDragEvent {
  /** The node the event is about: the dragged one, or the one the pointer is over. */
  node: AndesTreeNode;
  key: AndesTreeKey;
  dragNode: AndesTreeNode;
  dragKey: AndesTreeKey;
  /** Where the dragged node would land on `node`; `null` when it cannot be dropped there. */
  position: AndesTreeDropPosition | null;
  event: DragEvent;
}

interface AndesTreeDropEvent extends AndesTreeDropInfo {
  /** Whether the move came from a pointer drop or from the keyboard. */
  via: 'pointer' | 'keyboard';
}

interface AndesTreeDropInfo {
  dragNode: AndesTreeNode;
  dragKey: AndesTreeKey;
  targetNode: AndesTreeNode;
  targetKey: AndesTreeKey;
  position: AndesTreeDropPosition;
}

type AndesTreeDropPosition = 'before' | 'inside' | 'after';

type AndesTreeExpandAction = 'click' | 'doubleClick' | false;

interface AndesTreeExpandEvent {
  node: AndesTreeNode;
  key: AndesTreeKey;
  expanded: boolean;
  expandedKeys: AndesTreeKey[];
}

interface AndesTreeFieldNames {
  key?: string;
  title?: string;
  children?: string;
}

type AndesTreeFilterMode = 'filter' | 'highlight';

type AndesTreeKey = string | number;

interface AndesTreeLabels {
  /** Shown when there are no nodes (or the filter matches none). */
  empty: string;
  /** Shown instead of the nodes while `loading` is on, and as the busy spinner's label. */
  loading: string;
  /** Announced when a filter changes. */
  results: (count: number) => string;
  /** Announced when a drag starts. */
  grabbed: (title: string) => string;
  /** Announced once a dropped (or keyboard-moved) node shows up in its new place. */
  moved: (
    title: string,
    position: AndesTreeDropPosition,
    targetTitle: string,
  ) => string;
}

type AndesTreeLoadData = (
  node: AndesTreeNode,
) => Promise<unknown> | Observable<unknown> | void;

interface AndesTreeLoadErrorEvent extends AndesTreeLoadEvent {
  error: unknown;
}

interface AndesTreeLoadEvent {
  node: AndesTreeNode;
  key: AndesTreeKey;
}

interface AndesTreeNode {
  /** Identifies the node. Without one the node's position path (`'0-2-1'`) is its key. */
  key?: AndesTreeKey;
  /** Text shown for the node. Rename it with `fieldNames`. */
  title?: string;
  children?: AndesTreeNode[];
  /**
   * A short glyph (an emoji, a single character) or a template drawn before the title. Shown
   * when `showIcon` (or `directory`) is on; without one the default folder / file icons are used.
   */
  icon?: string | TemplateRef<AndesTreeNodeContext>;
  /** Not selectable, checkable or draggable; it can still be expanded. */
  disabled?: boolean;
  /** `false` keeps a node from being selected. */
  selectable?: boolean;
  /** `false` hides the node's checkbox in a checkable tree. */
  checkable?: boolean;
  /** Shows the checkbox but ignores clicks; the node keeps whatever state it has. */
  disableCheckbox?: boolean;
  /**
   * Forces the node to be treated as a leaf (`true`) or as expandable (`false`) regardless of its
   * children; the latter is how a lazily loaded parent is shown before its children arrive.
   */
  isLeaf?: boolean;
  [field: string]: unknown;
}

interface AndesTreeNodeContext {
  /** The node's data object. */
  $implicit: AndesTreeNode;
  node: AndesTreeNode;
  key: AndesTreeKey;
  /** The node's title text, read through `fieldNames`. */
  title: string;
  /** 1 for a root node. */
  level: number;
  expanded: boolean;
  selected: boolean;
  checked: boolean;
  /** A parent whose descendants are only partly checked. */
  indeterminate: boolean;
  loading: boolean;
  disabled: boolean;
  isLeaf: boolean;
  /** The active filter text (empty when there is none). */
  query: string;
  /** The title split around the filter matches, ready to render with highlighting. */
  segments: AndesTreeTextSegment[];
}

interface AndesTreeNodeEvent {
  node: AndesTreeNode;
  key: AndesTreeKey;
  event: MouseEvent;
}

type AndesTreePart = 'root' | 'item' | 'itemIcon' | 'itemTitle';

interface AndesTreeSelectEvent {
  node: AndesTreeNode;
  key: AndesTreeKey;
  selected: boolean;
  selectedKeys: AndesTreeKey[];
  selectedNodes: AndesTreeNode[];
}

interface AndesTreeTextSegment {
  text: string;
  match: boolean;
}
```
