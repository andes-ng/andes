# cascader

## Use it for

Picking one or several paths through a hierarchy, one column per level, from a field that opens on demand: country, region and city.

## Not for

- A flat list of options: `andes-select`.
- A hierarchy browsed as an expandable tree in a field: `andes-tree-select`.
- A tree that stays visible on the page: `andes-tree`.

## Import

```ts
import { AndesCascader } from '@andes-ng/ui';
```

## Example

```html
<andes-cascader
  aria-label="Location"
  [options]="locations"
  [(value)]="location"
  placeholder="Choose a city"
  allowClear
/>
```

## API

### `AndesCascader`

Selector: `andes-cascader`

A cascading select: a field that opens a panel with one column of options per level, so a
value is a path through a tree (province, city, district...). The value is the array of
values from the first level down; with `multiple` it is a list of such arrays, shown as
tags.

```html
<andes-cascader [options]="regions" [(value)]="path" placeholder="Pick a place" />
<andes-cascader [options]="regions" multiple showSearch [formControl]="places" />
```

## Keyboard

The field is a combobox whose popup is a tree: focus stays on the field and the option
under the cursor is announced through `aria-activedescendant`. `ArrowDown`/`ArrowUp` open
the panel and move within the column, `ArrowRight` opens the next column and moves into it,
`ArrowLeft` goes back to the parent, `Enter` picks the option (or opens the next column on
one that cannot be picked), `Home`/`End` jump to the first and last option, `Escape` closes.
With `showSearch`, typing filters every path into one list that `ArrowDown`/`ArrowUp` and
`Enter` work on. Arrows swap sides in right-to-left pages.

## Pointer

An option under the pointer is drawn highlighted (`data-highlighted`) only once the pointer
has moved over it, so a panel that opens beneath a pointer at rest shows no highlight. The
keyboard cursor (`data-active`) is separate and always visible; the next key press clears
the pointer highlight.

## Tags

With `multiple` every path is a tag. `maxTagCount` collapses the tags past a number - or,
`'responsive'`, past what fits on one row - into a `+ N ...` tag (reworded by
`maxTagPlaceholder`), which opens a popover listing and removing the hidden ones;
`maxTagPopover="false"` makes it plain text instead. `maxTagTextLength` cuts long tags short.

## Header, footer and scrolling

`panelHeader` and `panelFooter` put content above and below the columns, inside the panel.
`panelScroll` fires when a column (or the list of search results) scrolls: the "panel
scroll" of a cascader is the scrolling of its columns, and `event.target` is the column
that moved, so a `loadData` pager can watch the active one.

## Loading options on demand

