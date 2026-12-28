# select

## Use it for

Picking one or several values from a list that opens on demand, inside a form or a filter bar.

## Not for

- Two to five options that should all stay visible: `andes-radio-group` or `andes-segmented`.
- A text field with suggestions while typing: `andes-combobox`.
- Options arranged as a tree: `andes-tree-select` or `andes-cascader`.
- A list of actions: `andes-dropdown-menu`.

## Import

```ts
import { AndesSelect, AndesSelectContent, AndesSelectGroup, AndesSelectItem, AndesSelectLabel, AndesSelectOverflow, AndesSelectSeparator, AndesSelectTrigger, AndesSelectValue } from '@andes-ng/ui';
```

## Example

```html
<andes-select aria-label="Region" [options]="regions" [(value)]="region" />
```

## API

### `AndesSelect`

Selector: `andes-select`

A select: a trigger showing the current selection, and an overlay panel of options
navigated with the arrow keys, `Home`/`End` and typeahead. Single selection by default;
`mode="multiple"` and `mode="tags"` turn the value into an array rendered as removable
tags, and `showSearch` turns the trigger into a text input that filters the options.

It owns one `AndesOverlayPrimitive` (panel rendering, positioning, dismissal and focus
restoration) and one `AndesListNavigation` (roving tabindex or active-descendant, and
typeahead), and provides both to its own compound parts, which is how
`AndesSelectTrigger`, `AndesSelectContent` and `AndesSelectItem` find the same
instances without any manual wiring.

```html
<andes-select [formControl]="region" placeholder="Pick a region" aria-label="Region">
  <andes-select-trigger>
    <andes-select-value />
  </andes-select-trigger>
  <andes-select-content>
    <andes-select-item value="us-east">US East</andes-select-item>
    <andes-select-item value="eu-west">EU West</andes-select-item>
  </andes-select-content>
</andes-select>
```

The compound parts are optional: with an `options` array and no projected children the
select renders its own trigger and panel.

```html
<andes-select mode="multiple" [options]="regions" [(value)]="picked" aria-label="Regions" />
```

## Focus model

