# combobox: AndesComboboxEmpty

### `AndesComboboxEmpty`

Selector: `[andesComboboxEmpty]`

The "no results" state, shown when the filtered suggestion list is empty.

Angular's own `@for`/`@empty` control flow already provides the branching a dedicated
`ComboboxEmpty` component would otherwise need to do itself, so this directive is
intentionally thin: it renders only when the consumer's `@empty` block does, and
contributes `role="status"` so assistive tech announces the message the moment it
appears (a polite live region).

The one thing it adds to the consumer's own message is lucide's inbox above it, a simple
container illustration rather than bare text: a panel holding nothing but one line of
small muted text reads as a rendering glitch, where an icon reads as an answer. The
glyph is `aria-hidden`, so the live region still announces exactly the message and
nothing more.

```html
@for (item of combobox.filteredItems(); track item) {
  <div andesComboboxItem [value]="item">{{ item }}</div>
} @empty {
  <div andesComboboxEmpty>No results found.</div>
}
```
