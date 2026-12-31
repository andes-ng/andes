# checkbox

## Use it for

Ticking or unticking an independent option, or choosing any number of options from a short visible list with `andes-checkbox-group`.

## Not for

- A setting that takes effect at once: `andes-switch`.
- Exactly one option among several: `andes-radio-group`.
- Many options that should not all take up space: `andes-select`.

## Import

```ts
import { AndesCheckbox, AndesCheckboxGroup, AndesCheckboxOptionLabel, AndesCheckboxSelectAll } from '@andes-ng/ui';
```

## Example

```html
<andes-checkbox [(checked)]="accepted">I accept the terms</andes-checkbox>

<andes-checkbox-group aria-label="Channels" [(value)]="channels">
  <andes-checkbox value="email">Email</andes-checkbox>
  <andes-checkbox value="sms">SMS</andes-checkbox>
</andes-checkbox-group>
```

## API

### `AndesCheckbox`

Selector: `andes-checkbox`

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `checked` | two-way | `boolean` | `false` | Single source of truth for the rendered `checked` state - AND the two-way binding surface for it (`model()` auto-generates the `checkedChange` output, enabling `[(checked)]`). A user click writes straight into this signal (see `onNativeChange`) and `writeValue` does the same for Reactive/Template-driven forms - there is no longer a separate "internal" signal that mirrors it, the way the previous `checked` `input()` + `checkedState` `linkedSignal` pair did. That split was the actual bug, not just the `signal()` + `effect()` mirror it replaced: a parent re-asserting a value the reactive graph doesn't perceive as "changed" from what it last wrote is unobservable by ANY Angular signal primitive - traced against Angular's own reactive-graph source, this isn't specific to `linkedSignal`. With two distinct signals, a click could leave the parent's own `checked` sitting on a value it never itself transitioned away from, so a later "reassertion" of that same value was a no-op write from the framework's point of view and the checkbox stayed stuck on the click-diverged state. Folding both into one `model()` signal removes the second signal entirely - a click and a bound parent's own state are the exact same value at every instant (when the parent wires `[(checked)]`/`(checkedChange)`), so there is nothing left to diverge and nothing to "reassert" against. |
| `disabled` | input | `boolean` | `false` | — |
| `indeterminate` | two-way | `boolean` | `false` | Two-way model for the native `indeterminate` DOM PROPERTY (not an HTML attribute - `[attr.indeterminate]` is a no-op on a native checkbox, see checkbox.html). Same rationale as `checked` above: a user click writes straight into this signal (see `onNativeChange`) - a native checkbox's `indeterminate` property is automatically reset to `false` by the browser the moment the user interacts with it, and mirroring that directly into the single shared model (rather than a separate internal copy of it) is what lets a bound parent's own `indeterminate` state stay perfectly in sync, with nothing left to fall out of sync the way the previous `indeterminateState` `linkedSignal` could. |
| `required` | input | `boolean` | `false` | — |
| `readOnly` | input | `boolean` | `false` | Prevents toggling without visually disabling the control - distinct from `disabled`: a read-only checkbox stays focusable and keeps its normal (non-dimmed) appearance, it just can't be changed. Native `<input type="checkbox">` ignores the HTML `readonly` attribute entirely (the platform only honors it on text-like inputs), so this is enforced by preventing the `click` that would otherwise toggle it - the same technique `AndesButtonPrimitive` uses to block navigation on a disabled anchor. |
| `value` | input | `AndesCheckboxValue \| undefined` | `undefined` | What this checkbox contributes to an enclosing group's selection (and the native input's submitted `value`). A number stays a number in the group's value array. |
| `id` | input | `string \| undefined` | `undefined` | `id` of the native input, for an external `<label for>`. Never left on the host. |
| `name` | input | `string \| undefined` | `undefined` | — |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | — |
| `aria-invalid` | input | `boolean` | `false` | — |
| `labelPosition` | input | `AndesCheckboxLabelPosition` | `'end'` | Puts the label before (`start`) or after (`end`, the default) the box. |
| `size` | input | `AndesCheckboxSize \| undefined` | `undefined` | Box and label scale, the same sm / md / lg steps as AndesInput so a checkbox sits level with the fields around it. Unset, it takes the enclosing group's `size` (an explicit size on the checkbox wins), then `md`. |
| `status` | input | `AndesCheckboxStatus \| undefined` | `undefined` | Validation tier, like AndesInput's: `error` paints the box (or card / button border) in the danger color and sets `aria-invalid` - the same result as `aria-invalid="true"` - while `warning` only paints the warning color, since a warning is not a failure. Unset, it takes the enclosing group's `status`. |
| `variant` | input | `AndesCheckboxVariant \| undefined` | `undefined` | `default` (the plain box), `card` (a bordered card that is clickable as a whole and lights up when checked) or `button` (a toggle button; inside a group the buttons join into one segmented control). Unset, it takes the enclosing group's `variant`. |
| `indicator` | input | `boolean \| undefined` | `undefined` | Whether the box is drawn. Defaults to shown, except for `variant="button"`, whose checked state is carried by the button itself (pass `indicator` to add the box back). Hiding it never removes the native input, so the control keeps its keyboard stop and semantics. |
| `checkedIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Replaces the default tick. A context-free template whose icon (an `ng-icon`) is sized to the box's glyph area and drawn in `currentColor` (the primary foreground), like AndesInput's `clearIcon`. Unset, it takes the enclosing group's `checkedIcon`. |
| `indeterminateIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Replaces the default indeterminate dash; same contract as `checkedIcon`. |
| `autoFocus` | input | `boolean` | `false` | Focuses the native input once, right after the first render. Read once on purpose (like the HTML `autofocus` attribute): toggling it later never steals focus. |
| `skipGroup` | input | `boolean` | `false` | Opts a checkbox placed inside an `AndesCheckboxGroup` out of the group: it keeps its own `checked` model, is not part of the group's `value` array or select-all aggregate, and does not inherit the group's `name`. Like a disabled `<fieldset>`, a disabled group still disables it: opting out only skips the value wiring, not the group's disabled state. |
| `changed` | output | `AndesCheckboxChange` | — | Fires on every USER toggle (never for programmatic `checked`/form writes), carrying the new state and the native event. Deliberately not named `change`: the inner input's native `change` event already bubbles to `<andes-checkbox>` (and `AndesCheckboxSelectAll` listens for it), so an output of that name would make `(change)` fire twice with two different payloads - which is also what `no-output-native` forbids. |
| `focused` | output | `FocusEvent` | — | The native input gained focus. Needed as an output because `focus` does not bubble, so a `(focus)` listener on `<andes-checkbox>` itself would never fire. Not named `focus`: that is the imperative method below (and a native event name `no-output-native` forbids). |
| `blurred` | output | `FocusEvent` | — | The native input lost focus - the counterpart of `focused`. |

