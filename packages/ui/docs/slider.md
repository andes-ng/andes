# slider

## Use it for

Picking a number, or a range between two numbers, by dragging along a bounded scale where the approximate position matters.

## Not for

- Typing an exact figure: `andes-input-number`.
- A score in stars: `andes-rate`.
- Showing progress the person cannot change: an HTML `<progress>`.

## Import

```ts
import { AndesSlider, AndesSliderMarkTemplate, AndesSliderTooltipTemplate } from '@andes-ng/ui';
```

## Example

```html
<andes-slider
  aria-label="Price"
  range
  [min]="0"
  [max]="500"
  [(value)]="priceRange"
  (valueCommit)="search($event)"
/>
```

## API

### `AndesSlider`

Selector: `andes-slider`

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | two-way | `AndesSliderValue \| undefined` | `undefined` | Two-way bindable with `[(value)]`; also works through `ngModel`/`formControl`. |
| `min` | input | `number` | `0` | — |
| `max` | input | `number` | `100` | — |
| `step` | input | `number \| null` | `1` | `null` restricts the slider to the `marks` values only. |
| `largeStep` | input | `number` | `10` | Increment for Page Up/Down and Shift + Arrow. |
| `orientation` | input | `AndesSliderOrientation` | `'horizontal'` | — |
| `range` | input | `AndesSliderRangeConfig \| null` | `null` | `true` for two handles, or an `AndesSliderRangeConfig` for draggable/editable ranges. |
| `disabled` | input | `boolean \| readonly boolean[]` | `false` | Disables the whole slider, or - given an array - individual handles by index. |
| `keyboard` | input | `boolean` | `true` | — |
| `dots` | input | `boolean` | `false` | The thumbs may only sit on tick marks: the `marks` values when there are any, otherwise a dot is drawn at every `step` (the thumbs already snap to it). |
| `included` | input | `boolean` | `true` | Fill the track (and highlight the dots/marks) covered by the value; `false` shows a point only. |
| `reverse` | input | `boolean` | `false` | Flip the value axis relative to the reading direction. |
| `marks` | input | `readonly AndesSliderMark[]` | `[]` | — |
| `tooltip` | input | `AndesSliderTooltip` | `'hover'` | When the value tooltip shows: `hover` (hover, focus and drag), `always` or `never`. |
| `tooltipPlacement` | input | `AndesSliderTooltipPlacement \| undefined` | `undefined` | Side of the thumb the tooltip opens on. Defaults to `top`, or the inline end when vertical. |
| `tooltipFormatter` | input | `((value: number, index: number) => string \| null) \| null \| undefined` | `undefined` | Tooltip text only. Returning `null` hides that thumb's tooltip; passing `null` hides every tooltip. Falls back to `valueFormatter`. |
| `valueFormatter` | input | `((value: number, index: number) => string) \| undefined` | `undefined` | Formats the tooltip text and `aria-valuetext`; omitted entirely when unset. |
| `autoFocus` | input | `boolean` | `false` | Focus the first handle once the slider has rendered. |
| `name` | input | `string \| undefined` | `undefined` | Name under which the value is submitted with a native `<form>`. When set, the slider renders one `<input type="hidden">` per handle (in handle order, after the control), so `FormData` and a plain submit carry the value without any forms-API glue. A single slider submits one entry; a range / multi-handle slider repeats the same `name` once per handle - the native convention for repeated fields (`formData.getAll(name)` returns them in handle order), so no `name[]` or indexed names are invented. A disabled slider, or a disabled handle, submits nothing for the affected inputs (like any disabled field), while a read-only slider still submits. Unset renders no inputs at all. |
| `minDistance` | input | `number` | `0` | Smallest gap, in value units, that two neighbouring handles keep (default 0: they may stack). Handles can never come closer, whether moved by dragging, the keyboard, a rail or mark click, or - in an editable range - when a new handle is added: a handle stops at the neighbour plus this gap, and a rail click that would land closer is moved out to the allowed spot (or, with no room between its neighbours at all, falls back to moving the nearest handle). The gap is aligned to the `step` grid (or to the marks when snapping to them), so a `minDistance` that is not a multiple of `step` is rounded up to the next step. An incoming value that is closer than the gap is pushed apart (towards `max`, or towards `min` at the top end). With `range.draggableTrack` the whole range moves rigidly, so its spacing - already at least `minDistance` - is untouched. In an editable range it also bounds `maxCount`: only `floor((max - min) / minDistance) + 1` handles can fit, and a click that finds no room adds nothing even below `maxCount`. When the handles cannot all fit (`minDistance * (count - 1) > max - min`) the gap is not enforced. Meaningless for a single handle. |
| `status` | input | `AndesSliderStatus \| undefined` | `undefined` | Validation tier: `error` paints the slider in the danger color and sets `aria-invalid` on every handle (the same result as `aria-invalid="true"`); `warning` only paints it in the warning color. Forced-colors mode keeps the system palette, so only `aria-invalid` carries an error there. |
| `aria-invalid` | input | `boolean` | `false` | Marks every handle as failing validation (`aria-invalid`) and paints it like `status="error"`. |
| `readOnly` | input | `boolean` | `false` | The value cannot change by pointer or keyboard, yet nothing is dimmed: the handles stay focusable and are announced as read-only (`aria-readonly`), and the hover / press feedback is dropped (the value tooltip, which only reads the value, still shows). Unlike `disabled`, a read-only slider still submits its `name`; programmatic writes (`value`, forms) still apply. |
| `size` | input | `AndesSliderSize \| undefined` | `undefined` | `md` unless set, or the enclosing `andesForm`'s `size`. |
| `id` | input | `string \| undefined` | `undefined` | Id of the slider: the thumb of a single slider, the group of a range. Defaults to the enclosing field's control id. |
| `required` | input | `boolean` | `false` | Marks the slider as required (`data-required`; the slider role has no `aria-required`). Also set by a required field. |
| `thumbTemplate` | input | `TemplateRef<AndesSliderThumbContext> \| undefined` | `undefined` | Replaces the inside of every handle (the default ring-and-knob circle) with a template; the handle element itself keeps its `role="slider"`, position, hit area and focus ring. The template renders centered on the handle's box, so it can overflow it (size it with `--andes-slider-thumb-size` on the slider to grow the hit area too); it is decorative (`aria-hidden`), a screen reader still reads the value from the handle. Context: `$implicit` (the value), `index`, `dragging` and `focused`. |
| `trackClick` | input | `boolean` | `true` | Whether pressing the rail (outside a handle) jumps the nearest handle there. `false` keeps dragging a handle and the keyboard working but ignores rail presses: a handle only moves when grabbed. It also stops an editable range from adding a handle on a rail click, while dragging a `draggableTrack` range by its filled segment and clicking a mark label still work (a mark is an explicit target, not the rail). |
| `snapToMarks` | input | `boolean` | `false` | While dragging with the pointer, the value snaps to the nearest `marks` value that lies within `snapThreshold` of it - a magnet over a fine `step`. Pointer only: the keyboard and mark clicks are unaffected (a magnet would trap the arrow keys on the mark). A mark that is off the `step` grid is still rounded to the grid afterwards. Has no effect without marks, and none when the thumbs already only sit on marks (`step` is `null`, or `dots` with marks). |
| `snapThreshold` | input | `number \| null` | `null` | Reach of the `snapToMarks` magnet in value units on each side of a mark. Unset, it is one `step`. |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | — |
| `startAriaLabel` | input | `string \| undefined` | `undefined` | Per-thumb accessible name for the low handle in range mode (mandatory: no adjacent text). |
| `endAriaLabel` | input | `string \| undefined` | `undefined` | Per-thumb accessible name for the high handle in range mode. |
| `thumbAriaLabel` | input | `((index: number, count: number) => string) \| undefined` | `undefined` | Accessible name per handle in range mode, for sliders with more than two handles. Wins over `startAriaLabel`/`endAriaLabel` when set. A handle left without a name takes the slider's `aria-label` and its position ("Thresholds 2"). |
| `valueCommit` | output | `AndesSliderValue` | — | Fires once when a drag, mark click or keystroke interaction ends. |
| `focused` | output | `AndesSliderFocusEvent` | — | A handle gained focus. Carries the handle's index and the native event (`focus` does not bubble, so a `(focus)` listener on `<andes-slider>` would never fire). Not named `focus`: that is the method below. |
| `blurred` | output | `AndesSliderFocusEvent` | — | A handle lost focus - the counterpart of `focused`. |
| `dragStart` | output | `AndesSliderDragEvent` | — | A pointer drag begins (pointer only: keyboard steps are not drags). Fires on the press, before the `valueChange` it causes, so an app can pause a video or a live graph while the handle is held. For a `draggableTrack` range `index` is `ANDES_SLIDER_TRACK_DRAG` (-1). Mark clicks and presses ignored by `readOnly`, `disabled` or `trackClick` do not fire it. |
| `dragEnd` | output | `AndesSliderDragEvent` | — | The pointer drag ended (release or cancel). Fires after the last `valueChange` and before `valueCommit`, with the final value, so the app can resume what `dragStart` paused. |

