# combobox: AndesComboboxItem

### `AndesComboboxItem`

Selector: `[andesComboboxItem]`

One suggestion inside `andesComboboxContent`.

Implements `AndesListNavigationItemRef` directly - registering and unregistering with
the shared `AndesListNavigation` service exactly as `AndesListNavigationItem` does -
rather than composing that directive, because `AndesListNavigation` intentionally "owns
no selection state, sets no role/aria-selected... a component that activates manually
handles Enter/Space itself" (see its doc comment). Selection is exactly the part this
directive adds: `role="option"`, `aria-selected`, the trailing check on the chosen
suggestion, and pointer-driven commit.

Selecting on `mousedown` rather than `click`, with `preventDefault()`, is deliberate: it
stops the browser from ever shifting focus to this element, so the `<input>` never blurs
and the accessibility contract - focus never leaves the input while navigating or
choosing a suggestion - holds for mouse users too, not only keyboard ones.

`create` turns the row into the `allowCreate` action: choosing it emits the root's
`(optionCreate)` with the typed text instead of selecting `value`.

```html
<div andesComboboxItem [value]="fruit" [disabled]="fruit.outOfStock">{{ fruit.name }}</div>
@if (combobox.createCandidate(); as text) {
  <div andesComboboxItem create [value]="text">Create "{{ text }}"</div>
}
```

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | input | `T` | `required` | The value this suggestion represents, passed to `selectValue`/`valueChange`. |
| `disabled` | input | `boolean` | `false` | Excludes this suggestion from keyboard navigation and pointer selection. |
| `create` | input | `boolean` | `false` | Makes this row the `allowCreate` action rather than a suggestion - see the class doc. |
