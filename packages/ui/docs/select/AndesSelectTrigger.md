# select: AndesSelectTrigger

### `AndesSelectTrigger`

Selector: `andes-select-trigger`

The closed-state control: a trigger box holding the selection (a value, or removable
tags in `multiple`/`tags` mode), the combobox, and the clear/loading/chevron icons.
Project an `<andes-select-value />` into it.

The box itself is only the positioning anchor and the click target. The focusable
`role="combobox"` element inside it is a `<button>`, or an `<input>` when the select is
searchable, and every ARIA attribute lands on that element rather than on this host or
the box, neither of which is focusable. Tag remove buttons and the clear button are its
siblings, never its children: interactive content nested inside a `<button>` is invalid
HTML and unreachable for assistive technology.

Content slots: `default`
