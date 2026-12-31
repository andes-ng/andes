# combobox: AndesComboboxInput

### `AndesComboboxInput`

Selector: `input[andesComboboxInput], textarea[andesComboboxInput]`

The editable text field of a Combobox. Composes `AndesOverlayTriggerPrimitive` via
`hostDirectives`, which registers this element as the popup's positioning anchor and
keeps `aria-expanded`/`aria-controls`/`aria-haspopup` in sync (`aria-expanded` only where the
role takes it, so not on a `<textarea>`), and publishes the shared
`AndesListNavigation`'s active option as `aria-activedescendant` - this element keeps
real focus the whole time.

Everything else - `role="combobox"` (on an `<input>`), filtering on input, the navigation keys,
Enter/Escape/Backspace, backfill, the size/variant/status styling hooks, and never
moving real focus off this element - lives here. `AndesCombobox` renders one of these
itself in its `[options]` mode.

Keys, while the popup is open:
- ArrowDown/ArrowUp move the highlight (the first press lands on the selected option,
  else the first/last); on a closed popup they open it with the highlight placed.
- PageDown/PageUp move it by one popup height of options.
- Home/End jump to the first/last option while one is highlighted; otherwise they move
  the text caret, as in any text field.
- Enter chooses the highlighted option.
- Escape closes the popup; on a closed popup, with `allowClear`, it empties the field.
- Backspace in the empty input of the `multiple` mode removes the last chip.

A `<textarea>` works as the field too, for suggestions on a longer, wrapping text. It
behaves exactly like the input: the arrow keys open and move through the suggestions
rather than moving the caret between lines, and Enter chooses the highlighted one
(inserting a line break only while nothing is highlighted).

```html
<input andesComboboxInput placeholder="Search fruit..." />
<textarea andesComboboxInput rows="3"></textarea>
```
