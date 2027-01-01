# dialog: AndesAlertDialogImpact

### `AndesAlertDialogImpact`

Selector: `andes-alert-dialog-impact`

A list of what the action will touch ("3 files, 2 folders"), so the user confirms a
concrete scope rather than a vague warning. Past `maxVisible` rows the rest collapse
behind a "Show more" control.

```html
<andes-alert-dialog-impact
  heading="This will permanently delete:"
  [items]="[{ label: 'Files', count: 128 }, { label: 'Deployments', count: 12 }]"
/>
```

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `items` | input | `readonly AndesAlertDialogImpactItem[]` | `required` | What the action affects. |
| `heading` | input | `string \| null` | `null` | A line introducing the list. |
| `maxVisible` | input | `number` | `4` | Rows shown before the rest collapse. |
| `expanded` | input | `boolean` | `false` | Start with every row visible. |
| `showMoreLabel` | input | `string` | `'Show {count} more'` | Label of the control that reveals the hidden rows. `{count}` is how many. |
| `showLessLabel` | input | `string` | `'Show less'` | Label of the control that collapses them again. |

## Types

```ts
interface AndesAlertDialogImpactItem {
  /** What is affected ("Files", "Team members"). */
  readonly label: string;
  /** How many of it; shown at the end of the row. */
  readonly count?: number;
  /** A secondary line under the label. */
  readonly detail?: string;
}
```
