# combobox: AndesCombobox

### `AndesCombobox`

Selector: `andes-combobox`

Root of the Combobox / autocomplete component: a free-text input backed by a filtered,
keyboard-navigable list of suggestions.

Composes two shared behavior primitives directly rather than reinventing either:
`AndesOverlayPrimitive` for the popup (portal, positioning, dismissal - configured as a
non-modal, anchored popover that never traps or steals focus) and `AndesListNavigation`
in its `'active-descendant'` focus mode for the suggestion list (the highlighted option
is communicated purely via `aria-activedescendant`, since real DOM focus must stay on
the `<input>` at all times - see `AndesComboboxInput`).

It can be used two ways.

**Data-driven**: pass `[options]` and the component renders the input, the popup,
groups, options and the empty/loading states itself.

```html
<andes-combobox [options]="fruits" placeholder="Search fruit..." [(ngModel)]="fruit" />
```

**Compound**, for full control over the markup: assemble the parts in the host template.

```html
<andes-combobox #combobox [items]="fruits" [(ngModel)]="selectedFruit">
  <input andesComboboxInput placeholder="Search fruit..." />
  <div andesComboboxContent>
    @for (fruit of combobox.filteredItems(); track fruit) {
      <div andesComboboxItem [value]="fruit">{{ fruit }}</div>
    } @empty {
      <div andesComboboxEmpty>No results found.</div>
    }
  </div>
</andes-combobox>
```

**The highlighted option.** One option at a time is "active": it is what Enter picks,
what `aria-activedescendant` names and the only row drawn highlighted - the three never
disagree. Nothing is active when the popup opens (by focus, click or code), so a list
that appears under a resting pointer shows no highlight and Enter picks nothing the
user has not seen. After that an option becomes active when:
- the pointer *moves* over it (a pointer that merely rests while the list appears or
  re-filters underneath it does not count, nor does touch); leaving the list drops it;
- a navigation key moves the cursor (the first ArrowDown/ArrowUp lands on the selected
  option when there is one, else on the first/last option);
- the user types and `autoHighlight` is on: the first match, so Enter picks it.

