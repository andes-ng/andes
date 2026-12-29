# color-picker: AndesColorPickerPanel

### `AndesColorPickerPanel`

Selector: `andes-color-picker-panel`

The colour picker's panel on its own, inline in the page: no trigger and no popup. It edits
the same value, with the same inputs, events and forms support as `<andes-color-picker>`,
whose popup is this very panel.

```html
<andes-color-picker-panel [(value)]="brand" [presets]="presets" aria-label="Brand color" />
<andes-color-picker-panel [formControl]="accent" confirm (applied)="save($event)" />
```

The panel is a `role="group"` named by `aria-label` (default: the `panel` label). Content
marked `slot="panel-header"` / `slot="panel-footer"` is shown above / below the controls.
With `confirm`, edits are staged: the value (and the form) change only when Apply is
pressed, and Cancel or Escape go back to it.

Inside `<andes-color-picker>` the panel is driven by the picker: its own inputs and
outputs are not used there, the picker's are.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | two-way | `AndesColorPickerValue \| null` | `null` | The colour or gradient: text, an {@link AndesColor } or an {@link AndesGradientValue } (see {@link AndesColorPickerValue}); `null` for none. Two-way bindable as `[(value)]` and written by forms. It comes back in the kind it went in: objects give objects, text gives text in the current `format`. |
| `format` | input | `AndesColorFormat \| undefined` | `undefined` | Format of the fields and the emitted text. Setting it makes the format controlled (the choice is reported through `formatChange`); unset, the user chooses from `defaultFormat`. |
| `defaultFormat` | input | `AndesColorFormat` | `'hex'` | — |
| `disabledFormat` | input | `boolean` | `false` | Hides the format switch. |
| `mode` | input | `AndesColorPickerMode` | `'single'` | Edits one colour (`single`, default) or a linear gradient of colour stops. |
| `size` | input | `AndesColorPickerSize` | `'md'` | `sm` (14rem wide), `md` (16rem, the popup's size) or `lg` (20rem). |
| `disabled` | input | `boolean` | `false` | — |
| `readOnly` | input | `boolean` | `false` | Shows the colour and lets it be copied, but nothing changes it: the controls stay focusable and announce `aria-readonly`, the fields are `readonly`, clear, the eyedropper and the format switch are disabled. |
| `allowClear` | input | `boolean` | `false` | — |
| `showAlpha` | input | `boolean` | `true` | Shows the opacity slider and field. Default `true`. |
| `disabledAlpha` | input | `boolean` | `false` | Takes opacity out of the value: controls hidden, every emitted colour opaque. |
| `presets` | input | `readonly AndesColorPreset[]` | `[]` | Labelled groups of preset colours (and, in gradient mode, gradients). |
| `eyeDropper` | input | `boolean` | `true` | Shows the eyedropper where the browser supports one. Default `true`. |
| `showCopy` | input | `boolean` | `true` | Shows the copy button next to the fields. Default `true`. |
| `recentColors` | input | `boolean` | `false` | Keeps a "Recent" group of the colours the user committed (a finished gesture, a preset), most recent first and without duplicates. Default `false`. |
| `recentColorsMax` | input | `number` | `8` | How many recent colours are kept. Default 8. |
| `recentColorsStorageKey` | input | `string \| null` | `null` | `localStorage` key the recent colours are saved under and restored from. Every access is guarded: without storage (the server, a blocked sandbox) the list simply is not saved. |
| `recent` | two-way | `readonly string[]` | `[]` | The recent colours, as hex text: readable, and two-way bindable to save them yourself. |
| `confirm` | input | `boolean` | `false` | Stages edits until Apply is pressed (Cancel or Escape discard them). `colorChange` still reports every edit; `value`, the form and `colorChangeComplete` follow on Apply. |
| `contrastWith` | input | `string \| null` | `null` | A colour (CSS text) to check the contrast against: the WCAG ratio and AA / AAA badges for normal and large text are shown. `null` (default) hides the check. |
| `name` | input | `string \| null` | `null` | Renders a hidden `<input name>` carrying the value text, for native form posts. |
| `labels` | input | `Partial<AndesColorPickerLabels>` | `{}` | Overrides any of the panel's strings, for translation. |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `colorChange` | output | `AndesColorChangeEvent` | — | Every change the user makes, including each step of a drag (staged ones too). |
| `colorChangeComplete` | output | `AndesColorChangeEvent` | — | The end of a gesture; with `confirm`, an Apply that changed the value. |
| `clear` | output | `void` | — | The user removed the colour. |
| `formatChange` | output | `AndesColorFormat` | — | The user picked another format. |
| `applied` | output | `AndesColorPickerValue \| null` | — | Confirm mode: Apply was pressed; carries the value. |
| `cancelled` | output | `void` | — | Confirm mode: Cancel or Escape discarded the staged edits. |
| `copied` | output | `string` | — | The copy button copied this text. |

Content slots: `[slot=panel-header]`, `[slot=panel-footer]`

## Types

```ts
interface AndesColorChangeEvent {
  /** The new colour; in `mode="gradient"`, the selected stop's colour. */
  color: AndesColor;
  /**
   * The new value as the picker's value now holds it: an {@link AndesColor} when the value
   * is one, otherwise text in the current format (`#1677ff`, `rgb(22, 119, 255)`,
   * `hsb(215, 91%, 100%)`). In `mode="gradient"` it is the selected stop's colour in that
   * form; the gradient itself is in `gradient`.
   */
  value: AndesColorInput;
  /** In `mode="gradient"`: the whole gradient. Absent in `single` mode. */
  gradient?: AndesGradientChange;
}

