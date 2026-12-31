# input

## Use it for

One line of free text in a form: names, emails, addresses. The same family has `andes-input-password`, `andes-input-search`, `andes-input-otp` for one-time codes and `andes-input-group` to join controls.

## Not for

- Several lines of text: `andes-textarea`.
- A quantity or an amount of money: `andes-input-number`.
- A date or a time: `andes-date-picker`.
- Text with suggestions while typing: `andes-combobox`.

## Import

```ts
import { AndesInput, AndesInputGroup, AndesInputOtp, AndesInputPassword, AndesInputSearch } from '@andes-ng/ui';
```

## Example

```html
<andes-input aria-label="Email" type="email" [(value)]="email" clearable />
<andes-input-password aria-label="Password" [(value)]="password" />
<andes-input-search
  aria-label="Search orders"
  enterButton
  (searched)="search($event)"
/>
<andes-input-otp aria-label="Verification code" (complete)="verify($event)" />
```

## API

### `AndesInput`

Selector: `andes-input`

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | input | `AndesInputType` | `'text'` | — |
| `value` | two-way | `string` | `''` | — |
| `size` | input | `AndesInputSize \| undefined` | `undefined` | `md` unless set, or the enclosing `andesForm`'s `size`. |
| `variant` | input | `AndesInputVariant \| undefined` | `undefined` | `outlined` unless set, or the enclosing `andesForm`'s `variant`. |
| `status` | input | `AndesInputStatus \| undefined` | `undefined` | — |
| `disabled` | input | `boolean` | `false` | — |
| `required` | input | `boolean` | `false` | — |
| `readOnly` | input | `boolean` | `false` | — |
| `clearable` | input | `boolean` | `false` | — |
| `loading` | input | `boolean` | `false` | Shows a spinner at the end of the field and marks it `aria-busy`, for a value that is being checked or fetched (a username against the server, say). Typing stays possible. On a search field the spinner goes on the search button instead and `(searched)` is suppressed. |
| `showCount` | input | `boolean` | `false` | — |
| `countFormatter` | input | `AndesInputCountFormatter \| undefined` | `undefined` | — |
| `countMax` | input | `number \| undefined` | `undefined` | A soft limit for the counter: going over it flags the field (and the counter) instead of blocking input, unless `countExceedFormatter` is set. Falls back to `maxLength`. |
| `countStrategy` | input | `AndesInputCountStrategy \| undefined` | `undefined` | How the counter (and `countMax`) measures the value; UTF-16 code units by default. |
| `countExceedFormatter` | input | `AndesInputCountExceedFormatter \| undefined` | `undefined` | Trims typed or pasted text that goes over `countMax` (or `maxLength`). |
| `clearIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Replaces the clear button's default "x" icon. |
| `clearLabel` | input | `string` | `'Clear'` | The clear button's accessible name - translate it with the rest of the form. |
| `addonBefore` | input | `string \| undefined` | `undefined` | — |
| `addonAfter` | input | `string \| undefined` | `undefined` | — |
| `placeholder` | input | `string \| undefined` | `undefined` | — |
| `autocomplete` | input | `string \| undefined` | `undefined` | — |
| `maxLength` | input | `number \| undefined` | `undefined` | — |
| `id` | input | `string \| undefined` | `undefined` | — |
| `name` | input | `string \| undefined` | `undefined` | — |
| `inputMode` | input | `string \| undefined` | `undefined` | The virtual keyboard to offer (`numeric`, `decimal`, `tel`, `email`...), written on the native field as `inputmode`. |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | — |
| `aria-invalid` | input | `boolean` | `false` | — |
| `pressEnter` | output | `KeyboardEvent` | — | Enter pressed in the field (never mid-IME-composition). |
| `cleared` | output | `void` | — | The clear button emptied the field. |
| `focused` | output | `FocusEvent` | — | The native input took focus (the same `FocusEvent` it received). |
| `blurred` | output | `FocusEvent` | — | The native input lost focus (the same `FocusEvent` it received). |

Content slots: `[slot=addon-before]`, `[slot=prefix]`, `[slot=suffix]`, `[slot=addon-after]`

### `AndesInputGroup`

Selector: `andes-input-group`

Lays inputs, buttons and other controls out as one attached row: neighbours share a single
border and only the outer corners stay rounded - e.g. a currency picker, an amount field and
a "Convert" button reading as one control. Give the fields the same `size`; buttons next to
a field stretch to the field's height, so they line up whatever their own size.

The host is the `role="group"` element, so `aria-label` / `aria-labelledby` set on it name
the whole row. The row is one control: hovering any part tints its outline and focusing any
part draws one focus border and ring around the whole row, instead of each child drawing its
own. The ring takes the status of the part that has focus (error or warning, including a value
past `countMax`) and the primary colour when that part has none, so a valid field beside one
in error keeps the normal ring. A focused button gets a 2px inset mark on keyboard focus.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `block` | input | `boolean` | `false` | Stretches the row to its container's width; the fields share the room the buttons leave. |

Content slots: `default`

### `AndesInputOtp`

Selector: `andes-input-otp`

A one-time-code field split into `length` single-character cells.
Typing advances to the next cell, pasting (or an SMS autofill landing in one cell) spreads
the code across the cells, Backspace in an empty cell steps back and clears the previous one.

The bound value and the form control track every edit, not only a fully filled code - so
`required`/`minlength` validators see partial input - and `(complete)` is the "all cells
filled" signal.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | two-way | `string` | `''` | — |
| `length` | input | `number` | `6` | — |
| `mask` | input | `string \| boolean` | `false` | `true` masks every filled cell with "•"; a string masks with that character instead. |
| `formatter` | input | `AndesInputOtpFormatter \| undefined` | `undefined` | Applied to typed/pasted text before it lands in the cells - may also filter characters out. |
| `separator` | input | `AndesInputOtpSeparator \| undefined` | `undefined` | Drawn between every pair of cells (decorative, hidden from assistive technology). A function or a template receives the index of the cell the separator follows. |
| `size` | input | `AndesInputSize \| undefined` | `undefined` | `md` unless set, or the enclosing `andesForm`'s `size`. |
| `variant` | input | `AndesInputVariant \| undefined` | `undefined` | `outlined` unless set, or the enclosing `andesForm`'s `variant`. |
| `status` | input | `AndesInputStatus \| undefined` | `undefined` | — |
| `disabled` | input | `boolean` | `false` | — |
| `required` | input | `boolean` | `false` | Announces every cell as required (`aria-required`); also set by a required field. |
| `autocomplete` | input | `string` | `'one-time-code'` | — |
| `inputMode` | input | `string` | `'text'` | — |
| `id` | input | `string \| undefined` | `undefined` | — |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | — |
| `aria-invalid` | input | `boolean` | `false` | — |
| `complete` | output | `string` | — | Emits the full code whenever an edit leaves every cell filled. |
| `cellsChange` | output | `string[]` | — | Emits every cell's character (`''` for an empty one) on each user edit. Unlike the value, it keeps holes in place, so it tells which cells a partial code fills. |

### `AndesInputPassword`

Selector: `andes-input-password`

A password field with a show/hide toggle. Everything `andes-input` accepts (size, variant,
status, addons, count, clear, forms...) applies here too.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `visibilityToggle` | input | `boolean` | `true` | Whether to render the show/hide toggle at all. |
| `visible` | two-way | `boolean` | `false` | Whether the password is shown as plain text - two-way bindable as `[(visible)]`; listen to `(visibleChange)` to react to the toggle. |
| `visibilityIcon` | input | `TemplateRef<AndesInputVisibilityIconContext> \| undefined` | `undefined` | Replaces the toggle's eye icons. The template gets whether the password is currently visible: `<ng-template let-visible>`. |
| `visibilityToggleTabIndex` | input | `number` | `0` | The toggle's `tabindex`; `-1` keeps it out of the Tab order (it stays clickable). |
| `value` | two-way | `string` | `''` | — |
| `size` | input | `AndesInputSize \| undefined` | `undefined` | `md` unless set, or the enclosing `andesForm`'s `size`. |
| `variant` | input | `AndesInputVariant \| undefined` | `undefined` | `outlined` unless set, or the enclosing `andesForm`'s `variant`. |
| `status` | input | `AndesInputStatus \| undefined` | `undefined` | — |
| `disabled` | input | `boolean` | `false` | — |
| `required` | input | `boolean` | `false` | — |
| `readOnly` | input | `boolean` | `false` | — |
| `clearable` | input | `boolean` | `false` | — |
| `loading` | input | `boolean` | `false` | Shows a spinner at the end of the field and marks it `aria-busy`, for a value that is being checked or fetched (a username against the server, say). Typing stays possible. On a search field the spinner goes on the search button instead and `(searched)` is suppressed. |
| `showCount` | input | `boolean` | `false` | — |
| `countFormatter` | input | `AndesInputCountFormatter \| undefined` | `undefined` | — |
| `countMax` | input | `number \| undefined` | `undefined` | A soft limit for the counter: going over it flags the field (and the counter) instead of blocking input, unless `countExceedFormatter` is set. Falls back to `maxLength`. |
| `countStrategy` | input | `AndesInputCountStrategy \| undefined` | `undefined` | How the counter (and `countMax`) measures the value; UTF-16 code units by default. |
| `countExceedFormatter` | input | `AndesInputCountExceedFormatter \| undefined` | `undefined` | Trims typed or pasted text that goes over `countMax` (or `maxLength`). |
| `clearIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Replaces the clear button's default "x" icon. |
| `clearLabel` | input | `string` | `'Clear'` | The clear button's accessible name - translate it with the rest of the form. |
| `addonBefore` | input | `string \| undefined` | `undefined` | — |
| `addonAfter` | input | `string \| undefined` | `undefined` | — |
| `placeholder` | input | `string \| undefined` | `undefined` | — |
| `autocomplete` | input | `string \| undefined` | `undefined` | — |
| `maxLength` | input | `number \| undefined` | `undefined` | — |
| `id` | input | `string \| undefined` | `undefined` | — |
| `name` | input | `string \| undefined` | `undefined` | — |
| `inputMode` | input | `string \| undefined` | `undefined` | The virtual keyboard to offer (`numeric`, `decimal`, `tel`, `email`...), written on the native field as `inputmode`. |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | — |
| `aria-invalid` | input | `boolean` | `false` | — |
| `pressEnter` | output | `KeyboardEvent` | — | Enter pressed in the field (never mid-IME-composition). |
| `cleared` | output | `void` | — | The clear button emptied the field. |
| `focused` | output | `FocusEvent` | — | The native input took focus (the same `FocusEvent` it received). |
| `blurred` | output | `FocusEvent` | — | The native input lost focus (the same `FocusEvent` it received). |

