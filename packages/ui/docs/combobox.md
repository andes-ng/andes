# combobox

## Use it for

A text field that filters a list of suggestions while the person types and keeps the picked value, single or multiple. It can also accept free text or create new options.

## Not for

- Picking from a short list without typing: `andes-select`.
- Suggestions after a trigger character inside longer text: `andes-mentions`.
- A search box with no suggestion list: `andes-input-search`.
- Hierarchical options: `andes-cascader` or `andes-tree-select`.

## Import

```ts
import { AndesCombobox, AndesComboboxContent, AndesComboboxEmpty, AndesComboboxInput, AndesComboboxItem } from '@andes-ng/ui';
```

## Example

```html
<andes-combobox
  aria-label="Assignee"
  [options]="people"
  [(value)]="assigneeId"
  placeholder="Search people"
  allowClear
/>
```

## Parts

Read the page of each part you write.

| Part | Selector |
| --- | --- |
| [`AndesCombobox`](combobox/AndesCombobox.md) | `andes-combobox` |
| [`AndesComboboxContent`](combobox/AndesComboboxContent.md) | `[andesComboboxContent]` |
| [`AndesComboboxEmpty`](combobox/AndesComboboxEmpty.md) | `[andesComboboxEmpty]` |
| [`AndesComboboxInput`](combobox/AndesComboboxInput.md) | `input[andesComboboxInput], textarea[andesComboboxInput]` |
| [`AndesComboboxItem`](combobox/AndesComboboxItem.md) | `[andesComboboxItem]` |

## Tokens it reads

`--andes-color-accent-hover`, `--andes-color-background`, `--andes-color-border`, `--andes-color-danger`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-input`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-primary`, `--andes-color-primary-subtle`, `--andes-color-primary-text`, `--andes-color-selected-bg`, `--andes-color-warning-hover`, `--andes-combobox-option-highlight`, `--andes-combobox-option-selected`, `--andes-combobox-option-selected-highlight`, `--andes-combobox-shadow-popover-fallback`, `--andes-control-font-size-lg`, `--andes-control-font-size-md`, `--andes-control-font-size-sm`, `--andes-control-height-lg`, `--andes-control-height-md`, `--andes-control-height-sm`, `--andes-control-line-height`, `--andes-control-padding-x-lg`, `--andes-control-padding-x-md`, `--andes-control-padding-x-sm`, `--andes-control-radius-lg`, `--andes-control-radius-md`, `--andes-control-radius-sm`, `--andes-duration-base`, `--andes-duration-slow`, `--andes-ease-out`, `--andes-em-0-125`, `--andes-em-0-75`, `--andes-em-1`, `--andes-font-family`, `--andes-font-size-md`, `--andes-font-size-sm`, `--andes-font-size-xs`, `--andes-font-weight-medium`, `--andes-font-weight-semibold`, `--andes-line-height-md`, `--andes-line-height-sm`, `--andes-motion-duration-1500ms`, `--andes-motion-duration-cycle`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-motion-ease-in-out`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-full`, `--andes-radius-sm`, `--andes-shadow-popover`, `--andes-shadow-popup`, `--andes-size-0-5`, `--andes-size-0-75`, `--andes-size-1-25`, `--andes-size-1-5`, `--andes-size-1-75`, `--andes-size-2`, `--andes-size-2-5`, `--andes-size-6`, `--andes-size-64`, `--andes-size-8`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-text-line-height`
