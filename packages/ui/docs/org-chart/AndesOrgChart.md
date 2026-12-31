# org-chart: AndesOrgChart

### `AndesOrgChart`

Selector: `andes-org-chart`

An organization chart: people as cards, reports below (or beside) their manager, connected
by lines, on a canvas that pans and zooms.

- **Data**: nested items with `children`, or flat rows with `parentId`
  (`dataFormat="flat"`); every field name is configurable through `fieldNames`.
- **Layout**: a tidy tree for cards of any size, vertical or horizontal, reversed, right to
  left; compact or hanging teams of leaves; assistants beside the stem.
- **Interaction**: expand and collapse with the toggle, selection, search with the
  path to the root highlighted, pan by dragging, zoom with the wheel, a pinch or the
  floating controls, and lazy loading of reports.
- **Keyboard** (the WAI-ARIA tree pattern, following the reading order rather than the
  picture): Up/Down previous/next card, Right/Left expand or go to the first report /
  collapse or go to the manager (mirrored right to left), Home/End, `*` expands the
  siblings, typing jumps by name, Alt+Down/Alt+Up expand/collapse, Enter/Space select,
  `+`/`-` zoom and `0` fits the chart. A card that receives focus is panned into view.
- **Toolbar**: a floating bar of tools that `controlItems` picks and orders (zoom, fit, reset, full
  screen, capture of the view, export menu, print, expand all, collapse all, open to a level,
  search with previous / next, overview map), placed in any corner (`controlsPosition`, logical, so
  it mirrors right to left) as a column or a row (`controlsOrientation`). Every text is in `labels`.
  Your own controls go in the `andesOrgChartToolbar` template, in the top start corner next to it.
- **Saving**: `exportImage` / `download` take `scope: 'view'` (what is on screen) or `'chart'` (the
  whole chart, exact even when windowed up to `exportExactLimit` cards); `print()` prints the whole
  chart on one page; `enterFullscreen()` / `toggleFullscreen()` use the Fullscreen API.
- **Teams**: `focusNode(key)` isolates one person's team with a trail back, `nodeActions` gives a
  card a menu, and `expandToLevel(n)` opens the chart down to a level.
- **Large charts**: with more than `virtualizeAbove` visible cards only the cards and connectors
  near the viewport are in the page, so panning, zooming, searching and expanding cost what is
  on screen rather than the size of the organization. Moving focus to a card that is not
  rendered renders it and pans it into view.