Without search, the combobox is a `<button>` and real focus moves onto the options
while the panel is open (roving tabindex) — the select-only listbox pattern. With
search, the combobox is an `<input>` that keeps focus, and the active option is
conveyed through `aria-activedescendant` — the editable-combobox pattern.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | two-way | `unknown` | `null` | The selected value: a single value (or `null`) in `single` mode, an array in `multiple`/`tags` mode, and `{ value, label }` objects in place of bare values with `labelInValue`. A `model()`, not a plain `input()`: `[(value)]`/`valueChange` are generated automatically, and - critically - a user's selection is written directly into this same signal (see {@link selectItem}) rather than into a separate internal copy that an `effect()` would then have to mirror back onto. That mirroring shape is what bit `AndesSwitch`/`AndesCheckbox`: an `effect()` (or a `linkedSignal`) only resyncs when the `value` *input* itself produces a value it considers new, so once a user's pick has diverged the internal copy from the bound input, a parent re-asserting a value the input's own signal already holds is architecturally invisible to it, and the display silently stays stuck on the stale selection. With `model()` there is only one signal - the parent's binding and the user's interaction both read and write it - so there is nothing left for it to diverge from. Coexists with `[formControl]`/`[(ngModel)]`, which write through `writeValue` onto the same signal. **`valueChange` therefore also fires when a form writes a value that differs from the current one** - deliberately, so a `[(value)]` binding placed next to a form control stays in sync with it. Listen to {@link selectionChange} instead for changes made by the user only. Read {@link selectedValue} for the current selection whatever set it. |
| `mode` | input | `AndesSelectMode` | `'single'` | Selection mode. |
| `placeholder` | input | `string` | `''` | Text shown while nothing is selected. |
| `disabled` | input | `boolean` | `false` | Disables the control. A form control's own disabled state is honoured too. |
| `required` | input | `boolean` | `false` | Marks the field required; surfaces as `aria-required` on the combobox. |
| `size` | input | `AndesSelectSize \| undefined` | `undefined` | Control height: 24px (`sm`), 32px (`md`) or 40px (`lg`); grows as tags wrap. |
| `variant` | input | `AndesSelectVariant \| undefined` | `undefined` | Visual treatment of the trigger box: `outlined` unless set, or the enclosing `andesForm`'s `variant`. |
| `status` | input | `AndesSelectStatus \| undefined` | `undefined` | Validation status. `error` also sets `aria-invalid` on the combobox. |
| `placement` | input | `AndesSelectPlacement` | `'bottomLeft'` | Where the panel opens. `side`/`align` on `<andes-select-content>` take precedence. |
| `listHeight` | input | `number` | `256` | Maximum height of the option list, in px. |
| `matchTriggerWidth` | input | `number \| boolean \| undefined` | `undefined` | Panel width: `true` sizes it to the trigger, `false` to its own content, and a number sets it in px. `matchTriggerWidth` on `<andes-select-content>` takes precedence. Unset behaves as `true`. |
| `typeahead` | input | `boolean` | `true` | Whether typing characters moves the active option while the panel is open. |
| `compareWith` | input | `AndesSelectCompareWith` | `(a, b) => a === b` | Compares an option's value with the selected value. Defaults to strict equality. |
| `displayWith` | input | `AndesSelectDisplayWith \| undefined` | `undefined` | Renders a value that no option carries. Defaults to `String(value)`. |
| `labelInValue` | input | `boolean` | `false` | Emit and accept `{ value, label }` objects instead of bare values. |
| `optionLabelProp` | input | `string \| undefined` | `undefined` | The option field shown in the trigger (and in tags) once the option is selected, instead of its label: a short code for an option whose panel row is long, say. Read from an `options` entry, or from an item's `data`; an option without that field falls back to its label. |
| `name` | input | `string \| undefined` | `undefined` | Posts the value with a native `<form>` submission: one hidden input per selected value, carrying this `name`. Not needed with Angular forms, which read the value through the control instead. |
| `autoFocus` | input | `boolean` | `false` | Focuses the combobox once the select has rendered, like a native `autofocus`. |
| `panelClass` | input | `AndesSelectPanelClass` | `null` | Extra classes on the panel element, for styling a single select's panel - which renders in the overlay container, outside the select's own DOM - from page CSS. The panel's own base look has zero specificity, so a plain class rule overrides it. |
| `showSearch` | input | `boolean \| undefined` | `undefined` | Turns the combobox into a text input that filters the options. Defaults to on in `multiple` mode and off in `single` mode; always on in `tags` mode. |
| `searchValue` | two-way | `string` | `''` | The search text. Two-way bindable; `searchValueChange` fires as the user types. |
| `filterOption` | input | `boolean \| AndesSelectFilterFn` | `true` | `true` filters by {@link optionFilterProp}, `false` never filters, and a function decides per option. |
| `optionFilterProp` | input | `string \| readonly string[]` | `'label'` | Which option field(s) the built-in filter matches against: `label`, `value`, or any field of an `options` entry / an item's `data`. Defaults to `label` rather than `value`: for options whose values are ids, `value` never matches what users type. |
| `autoClearSearchValue` | input | `boolean` | `true` | Clear the search text after each selection in `multiple`/`tags` mode. |
| `tokenSeparators` | input | `readonly string[]` | `[]` | Characters that split typed or pasted text into separate values (`multiple`/`tags`). |
| `filterSort` | input | `AndesSelectFilterSort \| undefined` | `undefined` | Orders the `options` entries in the panel, within their group. Projected items keep the order they are written in. |
| `defaultActiveFirstOption` | input | `boolean` | `true` | With search on, makes the first matching option active as the user types (and on open, when nothing is selected), so `Enter` picks it straight away. Turn it off for free-text entry - in `tags` mode, say - where `Enter` should not pick an option the user never pointed at. Without search, focus has to land on an option, so the first one is always activated. |
| `allowClear` | input | `boolean` | `false` | Shows a button that clears the selection. |
| `loading` | input | `boolean` | `false` | Shows a spinner in the trigger and a loading row in an empty panel. |
| `maxCount` | input | `number \| undefined` | `undefined` | Maximum number of values selectable in `multiple`/`tags` mode. |
| `maxTagCount` | input | `AndesSelectMaxTagCount \| undefined` | `undefined` | Maximum number of tags rendered before the rest collapse into `+ N ...`. `'responsive'` keeps the tags on one row and shows as many as fit. |
| `maxTagPlaceholder` | input | `AndesSelectMaxTagPlaceholder \| undefined` | `undefined` | Replaces the `+ N ...` text: a string, a function of the hidden tags, or a template. |
| `maxTagPopover` | input | `boolean` | `true` | Whether hovering, focusing or tapping the `+ N ...` tag opens a small popover listing the hidden tags, each with its remove button while the select is enabled. On by default: a native `title` only shows plain text after a long hover, never to keyboard or touch users, and offers no way to remove a hidden value without opening the option list. Turned off, the tag is plain text again and keeps that `title` as its fallback. |
| `maxTagPopoverTemplate` | input | `TemplateRef<AndesSelectMaxTagPopoverContext> \| undefined` | `undefined` | Replaces the default content of the `+ N ...` popover (the hidden tags, rendered as in the trigger). Context: the hidden tags as `$implicit`, and `remove(tag)`, which removes a value exactly as a tag's own remove button does. |
| `maxTagPopoverLabel` | input | `string` | `'{count} more selected'` | Accessible name of the `+ N ...` tag and of the popover it opens; `{count}` stands for the number of hidden tags. Translate it with the rest of the form. |
| `removeTagLabel` | input | `string` | `'Remove {label}'` | Accessible name of each tag's remove button; `{label}` stands for the tag's label. Translate it with the rest of the form. |
| `maxTagTextLength` | input | `number \| undefined` | `undefined` | Maximum characters shown per tag; longer labels are truncated with `...`. |
| `notFoundContent` | input | `string \| TemplateRef<unknown> \| null \| undefined` | `undefined` | Empty-state content: text or a template. `null` renders no empty state at all; left unset it shows an `andes-empty` (the `select` preset), which follows `provideAndesEmpty()`. |
| `options` | input | `AndesSelectOptions \| readonly object[] \| undefined` | `undefined` | Options as data - an alternative (or an addition) to projected items. Entries are `{ value, label }` objects (and `{ label, options }` groups), or any shape described by {@link fieldNames}. |
| `fieldNames` | input | `AndesSelectFieldNames \| undefined` | `undefined` | The fields of an `options` entry holding its value, label and child options. |
| `optionTemplate` | input | `TemplateRef<AndesSelectOptionContext> \| undefined` | `undefined` | Renders each `options` entry. Context: the option, and whether it is selected. |
| `labelTemplate` | input | `TemplateRef<AndesSelectLabelContext> \| undefined` | `undefined` | Renders the selected value in the trigger (`single` mode). |
| `tagTemplate` | input | `TemplateRef<AndesSelectTagContext> \| undefined` | `undefined` | Renders each tag (`multiple`/`tags` mode). |
| `prefix` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Content rendered before the selection, inside the trigger box. |
| `suffixIcon` | input | `TemplateRef<unknown> \| null \| undefined` | `undefined` | Replaces the chevron. `null` removes it. |
| `clearIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Replaces the clear button's icon. |
| `clearLabel` | input | `string` | `'Clear'` | The clear button's accessible name - translate it with the rest of the form. |
| `removeIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Replaces each tag's remove icon. |
| `loadingIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Replaces the spinner shown while `loading`. |
| `optionSelectedIcon` | input | `TemplateRef<unknown> \| null \| undefined` | `undefined` | Replaces the check mark on selected options. `null` removes it. |
| `panelHeader` | input | `TemplateRef<AndesSelectPanelContext> \| undefined` | `undefined` | Content rendered above the option list, inside the panel - a hint, or filters. Context: the search text as `$implicit`, and a `close` callback. |
| `panelFooter` | input | `TemplateRef<AndesSelectPanelContext> \| undefined` | `undefined` | Content rendered below the option list, inside the panel - an "Add item" form, or a link to manage the options. Context as for {@link panelHeader}. Keys typed into fields here are left alone by the option list's keyboard handling. |
| `open` | two-way | `boolean` | `false` | Whether the panel is open. Two-way bindable as `[(open)]`; `openChange` fires on every transition, whatever caused it. A one-way `[open]` binding acts as a request: the user can still close the panel, and the binding only re-applies when its value changes. |
| `id` | input | `string \| undefined` | `undefined` | `id` of the focusable combobox - the trigger button, or the search input when the select is searchable - so a `<label for>` names it and focuses it when clicked. |
| `aria-label` | input | `string \| undefined` | `undefined` | `aria-label` for the trigger, mirrored onto the listbox panel. |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | `aria-labelledby` for the trigger, mirrored onto the listbox panel. |
| `aria-describedby` | input | `string \| undefined` | `undefined` | `aria-describedby` for the trigger. |
| `aria-invalid` | input | `boolean` | `false` | — |
| `selectionChange` | output | `unknown` | — | Emits the new value after a change made by the user - selecting, deselecting, removing a tag, clearing - and never for values written by a form or a binding. |
| `optionSelect` | output | `unknown` | — | Emits the value of an option the user selected. |
| `optionDeselect` | output | `unknown` | — | Emits a value the user removed in `multiple`/`tags` mode. |
| `cleared` | output | `void` | — | Emits when the user clears the selection. |
| `searchInput` | output | `string` | — | Emits the text as the user types into the search input - not when the select clears it itself. The hook for loading options from a server. |
| `focused` | output | `FocusEvent` | — | Emits when focus enters the select, from outside it. |
| `blurred` | output | `FocusEvent` | — | Emits when focus leaves the select altogether. Moving between the trigger and the open panel does not count. |
| `activeOptionChange` | output | `unknown` | — | Emits the value of the option that becomes active while the panel is open. |
| `inputKeydown` | output | `KeyboardEvent` | — | Emits every `keydown` on the combobox before the select handles it. Calling `preventDefault()` on the event skips the built-in handling. |
| `panelScroll` | output | `Event` | — | Emits when the option list scrolls - the hook for loading more options at its end. |

Content slots: `default`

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

### `AndesSelectGroup`

Selector: `andes-select-group`

Groups related options under a heading. Project an `<andes-select-label>` as its first
child; the group takes its accessible name from it.

`aria-labelledby` is only published once a label has actually registered - pointing it
at an id that does not exist would be worse than having no name at all. A group whose
every option is hidden by the search hides itself, heading included.

Content slots: `default`

### `AndesSelectItem`

Selector: `andes-select-item`

One selectable option.

The `role="option"` element is the inner element rather than this host: in
roving-tabindex mode it is the one that carries the `tabindex` and receives real DOM
focus, in active-descendant mode it is the one `aria-activedescendant` points at, and
ARIA on a non-focusable host element would never reach a screen reader.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | input | `unknown` | `required` | The value this option selects. |
| `disabled` | input | `boolean` | `false` | Whether the option can be selected. Disabled options stay reachable, but are skipped by the arrow keys. |
| `label` | input | `string \| undefined` | `undefined` | Text used for typeahead, search filtering and the trigger's label. Defaults to the option's own text, which is usually right; set it when the visible text is split across elements or decorated with icons. |
| `title` | input | `string \| undefined` | `undefined` | Native tooltip for the option - the full text of a label the panel truncates. |
| `data` | input | `unknown` | `undefined` | Arbitrary data handed to the select's `filterOption` and `optionFilterProp`. |
| `custom` | input | `boolean` | `false` | — |

Content slots: `default`

### `AndesSelectLabel`

Selector: `andes-select-label`

The heading of an `<andes-select-group>`. Inside a group it becomes that group's
accessible name; on its own it is a plain visual heading in the panel.

Content slots: `default`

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

### `AndesSelectSeparator`

Selector: `andes-select-separator`

A visual divider between options or groups.

It is hidden from assistive technology on purpose: a `role="listbox"` may only own
options and groups, and the division it draws is already conveyed by the groups
themselves. It also hides while a search is filtering the options, when the groups it
separates may no longer be there.

### `AndesSelectTrigger`

Selector: `andes-select-trigger`

The closed-state control: a trigger box holding the selection (a value, or removable
tags in `multiple`/`tags` mode), the combobox, and the clear/loading/chevron icons.
Project an `<andes-select-value />` into it.

The box itself is only the positioning anchor and the click target. The focusable
`role="combobox"` element inside it is a `<button>`, or an `<input>` when the select is
searchable, and every ARIA attribute lands on that element rather than on this host or
the box, neither of which is focusable. Tag remove buttons and the clear button are its
siblings, never its children: interactive content nested inside a `<button>` is invalid
HTML and unreachable for assistive technology.

Content slots: `default`

### `AndesSelectValue`

Selector: `andes-select-value`

The selected option's text inside the trigger, or the placeholder while nothing is
selected. In `multiple`/`tags` mode the selection is rendered as tags instead, so this
only ever shows the placeholder there.

A value that no option carries - a stale value, or one whose option has not loaded
yet - is rendered by the select's `displayWith` input, and stringified if there is
none. The select's `labelTemplate` replaces the text entirely.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `placeholder` | input | `string \| undefined` | `undefined` | Overrides the select's own `placeholder` for this instance. |

## Types

```ts
type AndesSelectCompareWith = (a: unknown, b: unknown) => boolean;