Every input, output and model applies to both modes, except where a doc comment says
otherwise. `filteredItems`, `labelOf` and every other `@internal` member exists for the
parts to compose against - it is the equivalent of React context for this compound
component, not part of the supported public API.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | two-way | `T \| null` | `null` | The current selection: `null` until a suggestion is chosen, and again once the text is edited away from the chosen suggestion's label. Two-way bindable as `[(value)]`, and written by `[(ngModel)]`/`[formControl]` through the ControlValueAccessor as well. Unless `freeText` is on, `value` is never the input's free text: that is reported by `(searchChange)`, the chosen suggestion by `value`/`(optionSelect)`. With `multiple` on, the selection is `values` instead and this stays `null`. |
| `values` | two-way | `readonly T[]` | `[]` | The selection of the `multiple` mode, in the order it was chosen, shown as chips in the field. Two-way bindable as `[(values)]`; a bound form control receives the same array. Ignored unless `multiple` is on. |
| `open` | two-way | `boolean` | `false` | Whether the suggestion popup is open. Two-way bindable as `[(open)]`, and kept in sync however the popup opens or closes (focus, typing, Escape, an outside click, a selection) - `(openChange)` is the open/close notification. Named `isOpen` on the class so the imperative `open()`/`close()` methods keep their names. |
| `defaultOpen` | input | `boolean` | `false` | Opens the popup once, right after the first render, as though the field had been focused - for a field whose suggestions should be on show from the start. Later opening and closing are up to the user (or `[(open)]`). |
| `options` | input | `readonly AndesComboboxOptionEntry<T>[] \| undefined` | `undefined` | Data-driven suggestions: `{ label, value }` objects, optionally nested one level into `{ label, options }` groups. When set, the component renders its own input and popup and ignores projected `andesComboboxInput`/`andesComboboxContent` parts. |
| `items` | input | `readonly T[]` | `[]` | The compound mode's data source: what `filteredItems` is filtered from. |
| `itemToStringValue` | input | `AndesComboboxItemToString<T>` | `defaultItemToString` | Converts an item to the string shown in the input once selected and matched against while filtering. Defaults to template-literal stringification, which is exactly right for `T = string` and a reasonable fallback for anything else - override it for object items. In the `[options]` mode it is the fallback for an option without a `label`. |
| `filterOption` | input | `boolean \| AndesComboboxFilterOption<T>` | `true` | Client-side filtering. `true` (the default) keeps suggestions whose `optionFilterProp` contains the input's text, case-insensitively; `false` turns client-side filtering off entirely - for suggestions already filtered by a server; a function decides per suggestion. |
| `optionFilterProp` | input | `string` | `'label'` | Which property of a suggestion the default filter matches against. `'label'` (the default) uses the displayed text; any other key reads that property off the option object, e.g. `'value'` or an extra field such as `'keywords'`. |
| `filterPredicate` | input | `AndesComboboxFilterPredicate<T> \| undefined` | `undefined` | The compound mode's original custom filter, given the raw item and the input's text. Kept for compatibility; a `filterOption` function takes precedence over it. |
| `compareWith` | input | `AndesComboboxCompareWith<T>` | `defaultCompareWith` | Identifies which item (if any) is the current selection. Defaults to `===`. |
| `autoHighlight` | input | `boolean` | `true` | Highlights the first match as soon as the user types, and again on every list the typed text produces (async results included), so Enter picks it straight away. Only typing triggers it, never opening: a popup opened by focus or a click shows no highlighted option at all, so nothing looks hovered under a pointer that has not moved and Enter cannot pick an option the user never pointed at or typed towards. Off, nothing is highlighted until the pointer or a navigation key picks an option. |
| `backfill` | input | `boolean` | `false` | When on, moving the highlight with the arrow keys previews that suggestion's label in the input, without re-filtering the list. Enter or leaving the field commits the previewed suggestion; Escape restores the text that was typed. |
| `selectOnBlur` | input | `boolean` | `false` | Leaving the field (Tab, a click elsewhere) commits the highlighted suggestion, as Enter would. Off by default: a field that changes its value merely because the user moved on is a surprise unless the form expects it. Single mode only. |
| `freeText` | input | `boolean` | `false` | Makes the typed text itself the value, for fields where the suggestions only help the user write it (an e-mail address, a search phrase): every edit writes the text to `value` and to a bound form control (`null` once the field is empty), and choosing a suggestion writes that suggestion's `value` while the input shows its label. Meant for `T = string`. Not combined with `multiple`, where `allowCreate` adds typed text. |
| `multiple` | input | `boolean` | `false` | Several values at once: chosen suggestions become chips in the field (a remove button each, Backspace in the empty input removes the last one), the list stays open after each choice so the next one is a click away, the typed filter is emptied, and choosing a chosen suggestion again removes it. The selection is `values`. |
| `maxCount` | input | `number \| undefined` | `undefined` | At most this many values in the `multiple` mode: once reached, the suggestions not yet chosen are shown disabled until a chip is removed. |
| `maxTagCount` | input | `number \| undefined` | `undefined` | Shows at most this many chips in the `multiple` mode, then one "+ N" chip for the rest, whose tooltip lists them - so a long selection keeps the field one or two lines tall. Unset, every chip shows. |
| `removeTagLabel` | input | `string` | `'Remove {label}'` | Accessible name of a chip's remove button; `{label}` is replaced by the chip's text. |
| `allowCreate` | input | `boolean` | `false` | Offers to create the typed text when no suggestion is labelled exactly that (compared case-insensitively, trimmed): the list ends with a "Create ..." option, which Enter, a click or the arrow keys reach like any other. Choosing it emits `(optionCreate)` with the trimmed text and does not change the value by itself: the handler adds the new option and selects it (sets `value`, or appends to `values`). |
| `createLabel` | input | `string \| TemplateRef<AndesComboboxCreateContext>` | `'Create "{query}"'` | The "Create ..." option's text: a string in which `{query}` is replaced by the typed text, or a template given that text as `$implicit`. |
| `allowClear` | input | `boolean` | `false` | Shows a button that empties the input and the selection while there is text. |
| `clearIcon` | input | `TemplateRef<void> \| undefined` | `undefined` | Replaces the clear button's default cross icon. |
| `clearLabel` | input | `string` | `'Clear'` | Accessible name of the clear button. |
| `prefix` | input | `string \| TemplateRef<void> \| undefined` | `undefined` | Content at the field's inline start: a short text (`"$"`) or a template, typically an icon. Decorative - name the field with a label or `aria-label` as usual. |
| `suffixIcon` | input | `TemplateRef<void> \| undefined` | `undefined` | An icon at the field's inline end, after the spinner and the clear button. |
| `placeholder` | input | `string \| undefined` | `undefined` | Placeholder of the input. Applied to a projected `andesComboboxInput` too. |
| `maxLength` | input | `number \| undefined` | `undefined` | Native `maxlength` of the input. Applied to a projected `andesComboboxInput` too. |
| `autoFocus` | input | `boolean` | `false` | Focuses the input once it first renders (which, as any focus does, opens the popup). |
| `id` | input | `string \| undefined` | `undefined` | `id` of the input - not of this host element - so a `<label for>` names the field and focuses it on click. Applied to a projected `andesComboboxInput` too. |
| `inputId` | input | `string \| undefined` | `undefined` | `id` of the rendered input in the `[options]` mode. Kept for compatibility; prefer `id`. |
| `name` | input | `string \| undefined` | `undefined` | Submits the value with a native `<form>`: a hidden input of this name carries it (one per value in the `multiple` mode; objects as JSON). Reactive and template-driven forms do not need it. |
| `required` | input | `boolean` | `false` | Marks the field as required: `aria-required` on the input, and the native `required` constraint too in the single mode (in the `multiple` mode the text input is empty by design once chips are chosen, so only the ARIA state applies there). |
| `searchDebounce` | input | `number` | `0` | Waits this many milliseconds after the last keystroke before emitting `(searchChange)`, so a server search runs once per pause instead of once per key. The list itself still filters on every keystroke. `0` (the default) emits at once; clearing the field always emits at once. |
| `size` | input | `AndesComboboxSize \| undefined` | `undefined` | Control height and font size: 24px (`sm`), 32px (`md`) or 40px (`lg`). |
| `status` | input | `AndesComboboxStatus \| undefined` | `undefined` | Validation status. `'error'` also sets `aria-invalid` on the input. |
| `variant` | input | `AndesComboboxVariant \| undefined` | `undefined` | Visual treatment of the input box: `outlined` unless set, or the enclosing `andesForm`'s `variant`. |
| `placement` | input | `AndesComboboxPlacement` | `'bottom-start'` | Where the popup opens relative to the input. It flips to the other side when that side has more room, and shrinks to the room there is (its options scrolling) when neither side fits the whole list. `start`/`end` follow the field's own direction. |
| `popupMatchSelectWidth` | input | `number \| boolean` | `true` | Popup width: `true` (the default) makes the popup exactly as wide as the field, its edges level with the field's, `false` sizes it to its content, a number sets that width in px. |
| `panelClass` | input | `AndesComboboxPanelClass \| undefined` | `undefined` | Extra classes for the popup element, e.g. to restyle it from page CSS: its base look has no specificity of its own, so a single class selector overrides it. |
| `notFoundContent` | input | `string \| TemplateRef<void> \| null` | `'No results found.'` | What the `[options]` mode's popup shows when nothing matches: a message (rendered with the inbox illustration) or a template. `null` hides the popup while there are no matches. |
| `loading` | input | `boolean` | `false` | Marks the suggestions as being fetched: shows a spinner in the input, sets `aria-busy` on the popup, and - in the `[options]` mode - replaces the list with `loadingText`. |
| `loadingText` | input | `string` | `'Loading...'` | The `[options]` mode's loading message. |
| `optionTemplate` | input | `TemplateRef<AndesComboboxOptionContext<T>> \| undefined` | `undefined` | Custom rendering of each suggestion in the `[options]` mode. |
| `groupLabelTemplate` | input | `TemplateRef<AndesComboboxGroupContext<T>> \| undefined` | `undefined` | Custom rendering of each group heading in the `[options]` mode, e.g. a heading with a "see all" link. The heading stays out of keyboard navigation; a control inside it is reachable by pointer only, and the popup keeps the input focused while it is pressed. |
| `popupTemplate` | input | `TemplateRef<AndesComboboxPopupContext> \| undefined` | `undefined` | Wraps the `[options]` mode's popup body with extra content - a header, a footer action, a hint. The template receives the default body as `$implicit` and places it with `*ngTemplateOutlet`. While set, the popup stays open even when nothing matches and `notFoundContent` is `null`, so the extra content remains reachable. |
| `disabled` | input | `boolean` | `false` | — |
| `readOnly` | input | `boolean` | `false` | — |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-invalid` | input | `boolean` | `false` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | Ids describing the input; merged with the enclosing field's hint and messages. |
| `searchChange` | output | `string` | — | The input's text, on every edit (typing, or clearing) - after `searchDebounce`, when set. Not named `search`, which is a native DOM event. |
| `optionSelect` | output | `AndesComboboxSelectEvent<T>` | — | A suggestion was chosen, even if it was already the value. |
| `optionDeselect` | output | `AndesComboboxSelectEvent<T>` | — | A value was removed in the `multiple` mode: a chip's button, Backspace, or a re-pick. |
| `optionCreate` | output | `string` | — | The "Create ..." option of `allowCreate` was chosen, with the trimmed typed text. |
| `clear` | output | `void` | — | The clear button (or Escape on a closed popup, with `allowClear`) emptied the field. |
| `popupScroll` | output | `Event` | — | Scroll events of the `[options]` mode's popup (e.g. for infinite loading). |
| `inputFocus` | output | `FocusEvent` | — | The input received focus. Not named `focus`, which is the imperative method. |
| `inputBlur` | output | `FocusEvent` | — | The input lost focus. Not named `blur`, which is the imperative method. |
| `focused` | output | `FocusEvent` | — | Same event as `inputFocus`, under the name every other field uses (AndesInput, AndesTextarea, AndesSelect, AndesCheckbox), so a form can listen to them alike. |
| `blurred` | output | `FocusEvent` | — | Same event as `inputBlur`, under the name every other field uses. |
| `inputKeydown` | output | `KeyboardEvent` | — | Every keydown on the input, after the list's own handling of it (arrows, Enter, Escape) has run - e.g. for a shortcut that submits the surrounding form. |

Content slots: `[andesComboboxInput], [andesComboboxField]`, `[andesComboboxContent]`

## Types

```ts
type AndesComboboxCompareWith<T> = (a: T, b: T) => boolean;