Styling is through CSS custom properties (`--andes-org-chart-*`), see the stylesheet.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `data` | input | `T \| readonly T[] \| null \| undefined` | `undefined` | Nested items (one root or several), or flat rows when `dataFormat` is `flat`. |
| `dataFormat` | input | `AndesOrgChartDataFormat` | `'nested'` | `nested` (default): items carry their reports in `children`; `flat`: rows name a `parentId`. |
| `fieldNames` | input | `AndesOrgChartFieldNames \| null \| undefined` | `undefined` | Where each fact is read from on an item; partial, merged over the defaults. |
| `secondaryLinks` | input | `readonly AndesOrgChartSecondaryLink[]` | `[]` | Dotted-line relations between any two nodes, drawn over the tree. |
| `loadChildren` | input | `AndesOrgChartLoadChildren<T> \| null` | `null` | Fetches a node's reports the first time it is expanded. Nodes without children are then expandable unless their `isLeaf` field is `true`. May return an array, a promise or an observable; the toggle shows a spinner meanwhile. |
| `orientation` | input | `AndesOrgChartOrientation` | `'vertical'` | `vertical` (default): reports below; `horizontal`: reports beside, towards the inline end. |
| `reversed` | input | `boolean` | `false` | Grow upwards (vertical) or towards the inline start (horizontal). |
| `direction` | input | `AndesOrgChartDirection` | `'auto'` | `auto` (default) follows the closest `dir` attribute. |
| `connector` | input | `AndesOrgChartConnectorStyle` | `'elbow'` | `elbow` (default), `straight` or `curved`. |
| `connectorRadius` | input | `number` | `6` | Corner radius of elbow connectors, in pixels. |
| `nodeSize` | input | `AndesOrgChartNodeSize<T>` | `DEFAULT_NODE_SIZE` | Card size, fixed or per item. Default 240 x 72. |
| `nodeGap` | input | `number` | `24` | Space between sibling cards. |
| `subtreeGap` | input | `number` | `40` | Space between neighbouring subtrees (cousins). |
| `levelGap` | input | `number` | `56` | Space between a manager and the reports. |
| `leafLayout` | input | `AndesOrgChartLeafLayout` | `'tree'` | `tree` (default), `compact` (two columns) or `hanging` (one column) for all-leaf teams. |
| `leafLayoutMinCount` | input | `number` | `2` | Fewest all-leaf reports before `leafLayout` applies. |
| `levelColors` | input | `readonly string[]` | `[]` | Accent colors by depth (cycled); a node's own `color` field wins. |
| `expanded` | two-way | `readonly AndesOrgChartKey[] \| undefined` | `undefined` | Keys of the expanded nodes; two-way bindable. Leave it unbound to start from `defaultExpandDepth` / `expandAll`. |
| `defaultExpandDepth` | input | `number` | `2` | How many levels start expanded when `expanded` is not given: 2 shows three levels. |
| `expandAll` | input | `boolean` | `false` | Start with every node expanded (wins over `defaultExpandDepth`). |
| `collapsible` | input | `boolean` | `true` | Whether teams can be expanded and collapsed. `false` hides the toggle and keeps every team open (lazy teams are fetched as soon as they are shown). |
| `expandOnClick` | input | `boolean` | `false` | Clicking a card also expands or collapses it (the toggle always does). |
| `selectionMode` | input | `AndesOrgChartSelectionMode` | `'single'` | `single` (default), `multiple`, `checkbox` or `none`. |
| `selected` | two-way | `readonly AndesOrgChartKey[]` | `[]` | Keys of the selected nodes; two-way bindable. |
| `search` | two-way | `string` | `''` | Highlights matching cards, dims the rest and lights the path up to the root. Two-way bindable: the search field of the bar writes to it, and a value bound to it replaces what was typed. |
| `searchFn` | input | `((node: T, query: string) => boolean) \| null` | `null` | Custom match; defaults to name or title containing the query (case and accent blind). |
| `searchExpand` | input | `boolean` | `true` | Expand the managers of every match so the matches are visible. |
| `toggleCount` | input | `AndesOrgChartToggleCount` | `'none'` | The optional count next to the toggle icon: `none` (default), `direct` or `total`. |
| `fitOnInit` | input | `boolean` | `true` | Fit the whole chart in view once it first has data and a size. |
| `scaleExtent` | input | `readonly [number, number]` | `[0.1, 2]` | Smallest and largest zoom. |
| `zoomStep` | input | `number` | `1.25` | Zoom factor of one zoom step (buttons, keys). |
| `pannable` | input | `boolean` | `true` | Drag the background or a card to pan. |
| `zoomable` | input | `boolean` | `true` | Zoom with the wheel, a pinch, the keys and the controls. |
| `wheel` | input | `AndesOrgChartWheel` | `'zoom'` | What the plain mouse wheel does: `zoom` (default) or `pan`. |
| `controls` | input | `boolean` | `true` | Show the floating bar. Off hides every tool; `controlItems`, `zoomable` and `exportable` choose what is on it. |
| `controlItems` | input | `readonly AndesOrgChartControl[]` | `ANDES_ORG_CHART_DEFAULT_CONTROLS` | The tools of the floating bar and their order (see {@link AndesOrgChartControl}): `zoom`, `fit`, `reset`, `fullscreen`, `capture`, `export`, `print`, `expandAll`, `collapseAll`, `expandLevel`, `search`, `minimap` and `divider`. The default is the zoom, fit, reset and export bar. `zoomable="false"` and `exportable="false"` still take `zoom` and `export` off it. |
| `controlsPosition` | input | `AndesOrgChartControlsPosition` | `'bottom-end'` | The corner the bar floats in; `start` and `end` follow the text direction. |
| `controlsOrientation` | input | `AndesOrgChartControlsOrientation` | `'vertical'` | `vertical` (default) stacks the tools in a column, `horizontal` lays them out in a row. |
| `exportable` | input | `boolean` | `true` | Add an export menu (PNG, JPG, WebP, SVG) to the floating controls. |
| `exportFilename` | input | `string` | `'org-chart'` | The name, without extension, of the files the bar saves. |
| `captureFormat` | input | `AndesOrgChartExportFormat \| "ask"` | `'ask'` | What the `capture` tool saves. `'ask'` (default) opens a menu of formats (PNG, JPG, WebP, SVG); a format (`png`, `jpeg`, `webp` or `svg`) makes it one click that saves that format. |
| `exportExactLimit` | input | `number` | `2000` | Up to this many visible cards, exporting or printing the whole chart is exact even when the chart is windowed: the cards that are not near the viewport are put in the page for the moment it takes to copy them. A larger chart is exported as the drawn summary of {@link AndesOrgChart.exportSvg}, which keeps every card but not the exact look. |
| `fullscreenFit` | input | `boolean` | `true` | Whether the chart is framed again when it enters and leaves full screen. |
| `minimap` | two-way | `boolean` | `false` | Shows the overview of the whole chart; two-way bindable, and the `minimap` tool toggles it. |
| `controlTooltips` | input | `boolean` | `true` | Show a tooltip, with the keyboard shortcut where there is one, on the tools of the bar. |
| `nodeActions` | input | `AndesOrgChartNodeActions<T> \| null` | `null` | The entries of the menu a card opens on right click, the context menu key or Shift+F10 (see {@link AndesOrgChartNodeActions}); choosing one emits `nodeAction`. Without entries the browser's own menu is left alone. |
| `focusedKey` | two-way | `AndesOrgChartKey \| null` | `null` | The team the chart is isolated on: only that person and their reports are drawn, with a trail back to the whole chart. `null` shows everyone. Two-way bindable; see {@link AndesOrgChart.focusNode}. |
| `focusTrail` | input | `boolean` | `true` | Show the trail above the chart while a team is isolated. |
| `focusOnDblClick` | input | `boolean` | `false` | Double clicking a card isolates its team. |
| `animated` | input | `boolean` | `true` | Animate moves, expansion and zoom (always off under reduced motion). |
| `animationDuration` | input | `number` | `280` | Length of the animations, in milliseconds. |
| `virtualizeAbove` | input | `number` | `DEFAULT_VIRTUALIZE_ABOVE` | With more visible cards than this, only the cards and connectors near the viewport are in the page (every card keeps its `aria-posinset` and `aria-setsize`, and keyboard focus, `scrollToNode` and `fitView` still reach the ones that are not). Pass `Infinity` to always render every card. |
| `nodeTemplate` | input | `TemplateRef<AndesOrgChartNodeContext<T>> \| null` | `null` | Replaces the content of every card (or use `<ng-template andesOrgChartNode>`). |
| `toggleTemplate` | input | `TemplateRef<AndesOrgChartNodeContext<T>> \| null` | `null` | Replaces the whole toggle content (or use `<ng-template andesOrgChartToggle>`). |
| `toggleIconTemplate` | input | `TemplateRef<AndesOrgChartToggleIconContext<T>> \| null` | `null` | Replaces only the toggle icon (or use `<ng-template andesOrgChartToggleIcon>`); receives `{ $implicit: expanded, node }`. |
| `toolbarTemplate` | input | `TemplateRef<unknown> \| null` | `null` | Extra controls of your own in the top start corner (or use `<ng-template andesOrgChartToolbar>`), next to the built-in bar: when the bar is in that corner too, they sit beside (a vertical bar) or under it (a horizontal one). |
| `emptyTemplate` | input | `TemplateRef<unknown> \| null` | `null` | Shown without data (or use `<ng-template andesOrgChartEmpty>`). |
| `connectorTemplate` | input | `TemplateRef<AndesOrgChartConnectorContext<T>> \| null` | `null` | Replaces every connector (or use `<ng-template andesOrgChartConnector>`). |
| `nodeClass` | input | `AndesOrgChartNodeClass<T> \| null` | `null` | Extra classes on every card, or per item. |
| `connectorClass` | input | `AndesOrgChartConnectorClass<T> \| null` | `null` | Extra classes on every connector, or per link. |
| `aria-label` | input | `string \| undefined` | `undefined` | Accessible name of the tree. |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | Id(s) of the element(s) naming the tree. |
| `labels` | input | `Partial<AndesOrgChartLabels>` | `{}` | Texts of the built-in controls, for translation. |
| `nodeClick` | output | `AndesOrgChartNodeEvent<T>` | — | — |
| `nodeDblClick` | output | `AndesOrgChartNodeEvent<T>` | — | — |
| `nodeContextMenu` | output | `AndesOrgChartNodeEvent<T>` | — | — |
| `nodeHover` | output | `AndesOrgChartHoverEvent<T>` | — | — |
| `nodeExpand` | output | `AndesOrgChartExpandEvent<T>` | — | — |
| `nodeSelect` | output | `AndesOrgChartSelectEvent<T>` | — | — |
| `loadError` | output | `AndesOrgChartLoadErrorEvent<T>` | — | — |
| `viewportChange` | output | `AndesOrgChartViewport` | — | Emitted after every pan or zoom. |
| `nodeAction` | output | `AndesOrgChartNodeActionEvent<T>` | — | A card's menu (see `nodeActions`) had an entry chosen. |
| `fullscreenChange` | output | `boolean` | — | Emitted when the chart enters or leaves full screen. |
| `exported` | output | `AndesOrgChartExportEvent` | — | Emitted after the bar or `download()` saved a file. |
| `exportError` | output | `AndesOrgChartExportErrorEvent` | — | Emitted when saving or printing from the bar failed. |