type AndesSelectDisplayWith = (value: unknown) => string;

interface AndesSelectFieldNames {
  readonly value?: string;
  readonly label?: string;
  readonly options?: string;
  readonly groupLabel?: string;
}

type AndesSelectFilterFn = (
  search: string,
  option: AndesSelectFilterOption,
) => boolean;

interface AndesSelectFilterOption {
  readonly value: unknown;
  readonly label: string;
  readonly disabled: boolean;
  /** The `options` entry (or an item's `data` input), for filtering on extra fields. */
  readonly data: unknown;
}

type AndesSelectFilterSort = (
  a: AndesSelectOption,
  b: AndesSelectOption,
  info: { readonly searchValue: string },
) => number;

interface AndesSelectLabelContext {
  readonly $implicit: AndesSelectLabeledValue;
}

interface AndesSelectLabeledValue<T = unknown> {
  readonly value: T;
  readonly label: string;
}

type AndesSelectMaxTagCount = number | 'responsive';

type AndesSelectMaxTagPlaceholder =
  | string
  | ((omitted: readonly AndesSelectTag[]) => string)
  | TemplateRef<AndesSelectMaxTagPlaceholderContext>;

interface AndesSelectMaxTagPlaceholderContext {
  readonly $implicit: readonly AndesSelectTag[];
}