type AndesColorFormat = 'hex' | 'rgb' | 'hsb' | 'hsl' | 'oklch';

type AndesColorInput = string | AndesColor;

interface AndesColorPickerLabels {
  /** Name of the trigger button. */
  trigger: string;
  /** Spoken (and shown, with `showText`) when no colour is set. */
  noColor: string;
  /** Name of the panel. */
  panel: string;
  /** Name of the saturation / brightness area. */
  area: string;
  /** Spoken value of the area; `{s}` and `{b}` are the two percentages. */
  areaValue: string;
  hue: string;
  alpha: string;
  format: string;
  hex: string;
  red: string;
  green: string;
  blue: string;
  saturation: string;
  brightness: string;
  /** HSL and OKLCH lightness field. */
  lightness: string;
  /** OKLCH chroma field. */
  chroma: string;
  clear: string;
  eyeDropper: string;
  /** Added to the trigger's name when `readOnly` is set. */
  readOnly: string;
  /** Name of the copy button. */
  copy: string;
  /** Shown and announced after a copy. */
  copied: string;
  /** Confirm-mode button that commits the staged colour. */
  apply: string;
  /** Confirm-mode button that discards the staged colour. */
  cancel: string;
  /** Heading of the recent colours group. */
  recent: string;
  /** Name of the gradient editor. */
  gradient: string;
  /** Name of the list of gradient stops. */
  gradientStops: string;
  /**
   * Spoken value of a gradient stop: `{index}`, `{count}`, `{color}` and `{position}`
   * ("Stop 1 of 3, #ff0000 at 20%").
   */
  gradientStop: string;
  /** The trigger text and name of a gradient: `{angle}` and `{count}`. */
  gradientSummary: string;
  addStop: string;
  removeStop: string;
  /** Name of the gradient angle dial and field. */
  angle: string;
  /** Name of the field that places the selected gradient stop (percent). */
  stopPosition: string;
  /** Heading of the contrast check: `{color}` is the `contrastWith` colour. */
  contrast: string;
  /** Text-size rows of the contrast check. */
  contrastNormal: string;
  contrastLarge: string;
  /** What a contrast badge says, spoken after its level ("AA pass"). */
  contrastPass: string;
  contrastFail: string;
  /**
   * Announced politely when a gesture ends: `{ratio}`, then `{normal}` and `{large}` (the
   * levels met, or `{none}`).
   */
  contrastSummary: string;
  /** Used in `contrastSummary` when no level is met. */
  contrastNone: string;
}

type AndesColorPickerMode = 'single' | 'gradient';

type AndesColorPickerSize = 'sm' | 'md' | 'lg';

type AndesColorPickerValue = AndesColorInput | AndesGradientValue;

interface AndesColorPreset {
  /** Heading of the group; also the accessible name of its list of colours. */
  label: string;
  /** The colours, as text (`'#ff4d4f'`, `'rgb(0 0 0)'`, `'teal'`) or {@link AndesColor}s. */
  colors?: readonly AndesColorInput[];
  /**
   * Ready-made gradients, as CSS `linear-gradient()` text or {@link AndesGradientValue}s.
   * Shown in `mode="gradient"` only, where picking one replaces the whole gradient (a colour
   * preset there recolours the selected stop).
   */
  gradients?: readonly AndesGradientInput[];
  /** Whether the group starts expanded. Default `true`. */
  defaultOpen?: boolean;
  /**
   * Whether the group heading is a button that expands and collapses it (`aria-expanded`).
   * Default `true`; `false` shows a plain heading and keeps the group open.
   */
  collapsible?: boolean;
}

interface AndesGradientChange {
  /** The whole gradient as the picker's value now holds it: CSS text or an AndesGradient. */
  value: string | AndesGradient;
  /** The whole gradient, parsed. */
  gradient: AndesGradient;
  /** Index, in position order, of the stop that is selected (and was edited, if any). */
  stop: number;
}

type AndesGradientInput = string | AndesGradientValue;

interface AndesGradientStop {
  /** The colour, as text (`'#ff0000'`, `'rgb(0 0 0 / 50%)'`) or an {@link AndesColor}. */
  color: AndesColorInput;
  /** Where the colour sits along the gradient line, in percent: 0 (start) to 100 (end). */
  position: number;
}

interface AndesGradientValue {
  /**
   * Direction of the gradient line in degrees, as in CSS `linear-gradient()`: `0` points up,
   * `90` to the right (the default), `180` down.
   */
  angle: number;
  /** The colour stops, at least two. Their order does not matter: they are sorted by position. */
  stops: readonly AndesGradientStop[];
}
```
