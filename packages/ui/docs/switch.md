# switch

## Use it for

Turning a single setting on or off, where the change takes effect right away.

## Not for

- A choice that is only sent when a form is submitted, such as accepting terms: `andes-checkbox`.
- Choosing between named options: `andes-segmented` or `andes-radio-group`.
- A formatting or view button that stays pressed: `andes-toggle`.

## Import

```ts
import { AndesSwitch } from '@andes-ng/ui';
```

## Example

```html
<andes-switch [(checked)]="notifications">Email notifications</andes-switch>
```

## API

### `AndesSwitch`

Selector: `andes-switch`

An on/off toggle rendered as a native `<button role="switch">`.

The button sits in a `<label>` together with the projected text: the default slot (or
`[slot=label]`) is the label and `[slot=description]` secondary text, so clicking either
toggles the switch. The accessible name is the label alone; the description is linked with
`aria-describedby`. `[slot=checked]` / `[slot=unchecked]` fill the track.

Styling hooks - CSS custom properties read from the `<andes-switch>` host (or any ancestor),
each falling back to the design-token default for the current `size`:
- geometry: `--andes-switch-track-height`, `--andes-switch-track-width` (a minimum - the track
  still grows to fit its content), `--andes-switch-thumb-size`, `--andes-switch-track-padding`,
  `--andes-switch-inner-margin` (gap between track content and the far edge);
- color: `--andes-switch-track-color`, `--andes-switch-track-hover-color`,
  `--andes-switch-track-checked-color`, `--andes-switch-track-checked-hover-color`,
  `--andes-switch-thumb-color`, `--andes-switch-thumb-shadow`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `checked` | two-way | `boolean` | `false` | The rendered `checked` state, and the single source of truth for it - a `model()` rather than an `input()`. A click writes straight into this signal (`this.checked.set(next)`), the same signal a `[checked]`/`[(checked)]`-bound parent reads and writes, via the `checkedChange` output `model()` generates for it. There is no separate internal signal that mirrors or derives from `checked` (previously a `linkedSignal`), so there is nothing left for it to silently diverge from. `model()` does not support the `transform` option that `input()` does, so a bare boolean attribute (`<andes-switch checked>`, no brackets) is written into the model as the literal empty string, not `true` - the same gap `AndesCheckbox` hit on its own `model()` fields. `isChecked` below coerces that back through `booleanAttribute` for template consumption; callers still writing new templates should prefer a property binding (`[checked]="true"`). A one-way `[checked]="expr"` works as an initial value, but once the user toggles, re-evaluating an unchanged `expr` can't push it back: Angular only re-writes an input when the bound value itself changes. A parent that needs to own the state (e.g. to roll back a rejected toggle) binds `[(checked)]` so its own signal moves in lockstep. |
| `disabled` | input | `boolean` | `false` | — |
| `required` | input | `boolean` | `false` | — |
| `readonly` | input | `boolean` | `false` | — |
| `loading` | input | `boolean` | `false` | Shows a busy state. This does NOT natively disable the button: a switch that goes busy right after the user toggles it (the usual async-save pattern) would otherwise drop keyboard focus to `<body>` mid-interaction. It stays focusable, announces `aria-busy`, and `onClick` ignores activation until it clears. |
| `autoFocus` | input | `boolean` | `false` | Focuses the button once, right after the first render. Read once on purpose (like the HTML `autofocus` attribute): toggling it later never steals focus. |
| `size` | input | `AndesSwitchSize \| undefined` | `undefined` | `md` unless set, or the enclosing `andesForm`'s `size`. |
| `status` | input | `AndesSwitchStatus \| undefined` | `undefined` | Validation tier, like AndesInput's: `error` paints the track (or card) in the danger color and sets `aria-invalid` - the same result as `aria-invalid="true"` - while `warning` only paints the warning color, since a warning is not a failure. |
| `variant` | input | `AndesSwitchVariant` | `'default'` | `default` (the track beside its label) or `card` (a bordered settings row that is clickable as a whole and lights up when on). In a card the text takes the row and the track sits on the opposite side; `labelPosition` flips them. |
| `labelPosition` | input | `AndesSwitchLabelPosition` | `'end'` | Puts the label before (`start`) or after (`end`, the default) the track. |
| `name` | input | `string \| undefined` | `undefined` | Native form field name. With a `name`, a switch that is on submits `name=value` through a hidden input, like a checked native checkbox; one that is off submits nothing. The field is disabled with the switch. |
| `value` | input | `string` | `'on'` | What an on switch with a `name` submits. Defaults to `on`, like a native checkbox. |
| `checkedChildren` | input | `string \| TemplateRef<unknown>` | `''` | Track content for the `[slot=checked]` / `[slot=unchecked]` positions: a string, or a `TemplateRef` (an icon or markup, context-free). Rendered as `<ng-content>` fallback, so a projected slot element wins over the input when both are given. |
| `unCheckedChildren` | input | `string \| TemplateRef<unknown>` | `''` | — |
| `checkedIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Icons drawn INSIDE the thumb while the switch is on / off: context-free templates whose icon (an `ng-icon`, or text) is sized from the thumb, centered and tinted like the spinner. Hidden while the switch is `loading` (or waiting on `beforeChange`), when the spinner takes the thumb. |
| `uncheckedIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | — |
| `beforeChange` | input | `AndesSwitchBeforeChange \| undefined` | `undefined` | Guard for USER toggles (click, Space, Enter, or a click on the label). Called with the state the switch is about to take; the change only happens when it answers `true`. Otherwise the switch stays put and `changeBlocked` fires. While a `Promise` / `Observable` is pending the switch shows its `loading` state, ignores further clicks and sets `aria-busy`; a throw, rejection or error counts as blocked. Writes that do not come from the user (`writeValue`, a `[checked]` binding) bypass it, so a form can still set the value without asking. |
| `id` | input | `string \| undefined` | `undefined` | `id` of the rendered button, so a `<label for>` (or a form field) can target it. |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | — |
| `aria-invalid` | input | `boolean` | `false` | — |
| `changed` | output | `AndesSwitchChangeEvent` | — | Fires only on a user-initiated toggle - never for `writeValue` or a parent-driven `[checked]` change, which `checkedChange` (from the `model()`) also reports. Named `changed`, not `change`, because `@angular-eslint/no-output-native` forbids shadowing DOM event names. |
| `clicked` | output | `AndesSwitchChangeEvent` | — | Fires for every activation that reaches the control, carrying the state after it (unchanged when `readonly`). Not emitted while `disabled` or `loading`, since neither state accepts activation. |
| `changeBlocked` | output | `AndesSwitchBlockedEvent` | — | A user toggle that `beforeChange` stopped (it answered anything but `true`, or failed). `clicked` also fires, carrying the unchanged state. |
| `focused` | output | `FocusEvent` | — | The button gained focus. Needed as an output because `focus` does not bubble, so a `(focus)` listener on `<andes-switch>` itself would never fire. |
| `blurred` | output | `FocusEvent` | — | The button lost focus - the counterpart of `focused`. |