interface AndesSelectMaxTagPopoverContext {
  /** The tags hidden by `maxTagCount`. */
  readonly $implicit: readonly AndesSelectTag[];
  /** Removes a hidden value, exactly as a tag's own remove button does. */
  readonly remove: (tag: AndesSelectTag) => void;
}

type AndesSelectMode = 'single' | 'multiple' | 'tags';

interface AndesSelectOption<T = unknown> {
  readonly value: T;
  readonly label: string;
  readonly disabled?: boolean;
  /** Native tooltip shown when the pointer rests on the option. */
  readonly title?: string;
  readonly [key: string]: unknown;
}

interface AndesSelectOptionContext {
  readonly $implicit: AndesSelectOption;
  readonly selected: boolean;
}

interface AndesSelectOptionGroup<T = unknown> {
  readonly label: string;
  readonly options: readonly AndesSelectOption<T>[];
  /** Native tooltip shown when the pointer rests on the group. */
  readonly title?: string;
}

type AndesSelectOptions<T = unknown> = readonly (
  AndesSelectOption<T> | AndesSelectOptionGroup<T>
)[];

type AndesSelectPanelClass = string | readonly string[] | null;

interface AndesSelectPanelContext {
  /** The current search text. */
  readonly $implicit: string;
  /** Closes the panel. */
  readonly close: () => void;
}

