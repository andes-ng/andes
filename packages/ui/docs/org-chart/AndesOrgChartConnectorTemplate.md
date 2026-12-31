# org-chart: AndesOrgChartConnectorTemplate

### `AndesOrgChartConnectorTemplate`

Selector: `ng-template[andesOrgChartConnector]`

Replaces the drawing of every connector. Its content is SVG, so prefix the elements with the
`svg:` namespace:

```html
<ng-template andesOrgChartConnector let-d>
  <svg:path [attr.d]="d" stroke="currentColor" fill="none" />
</ng-template>
```
