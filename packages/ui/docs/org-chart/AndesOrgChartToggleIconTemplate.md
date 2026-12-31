# org-chart: AndesOrgChartToggleIconTemplate

### `AndesOrgChartToggleIconTemplate`

Selector: `ng-template[andesOrgChartToggleIcon]`

Replaces only the icon inside the toggle (the button, its position and the optional count
stay the chart's):

```html
<ng-template andesOrgChartToggleIcon let-expanded>{{ expanded ? '-' : '+' }}</ng-template>
```
