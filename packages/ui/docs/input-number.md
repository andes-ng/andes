# input-number

## Use it for

Typing or stepping a numeric value with limits, precision and formatting as a decimal, a currency or a percentage.

## Not for

- Digits that are not a quantity, such as phone or document numbers: `andes-input`.
- Picking an approximate value along a range: `andes-slider`.
- A score in stars: `andes-rate`.

## Import

```ts
import { AndesInputNumber } from '@andes-ng/ui';
```

## Example

```html
<andes-input-number
  aria-label="Price"
  [(value)]="price"
  [min]="0"
  [precision]="2"
  format="currency"
  currency="EUR"
/>
```

## API

### `AndesInputNumber`

Selector: `andes-input-number`

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | two-way | `AndesInputNumberValue` | `null` | Two-way value; `null` is empty. A `string` is accepted too and read as a decimal. |
| `size` | input | `AndesInputNumberSize \| undefined` | `undefined` | `md` unless set, or the enclosing `andesForm`'s `size`. |
| `variant` | input | `AndesInputNumberVariant \| undefined` | `undefined` | `outlined` unless set, or the enclosing `andesForm`'s `variant`. |
| `status` | input | `AndesInputNumberStatus \| undefined` | `undefined` | — |
| `mode` | input | `AndesInputNumberMode` | `'input'` | — |
| `disabled` | input | `boolean` | `false` | — |
| `required` | input | `boolean` | `false` | — |
| `readOnly` | input | `boolean` | `false` | — |
| `min` | input | `AndesDecimalInput \| undefined` | `undefined` | Lowest allowed value. Typing past it is pulled back on blur; the stepper stops at it. |
| `max` | input | `AndesDecimalInput \| undefined` | `undefined` | — |
| `step` | input | `AndesDecimalInput` | `1` | How much one step adds. Shift multiplies it by 10, Alt by 0.1. |
| `precision` | input | `number \| undefined` | `undefined` | Fixed number of fraction digits: values are rounded to it and always shown with it. |
| `stringMode` | input | `boolean` | `false` | Emit and accept decimal strings instead of numbers, so no digit is ever lost to a double. |
| `controls` | input | `boolean` | `true` | Show the up/down stepper (`input` mode). Arrow keys still work when it is off. |
| `keyboard` | input | `boolean` | `true` | Whether Arrow/Page/Home/End step the value. Typing is unaffected. |
| `changeOnWheel` | input | `boolean` | `false` | Step with the mouse wheel while the field is focused. |
| `changeOnBlur` | input | `boolean` | `false` | Hold typed text back until the field blurs (or Enter is pressed). Off: every keystroke that reads as an in-range number updates the value right away; the final clamp always happens on blur. |
| `format` | input | `AndesInputNumberFormat` | `'none'` | Built-in locale formatting; `none` shows plain digits. |
| `locale` | input | `string \| undefined` | `undefined` | BCP 47 tag for `format`; defaults to the application locale. |
| `currency` | input | `string` | `'USD'` | ISO 4217 code for `format="currency"`. |
| `currencyDisplay` | input | `AndesInputNumberCurrencyDisplay` | `'symbol'` | — |
| `useGrouping` | input | `boolean` | `true` | — |
| `decimalSeparator` | input | `string` | `'.'` | Decimal separator of the plain (`format="none"`) text, e.g. `,`. |
| `formatter` | input | `AndesInputNumberFormatter \| undefined` | `undefined` | Replaces the built-in text for a value. Pair it with `parser`. |
| `parser` | input | `AndesInputNumberParser \| undefined` | `undefined` | Reads text the `formatter` wrote back into a value. |
| `inputmode` | input | `"text" \| "decimal" \| "numeric" \| undefined` | `undefined` | Overrides the on-screen keyboard hint (`numeric` for integers, `decimal` otherwise). |
| `addonBefore` | input | `string \| undefined` | `undefined` | — |
| `addonAfter` | input | `string \| undefined` | `undefined` | — |
| `placeholder` | input | `string \| undefined` | `undefined` | — |
| `increaseLabel` | input | `string` | `'Increase'` | — |
| `decreaseLabel` | input | `string` | `'Decrease'` | — |
| `id` | input | `string \| undefined` | `undefined` | — |
| `name` | input | `string \| undefined` | `undefined` | — |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | — |
| `aria-invalid` | input | `boolean` | `false` | — |
| `stepped` | output | `AndesInputNumberStep` | — | The value was stepped by a button, key or wheel (fires even when `valueChange` would not). |
| `pressEnter` | output | `KeyboardEvent` | — | Enter pressed in the field (never mid-composition); the typed text is committed first. |
| `focused` | output | `FocusEvent` | — | — |
| `blurred` | output | `FocusEvent` | — | — |

Content slots: `[slot=addon-before]`, `[slot=prefix]`, `[slot=suffix]`, `[slot=addon-after]`

## Types

```ts
type AndesDecimalInput = number | string;

type AndesInputNumberCurrencyDisplay =
  'symbol' | 'narrowSymbol' | 'code' | 'name';

type AndesInputNumberFormat =
  'none' | 'decimal' | 'currency' | 'percent';

type AndesInputNumberFormatter = (value: number | string) => string;

type AndesInputNumberMode = 'input' | 'spinner';

type AndesInputNumberParser = (
  text: string,
) => number | string | null | undefined;

type AndesInputNumberSize = 'sm' | 'md' | 'lg';

type AndesInputNumberStatus = 'error' | 'warning';

interface AndesInputNumberStep {
  /** The value after stepping. */
  readonly value: AndesInputNumberValue;
  /** The signed amount that was added, as a decimal string (`"0.1"`, `"-10"`). */
  readonly offset: string;
  readonly direction: AndesInputNumberStepDirection;
  readonly source: AndesInputNumberStepSource;
}

type AndesInputNumberStepDirection = 'up' | 'down';

type AndesInputNumberStepSource = 'handler' | 'keyboard' | 'wheel';

type AndesInputNumberValue = number | string | null;

type AndesInputNumberVariant =
  'outlined' | 'filled' | 'borderless' | 'underlined';
```

## Tokens it reads

`--andes-color-accent`, `--andes-color-background`, `--andes-color-border`, `--andes-color-danger`, `--andes-color-foreground`, `--andes-color-input`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-primary`, `--andes-color-warning-hover`, `--andes-control-padding-x-md`, `--andes-control-padding-x-sm`, `--andes-control-radius-lg`, `--andes-control-radius-md`, `--andes-control-radius-sm`, `--andes-em-1`, `--andes-font-family`, `--andes-font-size-md`, `--andes-font-size-sm`, `--andes-input-number-text-align`, `--andes-input-number-width`, `--andes-line-height-md`, `--andes-motion-duration-mid`, `--andes-px-1`, `--andes-px-2`, `--andes-size-10`, `--andes-size-3`, `--andes-size-5-5`, `--andes-size-6`, `--andes-size-8`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-text-line-height`, `--andes-z-index-lifted`
