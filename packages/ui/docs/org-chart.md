# org-chart

## Use it for

Drawing a reporting hierarchy as connected cards that can be panned, zoomed, expanded, searched and exported.

## Not for

- A hierarchy browsed as an indented list: `andes-tree`.
- Picking a node in a form field: `andes-tree-select`.
- A linear sequence of stages: `andes-steps`.

## Import

```ts
import { AndesOrgChart, AndesOrgChartConnectorTemplate, AndesOrgChartEmptyTemplate, AndesOrgChartNodeTemplate, AndesOrgChartToggleIconTemplate, AndesOrgChartToggleTemplate, AndesOrgChartToolbarTemplate } from '@andes-ng/ui';
```

## Example

```html
<andes-org-chart
  aria-label="Company organization"
  [data]="organization"
  [(search)]="query"
  (nodeClick)="openProfile($event)"
/>
```

## Parts

Read the page of each part you write.

| Part | Selector |
| --- | --- |
| [`AndesOrgChart`](org-chart/AndesOrgChart.md) | `andes-org-chart` |
| [`AndesOrgChartConnectorTemplate`](org-chart/AndesOrgChartConnectorTemplate.md) | `ng-template[andesOrgChartConnector]` |
| [`AndesOrgChartEmptyTemplate`](org-chart/AndesOrgChartEmptyTemplate.md) | `ng-template[andesOrgChartEmpty]` |
| [`AndesOrgChartNodeTemplate`](org-chart/AndesOrgChartNodeTemplate.md) | `ng-template[andesOrgChartNode]` |
| [`AndesOrgChartToggleIconTemplate`](org-chart/AndesOrgChartToggleIconTemplate.md) | `ng-template[andesOrgChartToggleIcon]` |
| [`AndesOrgChartToggleTemplate`](org-chart/AndesOrgChartToggleTemplate.md) | `ng-template[andesOrgChartToggle]` |
| [`AndesOrgChartToolbarTemplate`](org-chart/AndesOrgChartToolbarTemplate.md) | `ng-template[andesOrgChartToolbar]` |

## Also exported

- `ANDES_ORG_CHART_ALL_CONTROLS`: Every tool in a sensible reading order, grouped with dividers: the "everything" bar.
- `ANDES_ORG_CHART_DEFAULT_CONTROLS`: What the bar shows when `controlItems` is not given.
- `ANDES_ORG_CHART_FIELD_NAMES`: The field names used when none are given.
- `andesOrgChartFromFlat<T extends object>(rows: readonly T[], fieldNames?: AndesOrgChartFieldNames | undefined): T[]`: Converts flat rows (`{ id, parentId }`) into nested items (`{ id, children }`). Rows keep all their fields; each gets a shallow copy with its reports in the `children` field. A row whose manager is missing becomes a root, and a cycle is broken at its first row.
- `andesOrgChartInitials(name: string): string`: One or two letters for an avatar without a photo: first and last word of the name.
- `andesOrgChartLayout(roots: readonly AndesOrgChartLayoutNode[], options?: AndesOrgChartLayoutOptions): AndesOrgChartLayout`: Lays out a forest of cards. Several roots are placed side by side, a `subtreeGap` apart. Returns each card's box and one routed link per parent-child pair.
- `andesOrgChartLinkPath(points: readonly AndesOrgChartPoint[], kind: AndesOrgChartLinkKind, style: AndesOrgChartConnectorStyle, radius: number): string`: The path of a parent-to-child connector. `points` is the route the layout produced: four points for a tree link (parent, fork, fork, child), three for an assistant or a stacked leaf.
- `andesOrgChartRoundedPath(points: readonly AndesOrgChartPoint[], radius: number): string`: A polyline through `points` whose corners are rounded with the given radius. The radius is clamped to half of each neighbouring segment, so short segments never overshoot.
- `andesOrgChartSecondaryPath(from: AndesOrgChartBox, to: AndesOrgChartBox): string`: A secondary (dotted-line) link between two cards anywhere on the chart: a curve from the edge of `from` that faces `to`, bowing away from the straight line so it does not run along the tree's own connectors.

## Tokens it reads

`--andes-color-background`, `--andes-color-border`, `--andes-color-card`, `--andes-color-card-foreground`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-primary`, `--andes-color-secondary`, `--andes-color-warning`, `--andes-control-height-md`, `--andes-em-0-01`, `--andes-font-family`, `--andes-font-size-md`, `--andes-font-size-sm`, `--andes-font-size-xs`, `--andes-font-weight-medium`, `--andes-font-weight-semibold`, `--andes-line-height-sm`, `--andes-line-height-xs`, `--andes-motion-duration-240ms`, `--andes-motion-duration-800ms`, `--andes-motion-duration-cycle-reduced`, `--andes-motion-duration-fast`, `--andes-motion-ease-out`, `--andes-org-chart-avatar-background`, `--andes-org-chart-avatar-foreground`, `--andes-org-chart-avatar-size`, `--andes-org-chart-background`, `--andes-org-chart-border-color`, `--andes-org-chart-connector-color`, `--andes-org-chart-connector-highlight-color`, `--andes-org-chart-connector-width`, `--andes-org-chart-controls-background`, `--andes-org-chart-dimmed-opacity`, `--andes-org-chart-dot-color`, `--andes-org-chart-duration`, `--andes-org-chart-height`, `--andes-org-chart-match-color`, `--andes-org-chart-minimap-background`, `--andes-org-chart-minimap-frame-color`, `--andes-org-chart-node-accent`, `--andes-org-chart-node-background`, `--andes-org-chart-node-border-color`, `--andes-org-chart-node-foreground`, `--andes-org-chart-node-hover-border-color`, `--andes-org-chart-node-muted-foreground`, `--andes-org-chart-node-radius`, `--andes-org-chart-node-selected-background`, `--andes-org-chart-node-shadow`, `--andes-org-chart-radius`, `--andes-org-chart-secondary-color`, `--andes-org-chart-secondary-dasharray`, `--andes-org-chart-toggle-background`, `--andes-org-chart-toggle-border-color`, `--andes-org-chart-toggle-foreground`, `--andes-org-chart-toggle-size`, `--andes-px-0-5`, `--andes-px-1`, `--andes-px-1-5`, `--andes-px-2`, `--andes-px-24`, `--andes-px-3`, `--andes-radius-full`, `--andes-radius-lg`, `--andes-size-1-5`, `--andes-size-10`, `--andes-size-112`, `--andes-size-128`, `--andes-size-18`, `--andes-size-2`, `--andes-size-2-75`, `--andes-size-5`, `--andes-size-6`, `--andes-size-9`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-z-index-lifted`, `--andes-z-index-raised`