Content slots: `[slot=checked]`, `[slot=unchecked]`, `[slot=label]`, `default`, `[slot=description]`

## Types

```ts
type AndesSwitchBeforeChange = (
  next: boolean,
) => boolean | Promise<boolean> | Observable<boolean>;

interface AndesSwitchBlockedEvent {
  /** The state the user asked for and did not get (the opposite of the unchanged state). */
  readonly attempted: boolean;
  /** `refused`: the guard answered anything but `true`; `error`: it threw, rejected or errored. */
  readonly reason: 'refused' | 'error';
  readonly event: MouseEvent;
}

interface AndesSwitchChangeEvent {
  readonly checked: boolean;
  readonly event: MouseEvent;
}

type AndesSwitchLabelPosition = 'start' | 'end';

type AndesSwitchSize = 'sm' | 'md' | 'lg';

type AndesSwitchStatus = 'error' | 'warning';

type AndesSwitchVariant = 'default' | 'card';
```

## Tokens it reads

`--andes-color-background`, `--andes-color-border`, `--andes-color-card`, `--andes-color-card-foreground`, `--andes-color-danger`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-input`, `--andes-color-muted-foreground`, `--andes-color-primary`, `--andes-color-primary-active`, `--andes-color-primary-foreground`, `--andes-color-primary-subtle`, `--andes-color-warning-hover`, `--andes-control-font-size-lg`, `--andes-control-font-size-sm`, `--andes-control-line-height`, `--andes-em-0-75`, `--andes-em-1`, `--andes-font-family`, `--andes-font-size-sm`, `--andes-font-size-xs`, `--andes-font-weight-medium`, `--andes-line-height-md`, `--andes-line-height-sm`, `--andes-motion-duration-cycle`, `--andes-motion-duration-cycle-reduced`, `--andes-motion-duration-fast`, `--andes-motion-duration-slow`, `--andes-motion-ease-in-out`, `--andes-px-1`, `--andes-px-1-5`, `--andes-px-2`, `--andes-px-4`, `--andes-px-6`, `--andes-px-8`, `--andes-radius-full`, `--andes-radius-lg`, `--andes-radius-md`, `--andes-radius-sm`, `--andes-size-0-5`, `--andes-size-1-5`, `--andes-size-11`, `--andes-size-14`, `--andes-size-2-25`, `--andes-size-2-75`, `--andes-size-3`, `--andes-size-4`, `--andes-size-4-5`, `--andes-size-5-5`, `--andes-size-6`, `--andes-size-7`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-space-5`, `--andes-switch-default-inner-margin`, `--andes-switch-default-thumb-size`, `--andes-switch-default-track-height`, `--andes-switch-default-track-padding`, `--andes-switch-default-track-width`, `--andes-switch-inner-margin`, `--andes-switch-resolved-inner-margin`, `--andes-switch-resolved-thumb-size`, `--andes-switch-resolved-track-height`, `--andes-switch-resolved-track-padding`, `--andes-switch-resolved-track-width`, `--andes-switch-thumb-color`, `--andes-switch-thumb-shadow`, `--andes-switch-thumb-shadow-fallback`, `--andes-switch-thumb-size`, `--andes-switch-track-checked-color`, `--andes-switch-track-checked-hover-color`, `--andes-switch-track-color`, `--andes-switch-track-height`, `--andes-switch-track-hover-color`, `--andes-switch-track-padding`, `--andes-switch-track-width`, `--andes-text-font-size`, `--andes-text-line-height`, `--andes-z-index-lifted`