type AndesSelectPlacement =
  'bottomLeft' | 'bottomRight' | 'topLeft' | 'topRight';

type AndesSelectSize = 'sm' | 'md' | 'lg';

type AndesSelectStatus = 'error' | 'warning';

interface AndesSelectTag {
  readonly value: unknown;
  readonly label: string;
  /** `false` for a value whose option is disabled, or while the select is disabled. */
  readonly closable: boolean;
}

interface AndesSelectTagContext {
  readonly $implicit: AndesSelectTag;
  /** Removes this value, exactly as the built-in remove button does. */
  readonly onClose: () => void;
  /**
   * Whether the tag is rendered in the `+ N ...` popover rather than in the trigger. There,
   * a remove button belongs in the Tab order; in the trigger, `Backspace` removes tags.
   */
  readonly inPopover: boolean;
}

type AndesSelectVariant =
  'outlined' | 'filled' | 'borderless' | 'underlined';
```

## Also exported

- `AndesSelectState`: The internal contract between `AndesSelect` and its compound parts.

## Tokens it reads

`--andes-color-accent-hover`, `--andes-color-background`, `--andes-color-border`, `--andes-color-danger`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-input`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-primary`, `--andes-color-primary-subtle`, `--andes-color-primary-text`, `--andes-color-selected-bg`, `--andes-color-warning-hover`, `--andes-control-font-size-lg`, `--andes-control-font-size-md`, `--andes-control-font-size-sm`, `--andes-control-height-lg`, `--andes-control-height-md`, `--andes-control-height-sm`, `--andes-control-line-height`, `--andes-control-padding-x-lg`, `--andes-control-padding-x-md`, `--andes-control-padding-x-sm`, `--andes-control-radius-lg`, `--andes-control-radius-md`, `--andes-control-radius-sm`, `--andes-duration-base`, `--andes-duration-fast`, `--andes-ease-in`, `--andes-ease-out`, `--andes-em-0-75`, `--andes-em-0-875`, `--andes-em-1`, `--andes-font-family`, `--andes-font-size-xs`, `--andes-font-weight-semibold`, `--andes-line-height-md`, `--andes-motion-duration-800ms`, `--andes-motion-duration-cycle-reduced`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-motion-ease-in-out`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-full`, `--andes-radius-sm`, `--andes-select-option-highlight`, `--andes-select-option-selected`, `--andes-select-option-selected-highlight`, `--andes-select-shadow-popover-fallback`, `--andes-shadow-popover`, `--andes-shadow-popup`, `--andes-size-0-5`, `--andes-size-0-75`, `--andes-size-1-25`, `--andes-size-1-5`, `--andes-size-2`, `--andes-size-2-5`, `--andes-size-3`, `--andes-size-32`, `--andes-size-4`, `--andes-size-6`, `--andes-size-60`, `--andes-size-64`, `--andes-size-80`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`
