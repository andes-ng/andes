# date-picker

## Use it for

Entering a date, a date range, several dates or a time from a form field, by typing or from a panel that opens on demand. `picker` selects weeks, months, quarters or years.

## Not for

- A calendar that stays visible on the page: `andes-calendar`.

## Import

```ts
import { AndesDatePicker } from '@andes-ng/ui';
```

## Example

```html
<andes-date-picker aria-label="Due date" [(value)]="dueDate" />
<andes-date-picker mode="range" aria-label="Stay" [(value)]="stay" />
<andes-date-picker
  picker="month"
  aria-label="Billing month"
  [(value)]="month"
/>
```

## Parts

Read the page of each part you write.

| Part | Selector |
| --- | --- |
| [`AndesDatePicker`](date-picker/AndesDatePicker.md) | `andes-date-picker` |

## Tokens it reads

`--andes-color-accent-hover`, `--andes-color-background`, `--andes-color-border`, `--andes-color-danger`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-input`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-primary`, `--andes-color-primary-text`, `--andes-color-warning-hover`, `--andes-control-font-size-lg`, `--andes-control-font-size-md`, `--andes-control-font-size-sm`, `--andes-control-height-lg`, `--andes-control-height-md`, `--andes-control-height-sm`, `--andes-control-line-height`, `--andes-control-padding-x-lg`, `--andes-control-padding-x-md`, `--andes-control-padding-x-sm`, `--andes-control-radius-lg`, `--andes-control-radius-md`, `--andes-control-radius-sm`, `--andes-date-picker-arrow-shadow-down`, `--andes-date-picker-arrow-shadow-up`, `--andes-date-picker-shadow-popover-fallback`, `--andes-date-picker-width`, `--andes-em-0-75`, `--andes-em-1`, `--andes-em-6-5625`, `--andes-font-family`, `--andes-font-size-sm`, `--andes-font-size-xs`, `--andes-font-weight-medium`, `--andes-line-height-md`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-motion-duration-slow`, `--andes-motion-ease-in`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-2`, `--andes-px-5`, `--andes-radius-full`, `--andes-radius-lg`, `--andes-radius-sm`, `--andes-shadow-popover`, `--andes-shadow-popup`, `--andes-size-0-5`, `--andes-size-0-75`, `--andes-size-1`, `--andes-size-1-5`, `--andes-size-1-75`, `--andes-size-14`, `--andes-size-2`, `--andes-size-2-5`, `--andes-size-24`, `--andes-size-3`, `--andes-size-30`, `--andes-size-4`, `--andes-size-50`, `--andes-size-56`, `--andes-size-6`, `--andes-size-60`, `--andes-size-7`, `--andes-size-80`, `--andes-size-9-5`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-swatch-black-8`, `--andes-text-line-height`