With `loadData`, an option that has no `children` field (and is not `isLeaf`) is
expandable: expanding it calls `loadData` with the options from the first level down to it,
shows a spinner on it, and waits for the returned promise. `loadData` may add the children
to the option it is given, or the options input can be replaced - both are picked up.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `options` | input | `readonly AndesCascaderOption[] \| undefined` | `undefined` | The options of the first level, each with its own `children`. |
| `fieldNames` | input | `AndesCascaderFieldNames \| undefined` | `undefined` | Where an option object keeps its value, label, children, disabled and leaf flags. |
| `value` | two-way | `AndesCascaderModel` | `undefined` | The selection: the values from the first level down to the chosen option, or with `multiple` a list of such paths. Two-way bindable as `[(value)]`, and written by `ngModel` / `formControl` too. |
| `multiple` | input | `boolean` | `false` | Lets several paths be picked, with a checkbox on every option and tags in the field. |
| `changeOnSelect` | input | `boolean` | `false` | Lets an option that has children be picked too, not just the last level. |
| `expandTrigger` | input | `AndesCascaderExpandTrigger` | `'click'` | What opens the next column: a `click` (default) or the pointer resting on the option. |
| `showCheckedStrategy` | input | `AndesCascaderCheckedStrategy` | `'child'` | With `multiple`: list every checked leaf (`child`, default) or the checked branch. |
| `loadData` | input | `AndesCascaderLoadData \| undefined` | `undefined` | Loads the children of an option when it is expanded. See the class comment. |
| `showSearch` | input | `boolean \| AndesCascaderSearch` | `false` | Turns the field into a text input that searches every path. |
| `maxTagCount` | input | `AndesCascaderMaxTagCount \| undefined` | `undefined` | How many tags `multiple` shows before collapsing the rest into `+ N ...`. `'responsive'` keeps the tags on one row and shows as many as fit. |
| `maxTagPlaceholder` | input | `AndesCascaderMaxTagPlaceholder \| undefined` | `undefined` | Replaces the `+ N ...` text: a string, a function of the hidden tags, or a template. |
| `maxTagPopover` | input | `boolean` | `true` | Whether the `+ N ...` tag is a button opening a popover that lists - and removes - the hidden tags. Off, it is plain text with the hidden paths as a native tooltip. |
| `maxCount` | input | `number \| undefined` | `undefined` | With `multiple`, the most paths the value holds. Once it is reached the options that are not checked can no longer be checked (they still open their columns), and a check whose branch would overshoot it is refused. |
| `maxTagTextLength` | input | `number \| undefined` | `undefined` | Longest tag text, in characters, before it is cut short with "...". |
| `separator` | input | `string` | `' / '` | Joins the labels of a path, in the field and in search results. Default ` / `. |
| `displayRender` | input | `TemplateRef<AndesCascaderDisplayContext> \| undefined` | `undefined` | Renders the selection in the field (a path, or each tag). |
| `optionTemplate` | input | `TemplateRef<AndesCascaderOptionContext> \| undefined` | `undefined` | Renders the content of every option in the panel. |
| `expandIcon` | input | `TemplateRef<AndesCascaderOptionContext> \| undefined` | `undefined` | Replaces the arrow of an option that opens a column. Draw it pointing toward the inline end: it mirrors in right-to-left pages, as the default arrow does. Context as for `optionTemplate`. |
| `placeholder` | input | `string \| undefined` | `undefined` | — |
| `notFoundContent` | input | `AndesCascaderNotFound` | `undefined` | What the panel shows without options or search results: text or a template. `null` shows nothing; left unset it shows an `andes-empty` (the `select` preset, which follows `provideAndesEmpty()`). |
| `loading` | input | `boolean` | `false` | Shows a spinner in the field and a loading line in an empty panel. |
| `size` | input | `AndesCascaderSize` | `'md'` | — |
| `variant` | input | `AndesCascaderVariant` | `'outlined'` | — |
| `status` | input | `AndesCascaderStatus \| undefined` | `undefined` | — |
| `disabled` | input | `boolean` | `false` | — |
| `allowClear` | input | `boolean` | `false` | Shows a button that empties the selection while the field is hovered or focused. |
| `placement` | input | `AndesCascaderPlacement` | `'bottomLeft'` | — |
| `panelClass` | input | `string \| readonly string[] \| null` | `null` | Extra classes on the overlay pane - the hook for scoping custom properties. |
| `defaultOpen` | input | `boolean` | `false` | Opens the panel once, right after the first render, as though the field had been clicked. Later opening and closing are up to the user or `[(open)]`. |
| `required` | input | `boolean` | `false` | Marks the field required; surfaces as `aria-required` on the combobox. |
| `name` | input | `string \| undefined` | `undefined` | Posts the value with a native `<form>` submission: one hidden input per selected path, carrying this `name` and the value of the path's last option. Not needed with Angular forms, which read the value through the control instead. |
| `autoFocus` | input | `boolean` | `false` | Focuses the combobox once the cascader has rendered, like a native `autofocus`. |
| `searchValue` | two-way | `string` | `''` | The text typed into the search. Two-way bindable as `[(searchValue)]`; the cascader empties it when the panel closes. `searchInput` fires only for text the user typed. |
| `autoClearSearchValue` | input | `boolean` | `true` | With `multiple`, empties the search text after each pick. Turn it off to keep the results. |
| `tagTemplate` | input | `TemplateRef<AndesCascaderTagContext> \| undefined` | `undefined` | Renders each tag in `multiple` mode, in place of the built-in one. |
| `prefix` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Content rendered before the selection, inside the field box. |
| `suffixIcon` | input | `TemplateRef<unknown> \| null \| undefined` | `undefined` | Replaces the chevron. `null` removes it. |
| `searchIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | With `showSearch`, shown in place of the chevron while the panel is open - a magnifier that says the field is now a search. |
| `clearIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Replaces the clear button's icon. |
| `removeIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Replaces each tag's remove icon. |
| `loadingIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Replaces the spinner: the field's while `loading`, and the one on an option while its children load. |
| `panelHeader` | input | `TemplateRef<AndesCascaderPanelContext> \| undefined` | `undefined` | Content rendered above the columns, inside the panel - a hint, or filters. Context: the search text as `$implicit`, and a `close` callback. |
| `panelFooter` | input | `TemplateRef<AndesCascaderPanelContext> \| undefined` | `undefined` | Content rendered below the columns, inside the panel - an "Add" form, or a link to manage the options. Context as for {@link panelHeader}. A press on a text field in here keeps the focus it gives it, and keys typed there are not read as option navigation. |
| `labels` | input | `Partial<AndesCascaderLabels>` | `{}` | Overrides any of the cascader's strings, for translation. |
| `id` | input | `string \| undefined` | `undefined` | `id` of the combobox, so a `<label for>` names it and focuses it when clicked. |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | — |
| `aria-invalid` | input | `boolean` | `false` | — |
| `open` | two-way | `boolean` | `false` | Whether the panel is open. Two-way bindable as `[(open)]`; `openChange` fires on every transition, whatever caused it. A one-way `[open]` binding acts as a request. |
| `selectionChange` | output | `AndesCascaderChange` | — | The user changed the selection: the values and the option objects, in the value's shape. |
| `cleared` | output | `void` | — | The user emptied the selection with the clear button. |
| `searchInput` | output | `string` | — | The text typed into the search input. |
| `loadError` | output | `{ option: AndesCascaderOption; error: unknown; }` | — | `loadData` failed (threw or rejected) for this option. |
| `focused` | output | `FocusEvent` | — | Focus entered the cascader from outside it. |
| `blurred` | output | `FocusEvent` | — | Focus left the cascader altogether. Moving between the field and the panel's header or footer does not count. |
| `panelScroll` | output | `Event` | — | A column (or the list of search results) scrolled; `event.target` is the one that did. The hook for loading more options at the end of the column the user is in. |

