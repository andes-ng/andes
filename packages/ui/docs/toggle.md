# toggle

## Use it for

A button that stays pressed, alone (bold, pin) or grouped in `andes-toggle-group` for one or several choices in a toolbar.

## Not for

- A setting that is on or off: `andes-switch`.
- An action with no pressed state: `andes-button`.
- A form choice that is checked: `andes-checkbox`.

## Import

```ts
import { AndesToggle, AndesToggleGroup } from '@andes-ng/ui';
```

## Example

```html
<andes-toggle-group
  type="multiple"
  aria-label="Text format"
  [(value)]="formats"
>
  <andes-toggle value="bold">Bold</andes-toggle>
  <andes-toggle value="italic">Italic</andes-toggle>
</andes-toggle-group>
```

## API

### `AndesToggle`

Selector: `andes-toggle`

A button that stays pressed: renders `<button aria-pressed>` and flips `pressed` on click.

Standalone it is a boolean control (`[(pressed)]`, `[formControl]`, `[(ngModel)]`). Inside an
`<andes-toggle-group>` its state comes from the group's `value` instead, matched by this
toggle's `value`, and the group supplies `variant`, `size` and `disabled` unless set here.

Icons: `iconStart` / `iconEnd` (templates) or projected `[slot=icon-start]` /
`[slot=icon-end]` elements sit beside the label and are decorative. A toggle with no text
(an icon-only toggle, including a bare projected `ng-icon`) must be named through `aria-label`,
`aria-labelledby` or `tooltip`; in development a console warning says so, once per toggle.