### `AndesSliderMarkTemplate`

Selector: `ng-template[andesSliderMark]`

Replaces every mark label. When present it renders for every mark, labelled or not, so
bare numeric marks (`[0, 50, 100]`) can get template-driven labels too.

### `AndesSliderTooltipTemplate`

Selector: `ng-template[andesSliderTooltip]`

Replaces the text inside every thumb's tooltip bubble. A template rather than a formatter
function so the bubble can hold rich content (markup, icons), not only text;
`aria-valuetext` still comes from `valueFormatter`, since a template has no text to read.

## Types

```ts
interface AndesSliderDragEvent {
  /**
   * The dragged handle's index, or `ANDES_SLIDER_TRACK_DRAG` (-1) when the whole range is
   * dragged by its track. On `dragEnd` it is the handle that travelled last (stacked handles
   * can swap who moves), or the handle that was dropped by an editable range.
   */
  readonly index: number;
  /**
   * The dragged handle's value, or - for a track drag - the whole range as an array. On
   * `dragStart` it is the value the press resolved to (before the matching `valueChange`);
   * on `dragEnd` the value at release.
   */
  readonly value: AndesSliderValue;
}

interface AndesSliderFocusEvent {
  /** Index of the handle that gained or lost focus (its position in the value array). */
  readonly index: number;
  /** The native focus event of that handle. */
  readonly event: FocusEvent;
}

interface AndesSliderMark {
  readonly value: number;
  readonly label?: string;
  /** Inline styles for this mark's label. */
  readonly style?: Readonly<Record<string, string | number>>;
  /** Extra class(es) for this mark's label. */
  readonly class?: string;
}

type AndesSliderOrientation = 'horizontal' | 'vertical';

interface AndesSliderRangeConfig {
  /** Drag the filled segment to move every handle at once, keeping their spacing. */
  readonly draggableTrack?: boolean;
  /**
   * Click the rail to add a handle; press Delete/Backspace on a handle, or drag it more than
   * 130px away from the track, to remove it. Takes precedence over `draggableTrack`.
   */
  readonly editable?: boolean;
  /** Fewest handles an editable range may shrink to (default 0). */
  readonly minCount?: number;
  /** Most handles an editable range may grow to (default unlimited). */
  readonly maxCount?: number;
}

type AndesSliderSize = 'sm' | 'md' | 'lg';

type AndesSliderStatus = 'error' | 'warning';

interface AndesSliderThumbContext {
  /** The handle's current value. */
  readonly $implicit: number;
  /** The handle's position in the value array. */
  readonly index: number;
  /** The pointer is dragging this handle. */
  readonly dragging: boolean;
  /** This handle holds focus. */
  readonly focused: boolean;
}

type AndesSliderTooltip = 'hover' | 'always' | 'never';

type AndesSliderTooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

type AndesSliderValue = number | number[];
```