Content slots: `[slot=addon-before]`, `[slot=prefix]`, `[slot=suffix]`, `[slot=addon-after]`

### `AndesInputSearch`

Selector: `andes-input-search`

A search field with an attached search button. Everything `andes-input` accepts (size,
variant, status, addons, count, clear, forms...) applies here too.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `enterButton` | input | `AndesInputSearchEnterButton` | `false` | `false` (default): a neutral icon button. `true`: a primary icon button. A string: a primary button with that text as its label. A template: a primary button drawing that content - it must carry its own accessible name (visible text, or an `aria-label` on an icon). |
| `searchIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Replaces the magnifier icon of an icon-only search button. |
| `searched` | output | `AndesInputSearchEvent` | — | Enter in the field, a button click, or the clear button (with `source: 'clear'`). Not named `search`: that is a native DOM event of `type="search"` inputs, and an output shadowing it would fire for both. |
| `value` | two-way | `string` | `''` | — |
| `size` | input | `AndesInputSize \| undefined` | `undefined` | `md` unless set, or the enclosing `andesForm`'s `size`. |
| `variant` | input | `AndesInputVariant \| undefined` | `undefined` | `outlined` unless set, or the enclosing `andesForm`'s `variant`. |
| `status` | input | `AndesInputStatus \| undefined` | `undefined` | — |
| `disabled` | input | `boolean` | `false` | — |
| `required` | input | `boolean` | `false` | — |
| `readOnly` | input | `boolean` | `false` | — |
| `clearable` | input | `boolean` | `false` | — |
| `loading` | input | `boolean` | `false` | Shows a spinner at the end of the field and marks it `aria-busy`, for a value that is being checked or fetched (a username against the server, say). Typing stays possible. On a search field the spinner goes on the search button instead and `(searched)` is suppressed. |
| `showCount` | input | `boolean` | `false` | — |
| `countFormatter` | input | `AndesInputCountFormatter \| undefined` | `undefined` | — |
| `countMax` | input | `number \| undefined` | `undefined` | A soft limit for the counter: going over it flags the field (and the counter) instead of blocking input, unless `countExceedFormatter` is set. Falls back to `maxLength`. |
| `countStrategy` | input | `AndesInputCountStrategy \| undefined` | `undefined` | How the counter (and `countMax`) measures the value; UTF-16 code units by default. |
| `countExceedFormatter` | input | `AndesInputCountExceedFormatter \| undefined` | `undefined` | Trims typed or pasted text that goes over `countMax` (or `maxLength`). |
| `clearIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Replaces the clear button's default "x" icon. |
| `clearLabel` | input | `string` | `'Clear'` | The clear button's accessible name - translate it with the rest of the form. |
| `addonBefore` | input | `string \| undefined` | `undefined` | — |
| `addonAfter` | input | `string \| undefined` | `undefined` | — |
| `placeholder` | input | `string \| undefined` | `undefined` | — |
| `autocomplete` | input | `string \| undefined` | `undefined` | — |
| `maxLength` | input | `number \| undefined` | `undefined` | — |
| `id` | input | `string \| undefined` | `undefined` | — |
| `name` | input | `string \| undefined` | `undefined` | — |
| `inputMode` | input | `string \| undefined` | `undefined` | The virtual keyboard to offer (`numeric`, `decimal`, `tel`, `email`...), written on the native field as `inputmode`. |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | — |
| `aria-invalid` | input | `boolean` | `false` | — |
| `pressEnter` | output | `KeyboardEvent` | — | Enter pressed in the field (never mid-IME-composition). |
| `cleared` | output | `void` | — | The clear button emptied the field. |
| `focused` | output | `FocusEvent` | — | The native input took focus (the same `FocusEvent` it received). |
| `blurred` | output | `FocusEvent` | — | The native input lost focus (the same `FocusEvent` it received). |

