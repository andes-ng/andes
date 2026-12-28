# Andes NG components

Pick a component here, then read its page before writing a template. Import everything from `@andes-ng/ui`; design values come from [tokens.md](tokens.md). When none fits, say so instead of inventing one.

| Component | Use it for | Not for |
| --- | --- | --- |
| [button](button.md) | An action the person triggers: save, delete, open a dialog. With `href` it is a link that looks like a button. | Choosing one option among a few: `andes-segmented` or `andes-radio-group`. Turning a setting on or off: `andes-switch`. |
| [select](select.md) | Picking one or several values from a list that opens on demand, inside a form or a filter bar. | Two to five options that should all stay visible: `andes-radio-group` or `andes-segmented`. A text field with suggestions while typing: `andes-combobox`. Options arranged as a tree: `andes-tree-select` or `andes-cascader`. A list of actions: `andes-dropdown-menu`. |
| [table](table.md) | Records compared by the same columns, with sorting, filtering, selection or pagination. | Laying out a screen: use CSS grid or flex. A hierarchy with no columns: `andes-tree`. |
