# tree-select

## Use it for

Picking one or several values from a hierarchy shown in a panel that opens on demand, inside a form or a filter bar.

## Not for

- A flat list of options: `andes-select`.
- Choosing one path level by level, in columns: `andes-cascader`.
- A hierarchy that should stay on the screen: `andes-tree`.

## Import

```ts
import { AndesTreeSelect } from '@andes-ng/ui';
```

## Example

```html
<andes-tree-select
  aria-label="Department"
  placeholder="Choose a department"
  [nodes]="departments"
  [(value)]="department"
  showSearch
/>
```

## API

### `AndesTreeSelect`

Selector: `andes-tree-select`

A select whose options form a tree. The field shows the selection (one value, or removable
tags); the panel that opens above or below it holds an {@link AndesTree}, so every tree
feature - expanding, filtering, loading children on demand, field renaming, custom node
content, virtual scrolling - is available inside the panel.

```html
<andes-tree-select
  [nodes]="regions"
  [(value)]="region"
  placeholder="Pick a region"
  aria-label="Region"
/>
```

## Values

The value is the key of the selected node, or `null`. With `multiple` it is an array of keys
and the field shows a tag per node. With `checkable` the panel shows checkboxes that cascade
(use `checkStrictly` to make them independent) and `showCheckedStrategy` decides what the
value (and the tags) contain when a parent is checked: `child` (the default) only the leaves,
`parent` the topmost checked nodes, `all` every checked node.

## Tags

A multiple select shows a tag per node. `maxTagCount` collapses the tags past a number - or,
`'responsive'`, past what fits on one row - into a "+ N" tag, which opens a popover listing
(and removing) the hidden ones; `maxTagPopover="false"` makes it plain text instead.
`maxTagTextLength` cuts long tags short, and `maxCount` caps how many nodes the value holds.

## Search

`showSearch` adds a search box that filters the tree, in the panel by default or in the field
itself with `searchPlacement="trigger"`.

## Keyboard

With the field focused, ArrowDown, ArrowUp, Enter and Space open the panel and move focus
into its tree (ArrowDown on the field while the panel is open does the same, when focus came
back to it). Escape closes the panel and returns focus to the field, and Tab leaves.
Backspace removes the last tag of a multiple select. Inside the tree the usual treeview keys apply. The field
is the combobox and names the tree in `aria-controls`.

## Value

`labelInValue` swaps the bare keys for `{ value, label }` objects, in `value`, in
`selectionChange` and in `optionSelect` / `optionDeselect`: the label travels with the key, so
a selected node that is not in `nodes` (yet) still reads right in the field.

## Panel

`panelHeader` and `panelFooter` put content above and below the tree, inside the panel;
`panelScroll` fires when the panel's list scrolls (the virtual list too). `[(open)]` follows
the panel whoever opens or closes it, and `defaultOpen` opens it once on render.

## Forms