interface AndesComboboxCreateContext {
  readonly $implicit: string;
}

type AndesComboboxFilterOption<T> = (
  query: string,
  option: AndesComboboxOption<T>,
) => boolean;

type AndesComboboxFilterPredicate<T> = (
  item: T,
  query: string,
) => boolean;

interface AndesComboboxGroupContext<T = string> {
  /** The group exactly as passed in `[options]`, extra properties included. */
  readonly $implicit: AndesComboboxOptionGroup<T>;
  /** The group's options that match the input's current text. */
  readonly options: readonly AndesComboboxOption<T>[];
  /** The input's current text. */
  readonly query: string;
}

type AndesComboboxItemToString<T> = (item: T) => string;

interface AndesComboboxOption<T = string> {
  readonly value: T;
  /** Text shown in the list and put in the input once chosen. Defaults to `itemToStringValue(value)`. */
  readonly label?: string;
  readonly disabled?: boolean;
}

interface AndesComboboxOptionContext<T = string> {
  readonly $implicit: AndesComboboxOption<T>;
  /** The input's current text, e.g. for highlighting the matched part. */
  readonly query: string;
}

type AndesComboboxOptionEntry<T = string> =
  AndesComboboxOption<T> | AndesComboboxOptionGroup<T>;

interface AndesComboboxOptionGroup<T = string> {
  readonly label: string;
  readonly options: readonly AndesComboboxOption<T>[];
}

type AndesComboboxPanelClass = string | readonly string[];

type AndesComboboxPlacement =
  'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';

interface AndesComboboxPopupContext {
  /**
   * The popup's default body - the options, or the empty or loading state. Render it with
   * `*ngTemplateOutlet` wherever it belongs among the extra content.
   */
  readonly $implicit: TemplateRef<void>;
  /** The input's current text. */
  readonly query: string;
}

interface AndesComboboxSelectEvent<T = string> {
  readonly value: T;
  readonly option: AndesComboboxOption<T>;
}

type AndesComboboxSize = 'sm' | 'md' | 'lg';

type AndesComboboxStatus = 'error' | 'warning';

type AndesComboboxVariant =
  'outlined' | 'filled' | 'borderless' | 'underlined';
```
