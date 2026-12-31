# select: AndesSelectGroup

### `AndesSelectGroup`

Selector: `andes-select-group`

Groups related options under a heading. Project an `<andes-select-label>` as its first
child; the group takes its accessible name from it.

`aria-labelledby` is only published once a label has actually registered - pointing it
at an id that does not exist would be worse than having no name at all. A group whose
every option is hidden by the search hides itself, heading included.

Content slots: `default`
