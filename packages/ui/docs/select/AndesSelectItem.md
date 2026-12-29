# select: AndesSelectItem

### `AndesSelectItem`

Selector: `andes-select-item`

One selectable option.

The `role="option"` element is the inner element rather than this host: in
roving-tabindex mode it is the one that carries the `tabindex` and receives real DOM
focus, in active-descendant mode it is the one `aria-activedescendant` points at, and
ARIA on a non-focusable host element would never reach a screen reader.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | input | `unknown` | `required` | The value this option selects. |
| `disabled` | input | `boolean` | `false` | Whether the option can be selected. Disabled options stay reachable, but are skipped by the arrow keys. |
| `label` | input | `string \| undefined` | `undefined` | Text used for typeahead, search filtering and the trigger's label. Defaults to the option's own text, which is usually right; set it when the visible text is split across elements or decorated with icons. |
| `title` | input | `string \| undefined` | `undefined` | Native tooltip for the option - the full text of a label the panel truncates. |
| `data` | input | `unknown` | `undefined` | Arbitrary data handed to the select's `filterOption` and `optionFilterProp`. |
| `custom` | input | `boolean` | `false` | — |

Content slots: `default`