## Types

```ts
type AndesOrgChartConnectorClass<T> =
  string | ((link: AndesOrgChartConnectorInfo<T>) => string | null | undefined);

interface AndesOrgChartConnectorContext<T = unknown> {
  /** The SVG path data of the connector, ready for `<svg:path [attr.d]="d">`. */
  readonly $implicit: string;
  readonly d: string;
  readonly from: AndesOrgChartKey;
  readonly to: AndesOrgChartKey;
  /** `tree`, `assistant`, `stack`, or `secondary` for a dotted-line link. */
  readonly kind: AndesOrgChartLinkKind | 'secondary';
  readonly fromData: T;
  readonly toData: T;
  /** Lies on a search path. */
  readonly highlighted: boolean;
}

interface AndesOrgChartConnectorInfo<T> {
  readonly from: AndesOrgChartKey;
  readonly to: AndesOrgChartKey;
  readonly kind: AndesOrgChartLinkKind | 'secondary';
  readonly fromData: T;
  readonly toData: T;
}

type AndesOrgChartConnectorStyle = 'elbow' | 'straight' | 'curved';

type AndesOrgChartControl =
  | 'zoom'
  | 'fit'
  | 'reset'
  | 'fullscreen'
  | 'capture'
  | 'export'
  | 'print'
  | 'expandAll'
  | 'collapseAll'
  | 'expandLevel'
  | 'search'
  | 'minimap'
  | 'divider';

type AndesOrgChartControlsOrientation = 'vertical' | 'horizontal';

type AndesOrgChartControlsPosition =
  'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';

type AndesOrgChartDataFormat = 'nested' | 'flat';

type AndesOrgChartDirection = 'auto' | 'ltr' | 'rtl';

interface AndesOrgChartExpandEvent<T> {
  readonly node: AndesOrgChartNodeContext<T>;
  readonly expanded: boolean;
}

interface AndesOrgChartExportErrorEvent {
  readonly error: unknown;
}

interface AndesOrgChartExportEvent {
  readonly format: AndesOrgChartExportFormat;
  readonly scope: AndesOrgChartExportScope;
  /** The file name, with its extension. */
  readonly filename: string;
  readonly blob: Blob;
}

type AndesOrgChartExportFormat = 'svg' | 'png' | 'jpeg' | 'webp';

type AndesOrgChartExportScope = 'chart' | 'view';

interface AndesOrgChartFieldNames {
  /** Unique key of the node (`id`). Numbers and strings are different keys. */
  readonly id?: string;
  /** Key of the manager, for flat data (`parentId`). Empty or unknown means a root. */
  readonly parentId?: string;
  /** Nested reports, for nested data (`children`). */
  readonly children?: string;
  /** Person's name, also used for initials, typeahead and search (`name`). */
  readonly name?: string;
  /** Role or job title (`title`). */
  readonly title?: string;
  /** Photo URL; without one the card shows initials (`avatar`). */
  readonly avatar?: string;
  /** Accent color of the card, any CSS color (`color`). */
  readonly color?: string;
  /** The node cannot be selected or toggled and is announced as disabled (`disabled`). */
  readonly disabled?: string;
  /** The node can be expanded and focused but not selected (`readonly`). */
  readonly readonly?: string;
  /** The node is an assistant, placed beside its manager's stem (`assistant`). */
  readonly assistant?: string;
  /** With `loadChildren`: `true` marks a node that never has reports to load (`isLeaf`). */
  readonly isLeaf?: string;
}

interface AndesOrgChartHoverEvent<T> extends AndesOrgChartNodeEvent<T> {
  readonly hovered: boolean;
}

type AndesOrgChartKey = string | number;

interface AndesOrgChartLabels {
  // View
  readonly zoomIn: string;
  readonly zoomOut: string;
  readonly fit: string;
  readonly reset: string;
  readonly fullscreen: string;
  readonly exitFullscreen: string;
  readonly minimap: string;
  readonly hideMinimap: string;
  // Save and print
  readonly capture: string;
  readonly export: string;
  readonly exportPng: string;
  readonly exportJpeg: string;
  readonly exportWebp: string;
  readonly exportSvg: string;
  readonly print: string;
  // Expansion
  readonly expandAll: string;
  readonly collapseAll: string;
  readonly expandLevel: string;
  readonly levelOption: string;
  // Search
  readonly search: string;
  readonly searchPlaceholder: string;
  readonly searchClose: string;
  readonly previousMatch: string;
  readonly nextMatch: string;
  readonly matchCount: string;
  readonly matchTotal: string;
  readonly noMatches: string;
  // Focus on a team
  readonly focusAll: string;
  readonly focusTrail: string;
  readonly focusedTeam: string;
  // Group and states
  readonly controls: string;
  readonly empty: string;
  readonly loading: string;
}

type AndesOrgChartLeafLayout = 'tree' | 'hanging' | 'compact';

type AndesOrgChartLinkKind = 'tree' | 'assistant' | 'stack';

type AndesOrgChartLoadChildren<T> = (
  node: T,
) =>
  | PromiseLike<readonly T[]>
  | AndesOrgChartSubscribable<readonly T[]>
  | readonly T[];

interface AndesOrgChartLoadErrorEvent<T> {
  readonly node: AndesOrgChartNodeContext<T>;
  readonly error: unknown;
}

interface AndesOrgChartNodeActionEvent<T> {
  /** The `key` of the chosen entry. */
  readonly action: string;
  /** The card the menu was opened on. */
  readonly node: AndesOrgChartNodeContext<T>;
  /** The click or key press that chose the entry. */
  readonly event: Event;
}

type AndesOrgChartNodeActions<T> =
  | readonly AndesDropdownMenuItemDef[]
  | ((
      node: AndesOrgChartNodeContext<T>,
    ) => readonly AndesDropdownMenuItemDef[]);

type AndesOrgChartNodeClass<T> =
  | string
  | ((
      node: T,
      context: AndesOrgChartNodeContext<T>,
    ) => string | readonly string[] | null | undefined);

interface AndesOrgChartNodeContext<T = unknown> {
  /** The consumer's own data item, so `let-person` gives it directly. */
  readonly $implicit: T;
  /** The data item again, under a name. */
  readonly data: T;
  readonly key: AndesOrgChartKey;
  /** 1 for a root, as announced through `aria-level`. */
  readonly level: number;
  readonly name: string;
  readonly title: string;
  readonly avatar: string | null;
  /** One or two letters from the name, for an avatar without a photo. */
  readonly initials: string;
  /** The node's accent color: its own `color` field, else the level color, else `null`. */
  readonly color: string | null;
  /** Direct reports known so far (assistants included). */
  readonly childCount: number;
  /** Everyone below the node, at any depth (known nodes only). */
  readonly descendantCount: number;
  readonly expanded: boolean;
  /** Has reports, or reports that `loadChildren` can still fetch. */
  readonly expandable: boolean;
  /** `loadChildren` is fetching this node's reports. */
  readonly loading: boolean;
  /** Selected, or in `checkbox` mode checked. */
  readonly selected: boolean;
  /** Matches the current `search`. */
  readonly matched: boolean;
  /** Lies on the path from a search match up to the root. */
  readonly highlighted: boolean;
  readonly disabled: boolean;
  readonly readonly: boolean;
  readonly assistant: boolean;
  /** Expands or collapses the node, as the toggle does. */
  readonly toggle: () => void;
  /** Selects or deselects the node, as a click does. */
  readonly select: () => void;
}

interface AndesOrgChartNodeEvent<T> {
  readonly node: AndesOrgChartNodeContext<T>;
  readonly event: Event;
}

type AndesOrgChartNodeSize<T> =
  AndesOrgChartSize | ((node: T) => AndesOrgChartSize);

type AndesOrgChartOrientation = 'vertical' | 'horizontal';

interface AndesOrgChartSecondaryLink {
  readonly from: AndesOrgChartKey;
  readonly to: AndesOrgChartKey;
  /** Shown as a tooltip on the line. */
  readonly label?: string;
  /** Extra class(es) on the line. */
  readonly class?: string;
}

interface AndesOrgChartSelectEvent<T> {
  readonly node: AndesOrgChartNodeContext<T>;
  /** `true` when the node became selected (checked), `false` when it was deselected. */
  readonly selected: boolean;
  /** Every selected key after the change (in `checkbox` mode, every checked key). */
  readonly selectedKeys: readonly AndesOrgChartKey[];
  /** `checkbox` mode: the managers now in the mixed state. Empty in the other modes. */
  readonly partiallySelected: readonly AndesOrgChartKey[];
}

type AndesOrgChartSelectionMode =
  'none' | 'single' | 'multiple' | 'checkbox';

interface AndesOrgChartSize {
  readonly width: number;
  readonly height: number;
}

interface AndesOrgChartSubscribable<V> {
  subscribe(observer: {
    next?: (value: V) => void;
    error?: (error: unknown) => void;
    complete?: () => void;
  }): { unsubscribe(): void };
}

type AndesOrgChartToggleCount = 'direct' | 'total' | 'none';

interface AndesOrgChartToggleIconContext<T = unknown> {
  /** Whether the card is expanded. */
  readonly $implicit: boolean;
  readonly node: AndesOrgChartNodeContext<T>;
}

interface AndesOrgChartViewport {
  readonly x: number;
  readonly y: number;
  readonly scale: number;
}

type AndesOrgChartWheel = 'zoom' | 'pan';
```
