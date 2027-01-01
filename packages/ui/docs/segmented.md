# segmented

## Use it for

Picking one of a few short options shown side by side, typically to change a view, mode or range.

## Not for

- Sections with their own content panels: `andes-tabs`.
- Options that need long labels or cards: `andes-radio-group`.
- Many options: `andes-select`.
- Several options pressed at once: `andes-toggle-group`.

## Import

```ts
import { AndesSegmented, AndesSegmentedOption } from '@andes-ng/ui';
```

## Example

```html
<andes-segmented aria-label="Range" [options]="ranges" [(value)]="range" />
```

## API

### `AndesSegmented`

Selector: `andes-segmented`

A single-choice control drawn as one pill of adjacent segments, with a thumb that slides to
the selected one. Semantically it is a radio group: `role="radiogroup"` containing
`role="radio"` buttons with a roving tab stop, so Tab reaches the selected segment and the
arrow keys (mirrored in right-to-left layouts) move and select, Home/End jump to the ends,
and disabled segments are skipped.

Options come from the `options` input, from projected `<andes-segmented-option>` elements, or
both (generated ones first). The thumb is placed by measuring the selected segment, so it
follows any label width, font or `block`/`vertical` layout; it slides over 300ms and snaps
instantly under `prefers-reduced-motion`.

Integrates with Angular forms (`[(ngModel)]`, `formControl`) and with `[(value)]`.

Mirrors the other choice controls: `status` (`error` also sets `aria-invalid`), `readOnly`
(focusable and announced through `aria-readonly`, but changes nothing), `loop`, `columns`,
and the `focused` / `blurred` outputs with `focus()` / `blur()` for the group as a whole.
`variant`, `motion`, `scrollable` and option `description` adapt it to the layout at hand.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | two-way | `T \| null` | `null` | Selected value. Two-way bindable (`[(value)]`) and driven by Angular forms. |
| `options` | input | `readonly AndesSegmentedOptionInput<T>[]` | `[]` | Generated options; strings and numbers are shorthand for `{ label, value }`. |
| `optionLabel` | input | `TemplateRef<AndesSegmentedOptionContext<T>> \| undefined` | `undefined` | Custom content for generated options; receives the option as `let-option`. |
| `size` | input | `AndesSegmentedSize \| undefined` | `undefined` | `md` unless set, or the enclosing `andesForm`'s `size`. |
| `shape` | input | `AndesSegmentedShape` | `'default'` | — |
| `variant` | input | `AndesSegmentedVariant \| undefined` | `undefined` | Look of the control: `default` (muted track, raised thumb), `outlined` (bordered track), `filled` (selected segment in the primary color) or `borderless` (no track). The `--andes-segmented-bg` and `--andes-segmented-thumb-bg` properties still restyle the colors of `default`. |
| `id` | input | `string \| undefined` | `undefined` | Id of the radiogroup element. Defaults to the enclosing field's control id. |
| `status` | input | `AndesSegmentedStatus \| undefined` | `undefined` | Validation tier, like AndesInput's `status`: `error` draws the track and the focus ring in the danger color and sets `aria-invalid` (the existing `aria-invalid` input keeps working and means the same as `error`); `warning` only paints them in the warning color. |
| `readOnly` | input | `boolean` | `false` | Nothing can be changed, but the options stay focusable and keep their normal look (no hover feedback), and the group is announced as read-only (`aria-readonly`). Arrow keys still move focus; they just no longer select. Unlike `disabled`, nothing is dimmed and the group stays in the tab order. |
| `motion` | input | `AndesSegmentedMotion \| undefined` | `undefined` | Timing of the sliding thumb (`{ duration, easing }`), written to the `--andes-segmented-duration` / `--andes-segmented-easing` custom properties on the host, which can also be set from CSS instead. Reduced-motion users never get a slide. |
| `scrollable` | input | `boolean` | `false` | With more options than fit, scroll the track along its axis (horizontally, or vertically with `vertical`) instead of squeezing or overflowing: the selected option is kept in view, keyboard moves scroll the active option into view and a soft fade marks each edge that has more behind it. A vertical track needs a height to scroll in (`max-height` on the host). |
| `loop` | input | `boolean` | `true` | Whether ArrowRight/ArrowDown on the last option wraps to the first and ArrowLeft/ArrowUp on the first wraps to the last (the radiogroup default). Set `false` to stop at the ends; Home and End always jump to the first and last enabled option. |
| `columns` | input | `number \| undefined` | `undefined` | Lays the options out in a grid of this many equal columns (a whole number of at least 1), for wrapped layouts, usually together with `block`. It replaces `vertical`. |
| `autoFocus` | input | `boolean` | `false` | Focus the selected option (or the first enabled one) once the group first renders. |
| `block` | input | `boolean` | `false` | Stretch to the container's width, giving every segment an equal share. |
| `vertical` | input | `boolean` | `false` | Stack the segments top to bottom. |
| `disabled` | input | `boolean` | `false` | — |
| `required` | input | `boolean` | `false` | — |
| `name` | input | `string \| undefined` | `undefined` | Submitted with a native form as a hidden input of this name. |
| `compareWith` | input | `(a: T \| null, b: T \| null) => boolean` | `Object.is` | Decides whether two values are the same choice; defaults to `Object.is`. |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | — |
| `aria-invalid` | input | `boolean` | `false` | — |
| `selectionChange` | output | `AndesSegmentedChange<T>` | — | Fires when the user selects a segment (click, Space/Enter or arrow keys), not for programmatic writes. Not named `change` so it cannot collide with the native event. |
| `focused` | output | `FocusEvent` | — | Focus entered the group from outside (it does not fire when moving between options). |
| `blurred` | output | `FocusEvent` | — | Focus left the group as a whole (not when moving between its options). |

