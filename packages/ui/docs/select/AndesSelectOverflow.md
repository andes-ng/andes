# select: AndesSelectOverflow

### `AndesSelectOverflow`

Selector: `[andesSelectOverflow]`

Turns the `+ N ...` tag of a multiple select into the trigger of a small popover listing
the tags `maxTagCount` hides, so they can be read - and removed - without opening the
option list.

The popover is its own overlay, from the same overlay primitive as the option list, and
never shows at the same time as the list: opening the list closes it.

- Pointer: opens {@link ANDES_SELECT_OVERFLOW_OPEN_DELAY} ms after the pointer rests on
  the tag and closes {@link ANDES_SELECT_OVERFLOW_CLOSE_DELAY} ms after it has left both
  the tag and the popover; an invisible bridge spans the gap between them. A click pins
  the popover open until a second click, an outside click or `Escape`.
- Keyboard: the tag is a Tab stop (a `role="button"`) that opens the popover on focus;
  `Enter`, `Space` or `ArrowDown` move focus into it, `Tab` past its last control goes on
  to the combobox and `Shift+Tab` past its first returns to the tag. `Escape` closes it,
  returning focus to the tag.
- Touch: a tap toggles it.

It also closes when the hidden set empties and once the tag scrolls out of sight. A
disabled select's popover still opens on hover or tap - it is informative - but lists the
tags without remove buttons, and its tag is no Tab stop.

The field it belongs to is whatever provides {@link AndesTagOverflowHost} - the Select, or
another field of the family that shows tags.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `andesSelectOverflow` | input | `TemplateRef<unknown> \| undefined` | `undefined` | The popover's template, declared inside the tag so it shares this overlay. |
