# recurrence-picker: AndesRecurrenceFieldBoundary

### `AndesRecurrenceFieldBoundary`

Selector: `[andesRecurrenceFieldBoundary]`

Marks the element it is on: the selects, numbers and date picker inside are parts of the
picker, not controls of the enclosing form field, so they must not take the field's id and
ARIA. (`viewProviders` on the picker would hide the field from the picker itself too.)
