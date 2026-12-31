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
import { AndesSelect, AndesSelectContent, AndesSelectGroup, AndesSelectItem, AndesSelectLabel, AndesSelectSeparator, AndesSelectTrigger, AndesSelectValue } from '@andes-ng/ui';
```

## Example

```html
<andes-select aria-label="Region" [options]="regions" [(value)]="region" />
```

## Parts

Read the page of each part you write.

| Part | Selector |
| --- | --- |
| [`AndesSelect`](select/AndesSelect.md) | `andes-select` |
| [`AndesSelectContent`](select/AndesSelectContent.md) | `andes-select-content` |
| [`AndesSelectGroup`](select/AndesSelectGroup.md) | `andes-select-group` |
| [`AndesSelectItem`](select/AndesSelectItem.md) | `andes-select-item` |
| [`AndesSelectLabel`](select/AndesSelectLabel.md) | `andes-select-label` |
| [`AndesSelectSeparator`](select/AndesSelectSeparator.md) | `andes-select-separator` |
| [`AndesSelectTrigger`](select/AndesSelectTrigger.md) | `andes-select-trigger` |
| [`AndesSelectValue`](select/AndesSelectValue.md) | `andes-select-value` |

## Also exported

- `AndesSelectState`: The internal contract between `AndesSelect` and its compound parts.
  - `maxTagPlaceholderTextFor(omitted: readonly AndesSelectTag[]): string`: Text of the `+ N ...` tag for a given list of hidden tags.
  - `maxTagPopoverLabelFor(count: number): string`: Accessible name of the `+ N ...` tag and its popover, for a number of hidden tags.
  - `removeTagLabelFor(label: string): string`: Accessible name of a tag's remove button.
  - `registerOverflowPanel(element: HTMLElement | null): void`: Registers the open `+ N ...` popover's pane (or `null`), so focus moving into it is not taken for focus leaving the select.
  - `setResponsiveTagCount(count: number | null): void`: Records how many tags fit in the trigger, for `maxTagCount="responsive"`.
  - `selectionEdges(item: AndesSelectItemRef): AndesSelectSelectionEdges`: Whether a selected option joins the selected options next to it.
  - `onOptionPointerMove(item: AndesSelectItemRef, event: PointerEvent): void`: Handles the pointer moving over an option: it becomes the highlighted one.
  - `onListPointerLeave(): void`: Handles the pointer leaving the option list: the highlight goes with it.
  - `togglePointer(event: MouseEvent): void`: Opens or closes the panel from a click on the trigger box.
  - `registerItem(item: AndesSelectItemRef): void`: Adds an option to the registry. Called by `AndesSelectItem` after its view inits.
  - `unregisterItem(item: AndesSelectItemRef): void`: Removes an option from the registry. Called by `AndesSelectItem` on destroy.
  - `registerCombobox(element: HTMLElement | null): void`: Registers the focusable combobox element. Called by `AndesSelectTrigger`.
  - `isSelected(item: AndesSelectItemRef): boolean`: Whether the given option carries a selected value.
  - `isSelectedValue(value: unknown): boolean`: Whether a raw value is selected.
  - `isFilteredOut(item: AndesSelectItemRef): boolean`: Whether the option is hidden by the current search.
  - `isBlocked(item: AndesSelectItemRef): boolean`: Whether the option is unselectable because `maxCount` has been reached.
  - `labelFor(value: unknown): string`: The best label available for a raw value.
  - `selectItem(item: AndesSelectItemRef): void`: Selects (or, in `multiple`/`tags` mode, toggles) an option.
  - `removeValue(value: unknown): void`: Removes one value (`multiple`/`tags` mode).
  - `clear(): void`: Clears the selection and the search text.
  - `onSearchInput(text: string): void`: Handles text typed into the search input.
  - `open(): void`: Opens the panel and moves focus to the selected (or first) option.
  - `close(): void`: Closes the panel; focus returns to the trigger.
  - `toggle(): void`: Opens the panel if closed, closes it if open.
  - `repositionPanel(): void`: Re-fits and re-positions an open panel after the trigger box changed size.
  - `focus(): void`: Moves focus to the combobox.
  - `onTriggerKeydown(event: KeyboardEvent): void`: Handles a `keydown` on the combobox (button or search input).
  - `markAsTouched(): void`: Marks the control as touched.
  - `onFocusIn(event: FocusEvent): void`: Tracks focus entering the select (its trigger or its panel).
  - `onFocusOut(event: FocusEvent): void`: Tracks focus leaving the select (its trigger or its panel).
  - `onPanelScroll(event: Event): void`: Handles a scroll of the option list.

## Tokens it reads

`--andes-color-accent-hover`, `--andes-color-background`, `--andes-color-border`, `--andes-color-danger`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-input`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-primary`, `--andes-color-primary-subtle`, `--andes-color-primary-text`, `--andes-color-selected-bg`, `--andes-color-warning-hover`, `--andes-control-font-size-lg`, `--andes-control-font-size-md`, `--andes-control-font-size-sm`, `--andes-control-height-lg`, `--andes-control-height-md`, `--andes-control-height-sm`, `--andes-control-line-height`, `--andes-control-padding-x-lg`, `--andes-control-padding-x-md`, `--andes-control-padding-x-sm`, `--andes-control-radius-lg`, `--andes-control-radius-md`, `--andes-control-radius-sm`, `--andes-duration-base`, `--andes-duration-fast`, `--andes-ease-in`, `--andes-ease-out`, `--andes-em-0-75`, `--andes-em-0-875`, `--andes-em-1`, `--andes-font-family`, `--andes-font-size-xs`, `--andes-font-weight-semibold`, `--andes-line-height-md`, `--andes-motion-duration-800ms`, `--andes-motion-duration-cycle-reduced`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-motion-ease-in-out`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-full`, `--andes-radius-sm`, `--andes-select-option-highlight`, `--andes-select-option-selected`, `--andes-select-option-selected-highlight`, `--andes-select-shadow-popover-fallback`, `--andes-shadow-popover`, `--andes-shadow-popup`, `--andes-size-0-5`, `--andes-size-0-75`, `--andes-size-1-25`, `--andes-size-1-5`, `--andes-size-2`, `--andes-size-2-5`, `--andes-size-3`, `--andes-size-32`, `--andes-size-4`, `--andes-size-6`, `--andes-size-60`, `--andes-size-64`, `--andes-size-80`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`