It is a `ControlValueAccessor`, and forwards `id`, `name` and the `aria-*` inputs to the
focusable field, so it works with `andes-form-field`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `nodes` | input | `AndesTreeNode[]` | `[]` | The options. Update it to deliver children loaded on demand. |
| `fieldNames` | input | `AndesTreeFieldNames \| undefined` | `undefined` | — |
| `value` | two-way | `AndesTreeSelectModel` | `null` | A key, `null`, or (multiple and checkable) an array of keys; with `labelInValue`, `{ value, label }` objects in their place. |
| `expandedKeys` | two-way | `AndesTreeKey[]` | `[]` | Open nodes, two-way. |
| `loadedKeys` | two-way | `AndesTreeKey[]` | `[]` | Nodes whose children `loadData` has loaded, two-way. Set it to say which nodes need no loading; take a key out of it to load that node again the next time it opens. |
| `searchValue` | two-way | `string` | `''` | The text in the search box. |
| `multiple` | input | `boolean` | `false` | — |
| `checkable` | input | `boolean` | `false` | Checkboxes in the panel; implies a multiple value. |
| `checkStrictly` | input | `boolean` | `false` | — |
| `showCheckedStrategy` | input | `AndesTreeCheckedStrategy` | `'child'` | — |
| `size` | input | `AndesTreeSelectSize` | `'md'` | — |
| `variant` | input | `AndesTreeSelectVariant` | `'outlined'` | — |
| `status` | input | `AndesTreeSelectStatus \| undefined` | `undefined` | — |
| `placeholder` | input | `string \| undefined` | `undefined` | — |
| `disabled` | input | `boolean` | `false` | — |
| `required` | input | `boolean` | `false` | — |
| `allowClear` | input | `boolean` | `false` | — |
| `loading` | input | `boolean` | `false` | — |
| `showSearch` | input | `boolean` | `false` | — |
| `searchPlacement` | input | `AndesTreeSelectSearchPlacement` | `'panel'` | — |
| `filterFn` | input | `((node: AndesTreeNode, query: string) => boolean) \| undefined` | `undefined` | — |
| `autoClearSearchValue` | input | `boolean` | `true` | In a multiple or checkable select, empties the search text after each pick, as the select does. Turn it off to keep the filtered tree while picking several matches. |
| `defaultOpen` | input | `boolean` | `false` | Opens the panel once, right after the first render, as though the field had been clicked. Later opening and closing are up to the user or `[(open)]`. |
| `labelInValue` | input | `boolean` | `false` | Emit and accept `{ value, label }` objects instead of bare keys. |
| `treeDefaultExpandAll` | input | `boolean` | `false` | Open every branch the first time options arrive. |
| `loadData` | input | `AndesTreeLoadData \| undefined` | `undefined` | — |
| `showLine` | input | `boolean` | `false` | — |
| `showIcon` | input | `boolean` | `false` | — |
| `switcherIcon` | input | `TemplateRef<AndesTreeNodeContext> \| undefined` | `undefined` | Replaces the expand arrow of the panel's branches (see the tree's `switcherIcon`). |
| `expandAction` | input | `AndesTreeExpandAction \| undefined` | `undefined` | What expands a branch: a click on the row, a double click, or only its switcher (`false`). |
| `virtualScroll` | input | `boolean` | `false` | — |
| `panelHeight` | input | `number` | `320` | Tallest the panel's list grows before it scrolls (a number is px). |
| `maxTagCount` | input | `AndesTreeSelectMaxTagCount \| undefined` | `undefined` | How many tags to show before the rest collapse into one "+ N" tag. `'responsive'` keeps the tags on one row and shows as many as fit. |
| `maxTagPlaceholder` | input | `AndesTreeSelectMaxTagPlaceholder \| undefined` | `undefined` | — |
| `maxTagPopover` | input | `boolean` | `true` | Whether the "+ N" tag is a button opening a popover that lists - and removes - the hidden tags. Off, it is plain text with the hidden titles as a native tooltip. |
| `maxCount` | input | `number \| undefined` | `undefined` | Most nodes a multiple or checkable select holds. Once the value reaches it, every other node in the panel is disabled until one is taken off; a check that would cascade past it is refused. |
| `maxTagTextLength` | input | `number \| undefined` | `undefined` | Longest tag text, in characters, before it is cut short with "...". |
| `placement` | input | `AndesTreeSelectPlacement` | `'bottomLeft'` | — |
| `matchTriggerWidth` | input | `number \| boolean \| undefined` | `undefined` | Panel width: `true` (the default) sizes it to the field, `false` to its own content, and a number sets it in px. |
| `panelClass` | input | `string \| readonly string[] \| null` | `null` | Extra classes on the overlay pane - the hook for scoping custom properties. |
| `tagTemplate` | input | `TemplateRef<AndesTreeSelectTagContext> \| undefined` | `undefined` | Renders each tag in a multiple select, in place of the built-in one. |
| `prefix` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Content rendered before the selection, inside the field box. |
| `suffixIcon` | input | `TemplateRef<unknown> \| null \| undefined` | `undefined` | Replaces the chevron. `null` removes it. |
| `clearIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Replaces the clear button's icon. |
| `removeIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Replaces each tag's remove icon. |
| `loadingIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Replaces the spinner shown in the field while `loading`. |
| `panelHeader` | input | `TemplateRef<AndesTreeSelectPanelContext> \| undefined` | `undefined` | Content rendered above the tree, inside the panel - a hint, or filters. Context: the search text as `$implicit`, and a `close` callback. |
| `panelFooter` | input | `TemplateRef<AndesTreeSelectPanelContext> \| undefined` | `undefined` | Content rendered below the tree, inside the panel - an "Add" form, or a link to manage the options. Context as for {@link panelHeader}. |
| `labels` | input | `Partial<AndesTreeSelectLabels>` | `{}` | — |
| `notFoundContent` | input | `string \| TemplateRef<unknown> \| null \| undefined` | `undefined` | What the panel shows when there is nothing to pick: text or a template. `null` shows nothing at all; left unset it shows an `andes-empty` (the `select` preset, which follows `provideAndesEmpty()`) with the `empty` label as its message when one is given. |
| `id` | input | `string \| undefined` | `undefined` | — |
| `name` | input | `string \| undefined` | `undefined` | — |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | — |
| `aria-invalid` | input | `boolean` | `false` | — |
| `open` | two-way | `boolean` | `false` | Whether the panel is open. Two-way bindable as `[(open)]`; `openChange` fires on every transition, whatever caused it. A one-way `[open]` binding acts as a request: the user can still close the panel, and the binding only re-applies when its value changes. |
| `searched` | output | `string` | — | The search text changed because the user typed. |
| `cleared` | output | `void` | — | The clear button emptied the select. |
| `focused` | output | `FocusEvent` | — | — |
| `blurred` | output | `FocusEvent` | — | — |
| `selectionChange` | output | `AndesTreeSelectModel` | — | The user changed the selection - picked, checked, removed a tag or cleared - with the new value, in the shape of `value`. Never fires for a value written by a form or a binding. |
| `optionSelect` | output | `AndesTreeKey \| AndesTreeSelectLabeledValue` | — | The user added a node to the selection: its key, or `{ value, label }` with `labelInValue`. |
| `optionDeselect` | output | `AndesTreeKey \| AndesTreeSelectLabeledValue` | — | The user took a node off the selection (a tag removed, a node unchecked): same shape. |
| `panelScroll` | output | `Event` | — | The panel's list scrolled (the virtual list too) - the hook for loading more nodes at its end. |

## Types

```ts
interface AndesTreeSelectLabeledValue {
  value: AndesTreeKey;
  label: string;
}

