# dialog: AndesAlertDialogFooter

### `AndesAlertDialogFooter`

Selector: `[andesAlertDialogFooter]`

Layout wrapper for an alert dialog's actions. The buttons inside it that set no `size`
of their own take the footer's, `sm` by default: a confirmation is a compact surface, and
the small button keeps its footer slim (it returns to the default height on touch screens,
through the stylesheet). Buttons that set a `size` keep it.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `size` | input | `AndesButtonSize \| undefined` | `'sm'` | Size of the footer's buttons that do not set one. |
| `layout` | input | `AndesDialogActionsLayout` | `'end'` | How the buttons sit: `'end'` (default) at the end edge, `'stretch'` sharing the row evenly, `'stacked'` one above the other with the affirmative action first. A phone stacks them whatever this says. |

## Types

```ts
type AndesDialogActionsLayout = 'end' | 'stretch' | 'stacked';
```