Content slots: `[slot=addon-before]`, `[slot=prefix]`, `[slot=suffix]`, `[slot=addon-after]`

## Types

```ts
type AndesInputCountExceedFormatter = (
  value: string,
  config: { max: number },
) => string;

type AndesInputCountFormatter = (info: AndesInputCountInfo) => string;

interface AndesInputCountInfo {
  value: string;
  /** The count as measured by `countStrategy` (UTF-16 code units without one). */
  count: number;
  /** The effective limit: `countMax` when set, otherwise `maxLength`. */
  maxLength: number | undefined;
}

type AndesInputCountStrategy = (value: string) => number;

type AndesInputOtpFormatter = (value: string) => string;

type AndesInputOtpSeparator =
  | string
  | ((index: number) => string)
  | TemplateRef<AndesInputOtpSeparatorContext>;

interface AndesInputOtpSeparatorContext {
  $implicit: number;
}

type AndesInputSearchEnterButton =
  boolean | string | TemplateRef<unknown>;

interface AndesInputSearchEvent {
  value: string;
  source: AndesInputSearchSource;
  event?: Event;
}

type AndesInputSearchSource = 'input' | 'clear';

type AndesInputSize = 'sm' | 'md' | 'lg';

type AndesInputStatus = 'error' | 'warning';

type AndesInputType =
  'text' | 'email' | 'password' | 'number' | 'search' | 'tel' | 'url';

type AndesInputVariant =
  'outlined' | 'filled' | 'borderless' | 'underlined';

interface AndesInputVisibilityIconContext {
  $implicit: boolean;
}
```