interface AndesTreeSelectLabels {
  /** Shown in the panel when there are no nodes, or none match the search. */
  empty: string;
  /** Shown in the panel while `loading` is on and there are no nodes yet. */
  loading: string;
  /** Placeholder of the search box. */
  searchPlaceholder: string;
  /** Accessible name of the search box. */
  searchLabel: string;
  /** Accessible name of the clear button. */
  clear: string;
  /** Accessible name of a tag's remove button. */
  remove: (title: string) => string;
  /** Text of the tag that stands for the tags hidden by `maxTagCount`. */
  more: (count: number) => string;
  /** Accessible name of that tag, and of the popover it opens, listing the hidden tags. */
  moreSelected: (count: number) => string;
  /** Announced when the user adds nodes to a multiple select (their titles). */
  tagsAdded: (titles: readonly string[]) => string;
  /** Announced when the user takes nodes off a multiple select (their titles). */
  tagsRemoved: (titles: readonly string[]) => string;
}

type AndesTreeSelectMaxTagCount = number | 'responsive';

type AndesTreeSelectMaxTagPlaceholder =
  | ((omitted: AndesTreeSelectOption[]) => string)
  | TemplateRef<{ $implicit: AndesTreeSelectOption[] }>;

type AndesTreeSelectModel =
  | AndesTreeSelectValue
  | AndesTreeSelectLabeledValue
  | AndesTreeSelectLabeledValue[];

interface AndesTreeSelectOption {
  key: AndesTreeKey;
  title: string;
  /** The node object; `undefined` for a key whose node is not in `nodes` (yet). */
  node: AndesTreeNode | undefined;
}

interface AndesTreeSelectPanelContext {
  /** The text typed into the search. */
  $implicit: string;
  /** Closes the panel. */
  close: () => void;
}

type AndesTreeSelectPlacement =
  'bottomLeft' | 'bottomRight' | 'topLeft' | 'topRight';

type AndesTreeSelectSearchPlacement = 'panel' | 'trigger';

type AndesTreeSelectSize = 'sm' | 'md' | 'lg';

type AndesTreeSelectStatus = 'error' | 'warning';

interface AndesTreeSelectTag extends AndesTreeSelectOption {
  /** `false` while the select is disabled. */
  closable: boolean;
}

interface AndesTreeSelectTagContext {
  $implicit: AndesTreeSelectTag;
  /** Removes this node from the selection, exactly as the built-in remove button does. */
  onClose: () => void;
}

type AndesTreeSelectValue = AndesTreeKey | AndesTreeKey[] | null;

type AndesTreeSelectVariant =
  'outlined' | 'filled' | 'borderless' | 'underlined';
```

## Tokens it reads

`--andes-color-background`, `--andes-color-border`, `--andes-color-danger`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-input`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-primary`, `--andes-color-warning-hover`, `--andes-control-font-size-lg`, `--andes-control-font-size-md`, `--andes-control-height-lg`, `--andes-control-height-md`, `--andes-control-height-sm`, `--andes-control-line-height`, `--andes-control-padding-x-lg`, `--andes-control-padding-x-md`, `--andes-control-padding-x-sm`, `--andes-control-radius-lg`, `--andes-control-radius-md`, `--andes-control-radius-sm`, `--andes-duration-base`, `--andes-em-0-75`, `--andes-em-0-875`, `--andes-em-1`, `--andes-font-family`, `--andes-font-size-xs`, `--andes-line-height-md`, `--andes-motion-duration-1400ms`, `--andes-motion-duration-cycle-reduced`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-motion-ease-in`, `--andes-motion-ease-in-out`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-full`, `--andes-radius-sm`, `--andes-shadow-md`, `--andes-shadow-popup`, `--andes-size-0-5`, `--andes-size-0-75`, `--andes-size-1`, `--andes-size-1-25`, `--andes-size-1-5`, `--andes-size-16`, `--andes-size-2`, `--andes-size-2-5`, `--andes-size-48`, `--andes-size-6`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-swatch-0f172a`, `--andes-swatch-2563eb`, `--andes-swatch-64748b`, `--andes-swatch-cbd5e1`, `--andes-swatch-e2e8f0`, `--andes-swatch-f1f5f9`, `--andes-swatch-white`, `--andes-tree-select-background-fallback`, `--andes-tree-select-border-fallback`, `--andes-tree-select-focus-ring-fallback`, `--andes-tree-select-foreground-fallback`, `--andes-tree-select-input-fallback`, `--andes-tree-select-muted-fallback`, `--andes-tree-select-muted-foreground-fallback`, `--andes-tree-select-popover-fallback`, `--andes-tree-select-popover-foreground-fallback`, `--andes-tree-select-primary-fallback`, `--andes-tree-select-shadow-md-fallback`