## Also exported

- `ANDES_SLIDER_TRACK_DRAG`: `AndesSliderDragEvent.index` when the whole range is being dragged by its track (`range.draggableTrack`) rather than one handle.

## Tokens it reads

`--andes-color-background`, `--andes-color-border`, `--andes-color-danger`, `--andes-color-danger-hover`, `--andes-color-foreground`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-primary`, `--andes-color-primary-hover`, `--andes-color-secondary`, `--andes-color-warning-active`, `--andes-color-warning-hover`, `--andes-font-family`, `--andes-font-size-xs`, `--andes-line-height-sm`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-motion-ease-in`, `--andes-motion-ease-in-out`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-2`, `--andes-px-2-5`, `--andes-px-4`, `--andes-px-6`, `--andes-radius-full`, `--andes-radius-md`, `--andes-size-0-75`, `--andes-size-1`, `--andes-size-1-5`, `--andes-size-12`, `--andes-size-2`, `--andes-size-2-5`, `--andes-size-3`, `--andes-size-3-5`, `--andes-size-4-5`, `--andes-size-48`, `--andes-size-6`, `--andes-slider-dot-active-color`, `--andes-slider-dot-color`, `--andes-slider-dot-offset`, `--andes-slider-dot-size`, `--andes-slider-fill-size`, `--andes-slider-fill-start`, `--andes-slider-handle-background`, `--andes-slider-handle-color`, `--andes-slider-handle-hover-color`, `--andes-slider-length`, `--andes-slider-mark-offset`, `--andes-slider-rail-color`, `--andes-slider-rail-size`, `--andes-slider-thumb-offset`, `--andes-slider-thumb-size`, `--andes-slider-track-color`, `--andes-space-1`, `--andes-space-2`, `--andes-text-font-size`, `--andes-text-line-height`, `--andes-z-index-lifted`