## Tokens it reads

`--andes-color-background`, `--andes-color-border`, `--andes-color-danger`, `--andes-color-danger-text`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-input`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-primary`, `--andes-color-warning-hover`, `--andes-control-font-size-lg`, `--andes-control-font-size-md`, `--andes-control-font-size-sm`, `--andes-control-height-lg`, `--andes-control-height-md`, `--andes-control-height-sm`, `--andes-control-line-height`, `--andes-control-padding-x-md`, `--andes-control-padding-x-sm`, `--andes-control-radius-lg`, `--andes-control-radius-md`, `--andes-control-radius-sm`, `--andes-duration-base`, `--andes-em-1`, `--andes-font-family`, `--andes-font-size-md`, `--andes-font-size-sm`, `--andes-font-size-xs`, `--andes-input-text-align`, `--andes-line-height-md`, `--andes-line-height-sm`, `--andes-motion-duration-800ms`, `--andes-motion-duration-cycle-reduced`, `--andes-motion-duration-mid`, `--andes-px-1`, `--andes-px-2`, `--andes-px-3`, `--andes-radius-full`, `--andes-radius-sm`, `--andes-size-1-75`, `--andes-size-10`, `--andes-size-3-75`, `--andes-size-6`, `--andes-size-8`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-text-line-height`, `--andes-z-index-lifted`, `--andes-z-index-raised`, `--andes-z-index-raised-high`
