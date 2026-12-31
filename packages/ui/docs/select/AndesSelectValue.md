# select: AndesSelectValue

### `AndesSelectValue`

Selector: `andes-select-value`

The selected option's text inside the trigger, or the placeholder while nothing is
selected. In `multiple`/`tags` mode the selection is rendered as tags instead, so this
only ever shows the placeholder there.

A value that no option carries - a stale value, or one whose option has not loaded
yet - is rendered by the select's `displayWith` input, and stringified if there is
none. The select's `labelTemplate` replaces the text entirely.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `placeholder` | input | `string \| undefined` | `undefined` | Overrides the select's own `placeholder` for this instance. |
