# select: AndesSelectContent

### `AndesSelectContent`

Selector: `andes-select-content`

The panel holding the options: a `role="listbox"` element, plus the loading and empty
states next to it (a listbox may only own options and groups).

It renders nothing in place: its content is a template the select hands to the overlay
primitive when it opens, so the panel ends up in the overlay container (outside this
component's DOM subtree) where it cannot be clipped by an ancestor's `overflow`. That
is also why the combobox's `aria-controls` and the listbox's `id` are wired explicitly
rather than relying on DOM containment.

Besides its projected items it renders the select's `options` array, the typed value
offered in `tags` mode, and the `tags`-mode values no option carries.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `side` | input | `AndesOverlaySide \| undefined` | `undefined` | Preferred side of the trigger to render on. Flips when it does not fit. Defaults to the select's `placement`. |
| `align` | input | `AndesOverlayAlign \| undefined` | `undefined` | Alignment along that side. Defaults to the select's `placement`. |
| `sideOffset` | input | `number` | `4` | Gap in px between trigger and panel. |
| `matchTriggerWidth` | input | `number \| boolean \| undefined` | `undefined` | Panel width: `true` sizes it to the trigger, as a native `<select>` does; `false` sizes it to its own content; a number sets it in px. Defaults to the select's own `matchTriggerWidth`, and to `true` when neither is set. |

Content slots: `default`