Content slots: `default`, `[slot=description]`

### `AndesCheckboxGroup`

Selector: `andes-checkbox-group`

Coordinates the checked state of the `AndesCheckbox` items projected into it, exposing the
selection as one array of item values.

```html
<andes-checkbox-group [(value)]="fruits" aria-label="Fruits">
  <andes-checkbox andesSelectAll>Select all</andes-checkbox>
  <andes-checkbox value="apple">Apple</andes-checkbox>
  <andes-checkbox value="banana">Banana</andes-checkbox>
</andes-checkbox-group>
```

Items are discovered through DI (see `AndesCheckboxGroupState`), not a `contentChildren()`
query, so they can sit at any depth inside the group - wrapped in `@for`, a `<fieldset>`, or
any other component - and still participate.

Alternatively (or additionally), pass `options` and the group renders one checkbox per
option itself:

```html
<andes-checkbox-group [options]="['Apple', 'Banana']" [(value)]="fruits" />
```

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | two-way | `readonly T[]` | `[]` | Two-way selection surface (`model()` auto-generates `valueChange`, enabling `[(value)]`), and simultaneously the value this control reports to Angular forms. It is deliberately the SAME signal for both: `AndesCheckbox` learned the hard way (see the long note on its own `checked` model) that a separate "internal" copy of a controlled value can diverge from the parent's after a click and then never recover, because a parent re-asserting a value the reactive graph never saw change is an unobservable no-op write. |
| `disabled` | input | `boolean` | `false` | — |
| `orientation` | input | `AndesCheckboxGroupOrientation \| undefined` | `undefined` | Stacks the items (`vertical`) or lines them up and wraps them (`horizontal`). Unset, a `variant="button"` group is horizontal (one segmented row) and every other group is vertical. `columns` replaces either with a grid. |
| `columns` | input | `number \| undefined` | `undefined` | Lays the items out in a grid of this many equal columns (a whole number of at least 1), for long lists and card pickers; `orientation` stays the simpler choice for a single row or column. A button group in columns is drawn as separate buttons, not one segmented bar. |
| `readOnly` | input | `boolean` | `false` | Like a checkbox's `readOnly`, for every item: nothing can be changed, but the items stay focusable, keep their normal look and are announced as read-only (`aria-readonly`). |
| `required` | input | `boolean` | `false` | At least one item must be checked: sets `data-required` on the group (`aria-required` is not allowed on a `group` role) and, under Angular forms, makes the control invalid (`{ required: true }`) while the selection is empty. Deliberately NOT forwarded to the items' native `required`, which would demand that every single box be checked. |
| `minCount` | input | `number \| undefined` | `undefined` | The fewest items that may stay checked. Once the selection is at this count the checked items refuse to be unchecked (the click is blocked, and `limitReached` fires with `limit: 'min'`); clearing through select-all keeps the first `minCount` selections. A form control below it (a written value, say) is invalid with `{ minCount }`. |
| `maxCount` | input | `number \| undefined` | `undefined` | The most items that may be checked. Once reached, the unchecked items are disabled (and look it) until one is unchecked, `limitReached` fires with `limit: 'max'`, and select-all only ever fills up to the limit. A form control over it is invalid with `{ maxCount }`. |
| `compareWith` | input | `AndesCheckboxCompareWith<T> \| undefined` | `undefined` | Equality for matching `value` entries against the items' values - needed for object values, where the selected objects are rarely the same references as the options (a value loaded from the server, say). Defaults to `===`. The value the group emits keeps the entries the parent wrote in, so a match hands back the parent's own objects. |
| `size` | input | `AndesCheckboxSize \| undefined` | `undefined` | Size for every item (an item's own `size` wins). See `AndesCheckbox.size`. |
| `status` | input | `AndesCheckboxStatus \| undefined` | `undefined` | Status for every item (an item's own `status` wins): `error` paints and announces each item as invalid, `warning` only paints it. See `AndesCheckbox.status`. |
| `variant` | input | `AndesCheckboxVariant \| undefined` | `undefined` | Variant for every item (an item's or option's own `variant` wins). `button` joins the items into one segmented control; `card` spaces the cards apart. |
| `indicator` | input | `boolean \| undefined` | `undefined` | Shows or hides every item's box; see `AndesCheckbox.indicator`. |
| `checkedIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Tick template for every item (an item's own wins); see `AndesCheckbox.checkedIcon`. |
| `indeterminateIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Dash template for every item (an item's own wins). |
| `name` | input | `string \| undefined` | `undefined` | `name` for every item's native input (an item's own `name` still wins), so a plain HTML form submission posts the selection as repeated `name=value` pairs. |
| `options` | input | `readonly AndesCheckboxOptionInput<T>[]` | `[]` | Checkboxes to render from data rather than projecting them. Rendered AFTER any projected content, so a projected `<andes-checkbox andesSelectAll>` naturally sits above them. Entries are strings, numbers or option objects; a number value stays a number in `value`. |
| `changed` | output | `readonly T[]` | — | Fires with the new selection on every USER change (an item or select-all click). Unlike `valueChange`, never for a programmatic `[(value)]` or form write. Named `changed` rather than `change` because items' native `change` events bubble up to this host (see `AndesCheckbox.changed`). |
| `limitReached` | output | `AndesCheckboxGroupLimit<T>` | — | A user change just brought the selection up to `maxCount`, or a user tried to uncheck below `minCount` and was stopped - the moment to explain the limit (a hint, a toast). Never fires for programmatic writes. |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | Ids describing the whole group; merged with the enclosing field's hint and messages. |
| `id` | input | `string \| undefined` | `undefined` | Id of the group element. Defaults to the enclosing field's control id. |

Content slots: `default`

### `AndesCheckboxOptionLabel`

Selector: `ng-template[andesCheckboxOptionLabel]`

Custom label for every checkbox an `AndesCheckboxGroup` renders from its `options` input.

```html
<andes-checkbox-group [options]="plans">
  <ng-template andesCheckboxOptionLabel let-option>
    <strong>{{ option.label }}</strong>
  </ng-template>
</andes-checkbox-group>
```

A structural `<ng-template>` rather than a render-function input: it is Angular's idiomatic
slot for per-item markup, and the static context guard below types `let-option`.

### `AndesCheckboxSelectAll`

Selector: `andes-checkbox[andesSelectAll]`

Turns the `AndesCheckbox` it sits on into the enclosing group's "select all" toggle.

```html
<andes-checkbox-group [(value)]="fruits">
  <andes-checkbox andesSelectAll>Select all</andes-checkbox>
  <andes-checkbox value="apple">Apple</andes-checkbox>
</andes-checkbox-group>
```

A directive rather than a second component on purpose: select-all IS an ordinary checkbox in
every visual and accessibility respect, so wrapping `AndesCheckbox` in a near-identical
component would duplicate its template, its CSS and its ARIA forwarding just to re-derive
two booleans. Everything it renders - including the indeterminate dash - is the checkbox's
own, already-tested behavior.

The checkbox it decorates takes no `value` and never joins the group's item list (see
`ANDES_CHECKBOX_SELECT_ALL`), so it summarizes the items without counting itself.

## Types

```ts
interface AndesCheckboxChange {
  /** The new checked state. */
  readonly checked: boolean;
  /** The checkbox's `value`, if it has one. */
  readonly value: AndesCheckboxValue | undefined;
  /** The checkbox that changed. */
  readonly source: AndesCheckbox;
  /** The native `change` event from the underlying `<input type="checkbox">`. */
  readonly event: Event;
}

type AndesCheckboxCompareWith<T = unknown> = (a: T, b: T) => boolean;

interface AndesCheckboxGroupLimit<T = unknown> {
  /**
   * `max`: a user change just brought the selection up to `maxCount` (the unchecked items
   * are now disabled). `min`: the user tried to uncheck below `minCount` and was stopped.
   */
  readonly limit: 'min' | 'max';
  /** The configured bound that was hit. */
  readonly count: number;
  /** The selection at that moment. */
  readonly value: readonly T[];
}

type AndesCheckboxGroupOrientation = 'vertical' | 'horizontal';

type AndesCheckboxLabelPosition = 'start' | 'end';

interface AndesCheckboxOption<T extends AndesCheckboxValue = string> {
  readonly label: string;
  readonly value: T;
  /**
   * Secondary text under the label (muted, and linked to the input with `aria-describedby`),
   * e.g. what a plan includes on a card.
   */
  readonly description?: string;
  readonly disabled?: boolean;
  /** This option's own variant, over the group's (one highlighted card in a plain list). */
  readonly variant?: AndesCheckboxVariant;
  /** Native tooltip for the option (the rendered checkbox's `title` attribute). */
  readonly title?: string;
  /** Extra class(es) on the rendered `<andes-checkbox>`, e.g. to style or size one option. */
  readonly className?: string;
  /** Inline styles on the rendered `<andes-checkbox>`, in any form `[style]` accepts. */
  readonly style?: string | Readonly<Record<string, string | number>>;
}

type AndesCheckboxOptionInput<T extends AndesCheckboxValue = string> =
  (T extends object ? never : T) | AndesCheckboxOption<T>;

type AndesCheckboxSize = 'sm' | 'md' | 'lg';

type AndesCheckboxStatus = 'error' | 'warning';

type AndesCheckboxValue = string | number | object;

type AndesCheckboxVariant = 'default' | 'card' | 'button';
```

## Tokens it reads

`--andes-checkbox-border-width`, `--andes-checkbox-group-columns`, `--andes-color-background`, `--andes-color-border`, `--andes-color-card`, `--andes-color-card-foreground`, `--andes-color-danger`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-input`, `--andes-color-muted-foreground`, `--andes-color-primary`, `--andes-color-primary-foreground`, `--andes-color-primary-subtle`, `--andes-color-primary-text`, `--andes-color-warning-hover`, `--andes-control-font-size-lg`, `--andes-control-font-size-md`, `--andes-control-font-size-sm`, `--andes-control-height-lg`, `--andes-control-height-md`, `--andes-control-height-sm`, `--andes-control-line-height`, `--andes-control-radius-lg`, `--andes-control-radius-md`, `--andes-control-radius-sm`, `--andes-font-family`, `--andes-font-size-sm`, `--andes-font-weight-medium`, `--andes-line-height-md`, `--andes-line-height-sm`, `--andes-motion-duration-cycle`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-motion-ease-in`, `--andes-motion-ease-in-out`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-lg`, `--andes-radius-md`, `--andes-radius-sm`, `--andes-size-1`, `--andes-size-1-5`, `--andes-size-1-75`, `--andes-size-11`, `--andes-size-2`, `--andes-size-2-5`, `--andes-size-3`, `--andes-size-3-5`, `--andes-size-3-75`, `--andes-size-4`, `--andes-size-5`, `--andes-size-5-5`, `--andes-size-6`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-space-5`, `--andes-text-font-size`, `--andes-text-line-height`, `--andes-z-index-lifted`, `--andes-z-index-raised`