## Types

```ts
interface AndesCascaderChange {
  /**
   * One path of values, or with `multiple` a list of them. Empty when the selection was
   * cleared.
   */
  value: AndesCascaderValue[] | AndesCascaderValue[][];
  /** The option objects matching `value`, in the same shape. */
  selectedOptions: AndesCascaderOption[] | AndesCascaderOption[][];
}

type AndesCascaderCheckedStrategy = 'child' | 'parent';

interface AndesCascaderDisplayContext {
  /** The labels from the first level down; same as `labels`. */
  $implicit: string[];
  labels: string[];
  selectedOptions: AndesCascaderOption[];
}

type AndesCascaderExpandTrigger = 'click' | 'hover';

interface AndesCascaderFieldNames {
  value?: string;
  label?: string;
  children?: string;
  disabled?: string;
  isLeaf?: string;
}

interface AndesCascaderLabels {
  clear: string;
  /** `{label}` is the tag's text. */
  remove: string;
  /** Shown in the panel while `loading` and there is nothing to show yet. */
  loading: string;
  /** `{count}` more tags than `maxTagCount`. */
  moreTags: string;
  /** Accessible name of the "+ N" tag and of the popover listing the hidden tags: `{count}`. */
  moreSelected: string;
  /** Spoken after a search: `{count}` results. */
  results: string;
  /** Name of a column of options, `{level}` from 1. */
  level: string;
  /** Spoken when the user adds paths to a multiple cascader: `{labels}`, their texts. */
  tagsAdded: string;
  /** Spoken when the user takes paths off a multiple cascader: `{labels}`, their texts. */
  tagsRemoved: string;
}

type AndesCascaderLoadData = (
  selectedOptions: AndesCascaderOption[],
) => void | Promise<void>;

type AndesCascaderMaxTagCount = number | 'responsive';

type AndesCascaderMaxTagPlaceholder =
  | string
  | ((omitted: readonly AndesCascaderTag[]) => string)
  | TemplateRef<{ $implicit: readonly AndesCascaderTag[] }>;

type AndesCascaderModel =
  | readonly AndesCascaderValue[]
  | readonly (readonly AndesCascaderValue[])[]
  | null
  | undefined;

type AndesCascaderNotFound =
  string | TemplateRef<unknown> | null | undefined;

interface AndesCascaderOption {
  value?: AndesCascaderValue;
  label?: string;
  /** The next level. Leave it out on an option whose children load on demand. */
  children?: AndesCascaderOption[];
  disabled?: boolean;
  /** `true` marks an option that has no children even though `loadData` is set. */
  isLeaf?: boolean;
  [key: string]: unknown;
}

interface AndesCascaderOptionContext {
  $implicit: AndesCascaderOption;
  label: string;
  /** The options from the first level down to this one. */
  path: AndesCascaderOption[];
  /** The text typed into the search while the option is a search result, otherwise `null`. */
  searchValue: string | null;
}

interface AndesCascaderPanelContext {
  /** The text typed into the search. */
  $implicit: string;
  /** Closes the panel. */
  close: () => void;
}

type AndesCascaderPlacement =
  'bottomLeft' | 'bottomRight' | 'topLeft' | 'topRight';

interface AndesCascaderSearch {
  /**
   * Decides whether a path matches the text typed. Receives the text and the options from the
   * first level down to the candidate. Default: any label in the path contains the text,
   * ignoring case.
   */
  filter?: (inputValue: string, path: AndesCascaderOption[]) => boolean;
  /** Orders the matching paths, as `Array.prototype.sort` would. Default: tree order. */
  sort?: (
    a: AndesCascaderOption[],
    b: AndesCascaderOption[],
    inputValue: string,
  ) => number;
  /** Most results shown; `false` for all of them. Default `50`. */
  limit?: number | false;
  /**
   * Renders each search result, in place of the highlighted path - and of `optionTemplate`,
   * which otherwise renders the results too. Its context's `searchValue` is the text typed.
   */
  render?: TemplateRef<AndesCascaderOptionContext>;
}

type AndesCascaderSize = 'sm' | 'md' | 'lg';

type AndesCascaderStatus = 'error' | 'warning';

interface AndesCascaderTag {
  /** The values from the first level down. */
  path: AndesCascaderValue[];
  /** The labels of the path. */
  labels: string[];
  /** The option objects of the path (empty for a value that is not in `options`). */
  selectedOptions: AndesCascaderOption[];
  /** `false` while the cascader is disabled. */
  closable: boolean;
}

interface AndesCascaderTagContext {
  $implicit: AndesCascaderTag;
  /** Removes this path, exactly as the built-in remove button does. */
  onClose: () => void;
}

type AndesCascaderValue = string | number;

type AndesCascaderVariant =
  'outlined' | 'filled' | 'borderless' | 'underlined';
```

