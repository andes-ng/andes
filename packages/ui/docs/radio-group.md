# radio-group

## Use it for

Choosing exactly one option from a short set where all of them stay visible, as radios, buttons or cards.

## Not for

- A long list of options: `andes-select` or `andes-combobox`.
- Choosing several options: `andes-checkbox-group`.
- A compact switch between views or modes: `andes-segmented`.
- A single on or off setting: `andes-switch`.

## Import

```ts
import { AndesRadio, AndesRadioGroup } from '@andes-ng/ui';
```

## Example

```html
<andes-radio-group aria-label="Plan" [(value)]="plan">
  <andes-radio value="basic">Basic</andes-radio>
  <andes-radio value="pro">Pro</andes-radio>
</andes-radio-group>
```

## API

### `AndesRadio`

Selector: `andes-radio`

A radio: the circle (or, in a `optionType="button"` group, the segment) and its label. The
default slot is the label; content with `slot="description"` becomes muted secondary text
under it.

```html
<andes-radio value="pro">
  Pro
  <span slot="description">For teams that ship every week.</span>
</andes-radio>
```

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | input | `unknown` | `undefined` | Compared with `===` (or the group's `compareWith`) against the group's value. Any type is accepted; the native input's `value` attribute (used for plain HTML form submission) gets `String(value)`. Required inside a group; optional for a standalone radio. |
| `checked` | two-way | `boolean` | `false` | Checked state of a standalone radio (one placed outside any `<andes-radio-group>`). Two-way bindable (`[(checked)]`); a one-way `[checked]="true"` only seeds the initial state. Selecting the radio sets it to `true` - like a native radio it cannot be unchecked by the user. Ignored inside a group, where the group's value decides which item is checked. |
| `disabled` | input | `boolean` | `false` | — |
| `readOnly` | input | `boolean` | `false` | Prevents changing the selection without visually disabling the radio: it stays focusable and keeps its normal look, it just cannot be selected (and gives no hover feedback). Enforced by cancelling the native `click`, since the platform has no `readonly` for radios. Inside a group, the group's `readOnly` applies too. |
| `id` | input | `string \| undefined` | `undefined` | — |
| `autoFocus` | input | `boolean` | `false` | Focus this item's native input once it first renders. |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | — |
| `status` | input | `AndesRadioStatus \| undefined` | `undefined` | Validation tier; unset, it takes the group's `status`. `error` paints the danger color and, when set on the radio itself, sets `aria-invalid` on its native input (a group's `status="error"` is announced on the radiogroup instead, the only place WAI-ARIA supports it); `warning` only paints the warning color. |
| `variant` | input | `AndesRadioVariant \| undefined` | `undefined` | `card` makes the whole item a bordered, clickable card. Unset, it takes the group's `variant`. Ignored inside an `optionType="button"` group, whose look wins. |
| `showIndicator` | input | `boolean \| undefined` | `undefined` | Whether the circle is drawn. Defaults to shown (unset takes the group's value); hiding it leaves the native input as the keyboard stop and the label (or card) as the click target. A button segment never draws a circle. |
| `indicator` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Replaces the default dot of the checked radio. A context-free template (typically an `ng-icon` drawn in `currentColor`, the primary color) sized from the circle. Unset, it takes the group's `indicator`. |

Content slots: `default`, `[slot=description]`

### `AndesRadioGroup`

Selector: `andes-radio-group`

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | two-way | `T \| null` | `null` | Selected value. Two-way bindable (`[(value)]`); also driven by `[formControl]`/ `[(ngModel)]` through the ControlValueAccessor. A one-way `[value]` that never changes only seeds the initial selection - use `[(value)]` to keep the parent in sync. |
| `name` | input | `string \| undefined` | `undefined` | — |
| `disabled` | input | `boolean` | `false` | — |
| `required` | input | `boolean` | `false` | — |
| `aria-invalid` | input | `boolean` | `false` | Marks the group as failing validation - sets `aria-invalid` on the radiogroup and tints every item with the danger color. Same result as `status="error"`. |
| `status` | input | `AndesRadioStatus \| undefined` | `undefined` | Validation tier for every item (an item's own `status` wins): `error` paints each item in the danger color and sets `aria-invalid` on the radiogroup, `warning` only paints it. Like AndesInput's and AndesCheckbox's `status`. |
| `readOnly` | input | `boolean` | `false` | Nothing can be changed, but the items stay focusable, keep their normal look (no hover or pressed feedback) and the group is announced as read-only (`aria-readonly`). Unlike `disabled`, the items are not dimmed and stay in the tab order. |
| `columns` | input | `number \| undefined` | `undefined` | Lays the items out in a grid of this many equal columns (a whole number of at least 1), for long lists and card pickers; `orientation` stays the simpler choice for a single row or column. A button group in columns is drawn as separate buttons, not one segmented bar. |
| `variant` | input | `AndesRadioVariant` | `'default'` | `card` turns every item into a bordered, fully clickable card (an option's own `variant` wins). Precedence: `optionType="button"` keeps its own look and wins over `card` - use one or the other on a group. |
| `showIndicator` | input | `boolean \| undefined` | `undefined` | Whether every item draws its circle (an item's own `showIndicator` wins). Defaults to shown; hide it on cards that are highlighted enough by their border and tint. A button segment never draws one. |
| `indicator` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Replaces the dot of the checked radio in every item (an item's own `indicator` wins). A context-free template, typically an `ng-icon` in `currentColor`, sized from the circle. |
| `compareWith` | input | `AndesRadioCompareWith<T> \| undefined` | `undefined` | Equality for matching `value` against the items' values - needed for object values, where the selected object is rarely the same reference as the option (a value loaded from the server, say). Defaults to `===`. Selections still emit the option's own value. |
| `loop` | input | `boolean` | `true` | Whether the arrow keys wrap around: ArrowRight/Down on the last radio moves to the first and ArrowLeft/Up on the first to the last (the native behavior, so the default). Set `false` to stop at the ends. |
| `orientation` | input | `AndesRadioGroupOrientation \| undefined` | `undefined` | Defaults to `horizontal` for `optionType="button"` (a segmented control) and to `vertical` for the classic style. |
| `options` | input | `readonly AndesRadioOptionInput<T>[]` | `[]` | Generate the items from data instead of (or in addition to, rendered before) projected `<andes-radio>` children. |
| `optionLabel` | input | `TemplateRef<AndesRadioOptionLabelContext<T>> \| undefined` | `undefined` | Custom label for every generated option; receives the option as `let-option`. |
| `optionType` | input | `AndesRadioOptionType` | `'default'` | — |
| `buttonStyle` | input | `AndesRadioButtonStyle` | `'outline'` | — |
| `size` | input | `AndesRadioSize \| undefined` | `undefined` | `md` unless set, or the enclosing `andesForm`'s `size`. |
| `block` | input | `boolean` | `false` | Stretch the group to its container's width, sharing it equally between the items. |
| `labelPlacement` | input | `AndesRadioLabelPlacement` | `'end'` | — |
| `autoFocus` | input | `boolean` | `false` | Focus the checked item (or the first enabled one) once the group first renders. |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | Ids describing the whole group; merged with the enclosing field's hint and messages. |
| `id` | input | `string \| undefined` | `undefined` | Id of the radiogroup element. Defaults to the enclosing field's control id. |
| `selectionChange` | output | `AndesRadioChange<T>` | — | Fires only when the user selects an item (click, Space or arrow keys) - not for programmatic writes. Named `selectionChange` rather than `change` because a `change` output would collide with the native `change` event bubbling up from the inner `<input type="radio">` (Angular binds `(change)` to both). |
| `focused` | output | `FocusEvent` | — | Focus entered the group from outside (it does not fire when moving between its radios). Needed as an output because `focus` does not bubble to the host. |
| `blurred` | output | `FocusEvent` | — | Focus left the group as a whole (not when moving between its radios). |

Content slots: `default`

## Types

```ts
type AndesRadioButtonStyle = 'outline' | 'solid';

interface AndesRadioChange<T = unknown> {
  value: T;
  /** The native `change` event of the `<input type="radio">` the user selected. */
  event: Event;
}

type AndesRadioCompareWith<T = unknown> = (a: T, b: T) => boolean;

type AndesRadioGroupOrientation = 'vertical' | 'horizontal';

type AndesRadioLabelPlacement = 'end' | 'start';

interface AndesRadioOption<T = unknown> {
  label: string;
  value: T;
  /** Secondary text under the label (muted, and linked to the input with
   *  `aria-describedby`), e.g. what a plan includes on a card. */
  description?: string;
  disabled?: boolean;
  /** This option's own variant, over the group's (one highlighted card in a plain list). */
  variant?: AndesRadioVariant;
  /** Native tooltip on the rendered item. */
  title?: string;
  /** `id` of the rendered native `<input type="radio">`. */
  id?: string;
  /** Extra CSS class(es) on the rendered `<andes-radio>` item, e.g. to restyle one option. */
  class?: string;
  /** Inline styles on the rendered `<andes-radio>` item - a style string or an object of
   *  CSS properties, as accepted by Angular's `[style]` binding. */
  style?: string | Record<string, string | number>;
}

type AndesRadioOptionInput<T = unknown> =
  AndesRadioOption<T> | (T & string) | (T & number);

interface AndesRadioOptionLabelContext<T = unknown> {
  $implicit: AndesRadioOption<T>;
  checked: boolean;
  index: number;
}

type AndesRadioOptionType = 'default' | 'button';

type AndesRadioSize = 'sm' | 'md' | 'lg';

type AndesRadioStatus = 'error' | 'warning';

type AndesRadioVariant = 'default' | 'card';
```

## Tokens it reads

`--andes-color-background`, `--andes-color-border`, `--andes-color-card`, `--andes-color-card-foreground`, `--andes-color-danger`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-input`, `--andes-color-muted-foreground`, `--andes-color-primary`, `--andes-color-primary-foreground`, `--andes-color-primary-subtle`, `--andes-color-primary-text`, `--andes-color-warning-hover`, `--andes-control-font-size-lg`, `--andes-control-font-size-md`, `--andes-control-font-size-sm`, `--andes-control-height-lg`, `--andes-control-height-md`, `--andes-control-height-sm`, `--andes-control-line-height`, `--andes-control-radius-lg`, `--andes-control-radius-md`, `--andes-control-radius-sm`, `--andes-font-family`, `--andes-font-size-sm`, `--andes-font-size-xs`, `--andes-font-weight-medium`, `--andes-line-height-md`, `--andes-line-height-sm`, `--andes-motion-duration-cycle`, `--andes-motion-duration-fast`, `--andes-motion-duration-slow`, `--andes-motion-duration-slower`, `--andes-motion-ease-in-out`, `--andes-motion-ease-in-out-circ`, `--andes-px-1`, `--andes-px-2`, `--andes-radio-button-radius`, `--andes-radio-group-columns`, `--andes-radius-full`, `--andes-radius-md`, `--andes-size-1-5`, `--andes-size-1-75`, `--andes-size-3`, `--andes-size-3-75`, `--andes-size-4`, `--andes-size-5-5`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-text-font-size`, `--andes-text-line-height`, `--andes-z-index-lifted`, `--andes-z-index-raised`
