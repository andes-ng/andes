# form-field: AndesFormLabel

### `AndesFormLabel`

Selector: `andes-form-label`

Label for the control inside an `AndesFormField`. Renders a real `<label for="...">`
associated to the control via native HTML semantics, using the id the enclosing
`AndesFormField` generated - no manual id coordination required.

The `<label>` also carries an id of its own (`AndesFormField.labelId()`), exposed as the
field's `labelledBy()`. A control whose focusable element is not labelable (a `role="slider"`
thumb, a `role="radiogroup"`) is named through `aria-labelledby` with it, since `for`/`id`
cannot reach it. It is registered with the field through `ANDES_FORM_LABEL` so the field only
advertises that id when a label was actually authored.

Decorations, all resolved by the enclosing field (and its `AndesForm`):
- required mark - a leading `*` (a trailing one with `requiredMarkPosition="end"`),
  `aria-hidden` because `aria-required` on the control
  already says it to assistive technology; or, with `requiredMark="optional"`, a visible
  "(optional)" suffix on the fields that are NOT required; or a custom template after the
  label text, given whether the field is required.
- `tooltip` - a question-circle button after the `<label>` that shows the library's
  `AndesTooltip` (dark bubble with an arrow, above the button) on hover or focus, dismissed
  with Escape; the tooltip describes the button through `aria-describedby` while it is
  open, and `tooltipLabel` is the button's accessible name. It sits *outside* the `<label>`
  so its accessible name never gets folded into the control's.
- colon - `horizontal` layout only, `aria-hidden`.

Clicking the label focuses the control. A control that opens a popup (a select or color
picker trigger, a combobox: anything with `aria-haspopup`) is only focused, not opened, as a
native `<select>` behaves; a checkbox or switch still toggles, as a native checkbox does.

Renders as a plain, unassociated `<label>` when used outside an `AndesFormField` (`for` and
`id` are simply omitted, and there are no decorations).

Content slots: `default`