## Also exported

- `ANDES_CASCADER_DEFAULT_LABELS`

## Tokens it reads

`--andes-cascader-anchor-width`, `--andes-cascader-column-height`, `--andes-cascader-column-width`, `--andes-cascader-option-highlight`, `--andes-cascader-shadow-popover-fallback`, `--andes-color-accent-hover`, `--andes-color-background`, `--andes-color-border`, `--andes-color-danger`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-input`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-primary`, `--andes-color-primary-foreground`, `--andes-color-primary-subtle`, `--andes-color-warning-hover`, `--andes-control-font-size-lg`, `--andes-control-font-size-md`, `--andes-control-font-size-sm`, `--andes-control-height-lg`, `--andes-control-height-md`, `--andes-control-height-sm`, `--andes-control-line-height`, `--andes-control-padding-x-lg`, `--andes-control-padding-x-md`, `--andes-control-padding-x-sm`, `--andes-control-radius-lg`, `--andes-control-radius-md`, `--andes-control-radius-sm`, `--andes-duration-base`, `--andes-em-0-75`, `--andes-em-0-875`, `--andes-em-1`, `--andes-font-family`, `--andes-font-size-xs`, `--andes-font-weight-semibold`, `--andes-line-height-md`, `--andes-motion-duration-1400ms`, `--andes-motion-duration-cycle-reduced`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-motion-ease-in`, `--andes-motion-ease-in-out`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-2`, `--andes-px-4`, `--andes-radius-full`, `--andes-radius-sm`, `--andes-shadow-popover`, `--andes-shadow-popup`, `--andes-size-0-5`, `--andes-size-0-75`, `--andes-size-1`, `--andes-size-1-25`, `--andes-size-1-5`, `--andes-size-2`, `--andes-size-2-5`, `--andes-size-3`, `--andes-size-36`, `--andes-size-4`, `--andes-size-45`, `--andes-size-6`, `--andes-size-8`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`