`status` paints the border and the focus ring (`error` danger, `warning` amber) and
`readOnly` keeps the toggle focusable and looking normal but stops it from changing. Neither
uses an ARIA attribute, because `aria-invalid` and `aria-readonly` are not allowed on the
`button` role: they set `data-status` and `data-readonly`, and an error message should be
linked through `aria-describedby`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `pressed` | two-way | `boolean` | `false` | Pressed state when used on its own. Ignored inside a group (the group's value rules). |
| `value` | input | `T \| undefined` | `undefined` | Identifies this toggle inside a group's `value`. |
| `variant` | input | `AndesToggleVariant \| undefined` | `undefined` | — |
| `size` | input | `AndesToggleSize \| undefined` | `undefined` | — |
| `status` | input | `AndesToggleStatus \| undefined` | `undefined` | Validation tier; inside a group, the group's `status` unless set here. |
| `readOnly` | input | `boolean` | `false` | Nothing can be changed, but the toggle stays focusable and keeps its normal look (no hover feedback). Inside a group, the group's `readOnly` also applies. |
| `iconStart` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Rendered before the label (an alternative to a projected `[slot=icon-start]`). |
| `iconEnd` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Rendered after the label (an alternative to a projected `[slot=icon-end]`). |
| `disabled` | input | `boolean` | `false` | — |
| `tooltip` | input | `string \| undefined` | `undefined` | Native tooltip (`title`). |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | — |
| `id` | input | `string \| undefined` | `undefined` | Id of the toggle button. Defaults to the enclosing field's control id (on its own, not inside a group). |
| `required` | input | `boolean` | `false` | Marks the toggle as required, as `data-required` on the button (a button has no `aria-required`). Also set by a required field. |

Content slots: `[slot=icon-start]`, `default`, `[slot=icon-end]`

### `AndesToggleGroup`

Selector: `andes-toggle-group`

A row (or column) of `<andes-toggle>`s sharing one value.

- `type="single"`: at most one toggle is pressed; `value` is that toggle's value (or `null`).
  `allowEmpty="false"` (or `required`) stops pressing the active toggle from clearing it.
- `type="multiple"`: any number can be pressed; `value` is an array, optionally bounded by
  `minCount` / `maxCount`.

The group is one tab stop (roving tabindex): Tab lands on the first pressed toggle, the
arrow keys along `orientation` (mirrored in right-to-left layouts) move focus and wrap
around unless `loop` is off, Home/End jump to the ends, and Space or Enter presses. Toggles
are joined into one bar by default; a `spacing` above 0 separates them by that many pixels
instead.

The group's `role="group"` allows neither `aria-required`, `aria-readonly` nor
`aria-invalid`, so `required`, `readOnly` and `status` surface as `data-required`,
`data-readonly` and `data-status` instead; give the group an `aria-label` and link any error
message through the toggles' `aria-describedby`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | input | `AndesToggleGroupType` | `'single'` | `single` (default) or `multiple`. |
| `value` | two-way | `T \| readonly T[] \| null` | `null` | Pressed value(s): a single value or `null` for `type="single"`, an array for `multiple`. Two-way bindable and driven by Angular forms. Its `valueChange` carries the plain value (also for programmatic writes); `selectionChange` carries what a user change did. |
| `variant` | input | `AndesToggleVariant` | `'default'` | — |
| `size` | input | `AndesToggleSize \| undefined` | `undefined` | `md` unless set, or the enclosing `andesForm`'s `size`. |
| `status` | input | `AndesToggleStatus \| undefined` | `undefined` | Validation tier for every toggle (a toggle's own `status` wins): `error` paints the border and focus ring in the danger color, `warning` in the amber one. |
| `readOnly` | input | `boolean` | `false` | Nothing can be changed, but the toggles stay focusable, keep their normal look (no hover feedback) and the arrow keys still move focus. Unlike `disabled`, nothing is dimmed. |
| `orientation` | input | `AndesToggleGroupOrientation` | `'horizontal'` | — |
| `spacing` | input | `number` | `0` | Pixels between toggles. `0` (default) joins them into a single bar. |
| `disabled` | input | `boolean` | `false` | — |
| `allowEmpty` | input | `boolean` | `true` | For `type="single"`: whether pressing the pressed toggle clears the value. |
| `required` | input | `boolean` | `false` | The value cannot be empty. For `type="single"` it has the same effect as `allowEmpty="false"` (the pressed toggle refuses to be released). It also sets `data-required` and, under Angular forms, makes the control invalid (`{ required: true }`) while nothing is pressed - the group cannot enforce a value it was never given. |
| `loop` | input | `boolean` | `true` | Whether the arrow keys wrap around: the next key on the last toggle moves to the first and the previous key on the first to the last. Set `false` to stop at the ends; Home and End always jump to the first and last enabled toggle. |
| `name` | input | `string \| undefined` | `undefined` | Submitted with a native form: one hidden input of this name per pressed value. |
| `minCount` | input | `number \| undefined` | `undefined` | For `type="multiple"`: the fewest toggles that may stay pressed. At this count the pressed toggles refuse to be released (and `limitReached` fires with `limit: 'min'`). A form control below it is invalid with `{ minCount }`. |
| `maxCount` | input | `number \| undefined` | `undefined` | For `type="multiple"`: the most toggles that may be pressed. Once reached, the unpressed toggles are disabled (and look it) until one is released, and `limitReached` fires with `limit: 'max'`. A form control over it is invalid with `{ maxCount }`. |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | Ids describing the whole group; merged with the enclosing field's hint and messages. |
| `id` | input | `string \| undefined` | `undefined` | Id of the group element. Defaults to the enclosing field's control id. |
| `selectionChange` | output | `AndesToggleGroupChange<T>` | — | Fires on every USER change (a click or Space/Enter), never for programmatic writes, with the new `value` and what this change pressed (`added`) and released (`removed`). It is a separate output because `valueChange` already belongs to the `value` model and keeps emitting the plain value for `[(value)]`. |
| `limitReached` | output | `AndesToggleGroupLimit<T>` | — | A user change just brought the pressed count up to `maxCount`, or a user tried to release below `minCount` and was stopped. Never fires for programmatic writes. |
| `focused` | output | `FocusEvent` | — | Focus entered the group from outside (it does not fire when moving between toggles). |
| `blurred` | output | `FocusEvent` | — | Focus left the group as a whole (not when moving between its toggles). |

Content slots: `default`

## Types

```ts
interface AndesToggleGroupChange<T = unknown> {
  /** The new value: the pressed value or `null` for `single`, the array for `multiple`. */
  readonly value: T | readonly T[] | null;
  /** The value this change pressed, if any. */
  readonly added?: T;
  /** The value this change released, if any (a `single` change can release one and press
   *  another). */
  readonly removed?: T;
}

interface AndesToggleGroupLimit<T = unknown> {
  /**
   * `max`: a user change just brought the pressed count up to `maxCount` (the unpressed toggles
   * are now disabled). `min`: the user tried to release a toggle below `minCount` and was
   * stopped.
   */
  readonly limit: 'min' | 'max';
  /** The configured bound that was hit. */
  readonly count: number;
  /** The pressed values at that moment. */
  readonly value: readonly T[];
}

type AndesToggleGroupOrientation = 'horizontal' | 'vertical';

type AndesToggleGroupType = 'single' | 'multiple';

type AndesToggleSize = 'sm' | 'md' | 'lg';

type AndesToggleStatus = 'error' | 'warning';

type AndesToggleVariant = 'default' | 'outline';
```

## Also exported

- `ANDES_TOGGLE_GROUP`

## Tokens it reads

`--andes-color-accent`, `--andes-color-accent-foreground`, `--andes-color-accent-hover`, `--andes-color-danger`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-input`, `--andes-color-primary`, `--andes-color-warning-hover`, `--andes-em-1`, `--andes-font-family`, `--andes-motion-duration-cycle`, `--andes-motion-duration-fast`, `--andes-motion-duration-slow`, `--andes-motion-ease-in-out-circ`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-md`, `--andes-size-1`, `--andes-size-1-5`, `--andes-size-1-75`, `--andes-size-10`, `--andes-size-2`, `--andes-size-2-75`, `--andes-size-3-5`, `--andes-size-3-75`, `--andes-size-4`, `--andes-size-5`, `--andes-size-5-5`, `--andes-size-6`, `--andes-size-8`, `--andes-space-2`, `--andes-swatch-0f172a`, `--andes-swatch-2563eb`, `--andes-swatch-d1d5db`, `--andes-swatch-d97706`, `--andes-swatch-dc2626`, `--andes-swatch-e5e7eb`, `--andes-swatch-f3f4f6`, `--andes-toggle-accent-fallback`, `--andes-toggle-accent-foreground-fallback`, `--andes-toggle-accent-hover-fallback`, `--andes-toggle-danger-fallback`, `--andes-toggle-focus-ring-fallback`, `--andes-toggle-foreground-fallback`, `--andes-toggle-input-fallback`, `--andes-toggle-radius`, `--andes-toggle-warning-hover-fallback`, `--andes-z-index-lifted`, `--andes-z-index-raised`