Content slots: `default`

### `AndesSegmentedOption`

Selector: `andes-segmented-option`

One choice of an `AndesSegmented`. Projected children are the label; an icon goes in a
`[slot=icon]` element or the `icon` template input.

```html
<andes-segmented-option value="map">
  <ng-icon slot="icon" name="lucideMap" /> Map
</andes-segmented-option>
```

`description` adds a muted second line, linked to the radio with `aria-describedby`; when any
option of the group has one, every segment grows to fit it.

The rendered `<button role="radio">` is the only focusable part. The host itself is
presentational (`role="none"`) so the radiogroup owns its radios directly.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | input | `T \| undefined` | `undefined` | The option's value. Required; typed optional only because a group can read an option before Angular has bound its inputs. |
| `disabled` | input | `boolean` | `false` | — |
| `icon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Rendered before the label (an alternative to a projected `[slot=icon]`). |
| `description` | input | `string \| undefined` | `undefined` | Optional second line under the label (muted, and linked with `aria-describedby`). |
| `tooltip` | input | `string \| undefined` | `undefined` | Native tooltip (`title`). |
| `aria-label` | input | `string \| undefined` | `undefined` | Accessible name; required for an icon-only option. |

Content slots: `[slot=icon]`, `default`

## Types

```ts
interface AndesSegmentedChange<T = unknown> {
  value: T;
  /** The click or key event that selected the option. */
  event: Event;
}

interface AndesSegmentedMotion {
  /** Milliseconds (a number) or any CSS time such as `'0.3s'`. `0` snaps without sliding. */
  duration?: number | string;
  /** Any CSS easing function, e.g. `'ease-in-out'` or `'cubic-bezier(0.2, 0, 0, 1)'`. */
  easing?: string;
}

interface AndesSegmentedOptionConfig<T = unknown> {
  /** Text of the option; omit for an icon-only option (and then give `ariaLabel`). */
  label?: string;
  value: T;
  /** Rendered before the label. */
  icon?: TemplateRef<unknown>;
  disabled?: boolean;
  /** Optional second line under the label, linked with `aria-describedby`. When any option has
   *  one, every segment grows to fit it. */
  description?: string;
  /** Native tooltip (`title`) of the option. */
  tooltip?: string;
  /** Accessible name; needed when the option has no text label. */
  ariaLabel?: string;
  /** Extra CSS class(es) on the rendered option. */
  class?: string;
}

interface AndesSegmentedOptionContext<T = unknown> {
  $implicit: AndesSegmentedOptionConfig<T>;
  checked: boolean;
  index: number;
}

type AndesSegmentedOptionInput<T = unknown> =
  AndesSegmentedOptionConfig<T> | (T & string) | (T & number);

type AndesSegmentedShape = 'default' | 'round';

type AndesSegmentedSize = 'sm' | 'md' | 'lg';

type AndesSegmentedStatus = 'error' | 'warning';

type AndesSegmentedVariant =
  'default' | 'outlined' | 'filled' | 'borderless';
```

## Also exported

- `ANDES_SEGMENTED`

## Tokens it reads

`--andes-color-background`, `--andes-color-border`, `--andes-color-danger`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-input`, `--andes-color-muted`, `--andes-color-primary`, `--andes-color-primary-foreground`, `--andes-color-warning-hover`, `--andes-em-1`, `--andes-font-family`, `--andes-font-size-xs`, `--andes-line-height-lg`, `--andes-line-height-sm`, `--andes-line-height-xs`, `--andes-motion-duration-mid`, `--andes-motion-duration-slow`, `--andes-motion-duration-slower`, `--andes-motion-ease-in-out`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-full`, `--andes-radius-md`, `--andes-radius-sm`, `--andes-segmented-bg`, `--andes-segmented-columns`, `--andes-segmented-danger-fallback`, `--andes-segmented-duration`, `--andes-segmented-easing`, `--andes-segmented-focus-ring-fallback`, `--andes-segmented-foreground-fallback`, `--andes-segmented-mask-opaque`, `--andes-segmented-thumb-bg`, `--andes-segmented-warning-hover-fallback`, `--andes-shadow-sm`, `--andes-size-1-5`, `--andes-size-1-75`, `--andes-size-2-75`, `--andes-size-3-5`, `--andes-size-3-75`, `--andes-size-4`, `--andes-size-5`, `--andes-size-7`, `--andes-size-9`, `--andes-space-1`, `--andes-swatch-0f172a`, `--andes-swatch-2563eb`, `--andes-swatch-black`, `--andes-swatch-d97706`, `--andes-swatch-dc2626`, `--andes-z-index-lifted`
