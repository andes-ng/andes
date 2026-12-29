# color-picker: AndesColorPicker

### `AndesColorPicker`

Selector: `andes-color-picker`

A colour picker: a swatch button that opens a panel with a saturation/brightness area, a
hue slider, an optional opacity slider, number and hex fields in five formats, labelled
groups of preset colours and, where the browser has one, an eyedropper. With
`mode="gradient"` it edits a linear gradient instead: a bar of draggable colour stops and
an angle dial above the same controls.

The value is text (`'#1677ff'`, `'rgb(22, 119, 255)'`, `'hsl(215 100% 54%)'`,
`'linear-gradient(90deg, red, blue)'`...), an {@link AndesColor } or an
{@link AndesGradientValue }, and comes back the same way it went in: an object in gives
objects out (`AndesColor`, `AndesGradient`), text in gives text in the current `format`
out. With no value yet, text is emitted.

```html
<andes-color-picker [(value)]="brand" showText allowClear />
<andes-color-picker [formControl]="accent" [presets]="presets" aria-label="Accent" />
<andes-color-picker mode="gradient" [(value)]="background" arrow trigger="hover" />
```

`colorChange` fires for every change the user makes, including each step of a drag;
`colorChangeComplete` fires when a gesture ends (pointer release, a key press, a field
committed, a preset picked). Both carry the {@link AndesColor } and the value. With
`confirm`, edits are staged until Apply.

The panel is {@link AndesColorPickerPanel}: everything it does inline it does here, and
content marked `slot="panel-header"` / `slot="panel-footer"` is passed on to it.

## Keyboard

The area, the hue slider and the opacity slider are `role="slider"` elements: arrow keys
step by 1 (10 with Shift), `PageUp`/`PageDown` by 10, `Home`/`End` jump to the ends. In
the area, Left/Right change saturation and Up/Down brightness. The preset colours are a
listbox with one tab stop per group, navigated with the arrow keys.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | two-way | `AndesColorPickerValue \| null` | `null` | The colour (or, in `mode="gradient"`, the gradient): text, an {@link AndesColor } or an {@link AndesGradientValue }; `null` for none. Two-way bindable as `[(value)]`, and written by `ngModel` / `formControl` too, so a binding next to a form control sees `valueChange` for values the form writes as well. |
| `format` | input | `AndesColorFormat \| undefined` | `undefined` | Format of the fields, the trigger text and the emitted text. Setting it makes the format controlled: the picker reports the user's choice through `formatChange` and shows the format given here. Leave it unset to let the user choose, starting from `defaultFormat`. |
| `defaultFormat` | input | `AndesColorFormat` | `'hex'` | The format the picker starts in when `format` is not set. |
| `disabledFormat` | input | `boolean` | `false` | Hides the format switch, keeping the format as it is. |
| `mode` | input | `AndesColorPickerMode` | `'single'` | What the picker edits: one colour (`single`, default) or a linear gradient (`gradient`), whose stops the area, sliders and fields then edit one at a time. |
| `size` | input | `AndesColorPickerSize \| undefined` | `undefined` | `md` unless set, or the enclosing `andesForm`'s `size`. |
| `required` | input | `boolean` | `false` | Marks the picker as required (`data-required`: a button has no `aria-required`); also set by a required field. |
| `status` | input | `AndesColorPickerStatus \| undefined` | `undefined` | — |
| `disabled` | input | `boolean` | `false` | — |
| `readOnly` | input | `boolean` | `false` | Distinct from `disabled`: the panel still opens, shows the colour and lets it be copied, but nothing changes it (no edits, clear, eyedropper or format change). The trigger's name says so ("..., read-only"). |
| `allowClear` | input | `boolean` | `false` | Adds a button to the panel that removes the colour. |
| `showText` | input | `AndesColorPickerShowText` | `false` | Shows the colour as text next to the swatch: `true` for the value in the current format (a short summary for a gradient), or a template given the colour (`let-color let-value="value" let-gradient="gradient"`). |
| `showAlpha` | input | `boolean` | `true` | Shows the opacity slider and field. Default `true`. |
| `disabledAlpha` | input | `boolean` | `false` | Takes opacity out of the value altogether: the controls are hidden and every emitted colour is opaque. (`showAlpha="false"` only hides the controls, keeping any opacity the value already has.) |
| `presets` | input | `readonly AndesColorPreset[]` | `[]` | Labelled groups of preset colours (and, in gradient mode, gradients) under the picker. |
| `eyeDropper` | input | `boolean` | `true` | Shows the eyedropper where the browser supports one. Default `true`. |
| `showCopy` | input | `boolean` | `true` | Shows a button next to the fields that copies the value text. Default `true`. |
| `recentColors` | input | `boolean` | `false` | Keeps a "Recent" group of the colours the user committed. Default `false`. |
| `recentColorsMax` | input | `number` | `8` | How many recent colours are kept. Default 8. |
| `recentColorsStorageKey` | input | `string \| null` | `null` | `localStorage` key the recent colours are saved under (guarded, SSR-safe). |
| `recent` | two-way | `readonly string[]` | `[]` | The recent colours as hex text: readable, and two-way bindable to persist them yourself. |
| `confirm` | input | `boolean` | `false` | Stages edits until Apply: `value`, the form and `colorChangeComplete` follow Apply, which also closes the panel; Cancel, Escape or any other close throws the edits away. |
| `contrastWith` | input | `string \| null` | `null` | A colour to check contrast against (WCAG ratio, AA / AAA badges). `null` hides it. |
| `name` | input | `string \| null` | `null` | Renders `<input type="hidden" name>` inside the picker carrying the value text (the colour in the current format, or the CSS gradient), so a native form post includes it. |
| `trigger` | input | `AndesColorPickerTriggerAction` | `'click'` | `click` (default) or `hover`: hovering the trigger opens the panel too. |
| `arrow` | input | `boolean` | `false` | Draws an arrow on the panel pointing at the trigger. Default `false`. |
| `placement` | input | `AndesColorPickerPlacement` | `'bottomLeft'` | — |
| `panelClass` | input | `string \| readonly string[] \| null` | `null` | Extra classes on the overlay pane - the hook for scoping custom properties. |
| `placeholder` | input | `string` | `''` | Text shown with `showText` when there is no colour. |
| `labels` | input | `Partial<AndesColorPickerLabels>` | `{}` | Overrides any of the picker's strings, for translation. |
| `id` | input | `string \| undefined` | `undefined` | `id` of the trigger button, so a `<label for>` names it and focuses it when clicked. |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | — |
| `aria-invalid` | input | `boolean` | `false` | — |
| `open` | two-way | `boolean` | `false` | Whether the panel is open. Two-way bindable as `[(open)]`; `openChange` fires on every transition, whatever caused it. A one-way `[open]` binding acts as a request. |
| `colorChange` | output | `AndesColorChangeEvent` | — | Every change the user makes, including each step of a drag. Not called `change`: that is a DOM event name, which a component output may not shadow. |
| `colorChangeComplete` | output | `AndesColorChangeEvent` | — | The end of a gesture: pointer released, key pressed, field committed, preset picked. |
| `clear` | output | `void` | — | The user removed the colour with the clear button. |
| `formatChange` | output | `AndesColorFormat` | — | The user picked another format in the panel. |
| `applied` | output | `AndesColorPickerValue \| null` | — | Confirm mode: Apply was pressed (the panel then closes); carries the value. |
| `cancelled` | output | `void` | — | Confirm mode: the staged edits were thrown away (Cancel, Escape, another close). |
| `copied` | output | `string` | — | The copy button copied this text. |

Content slots: `[andesColorPickerTrigger]`, `[slot=panel-header]`, `[slot=panel-footer]`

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

type AndesColorPickerPlacement =
  'bottomLeft' | 'bottomRight' | 'topLeft' | 'topRight';

type AndesColorPickerShowText =
  boolean | TemplateRef<AndesColorPickerTextContext>;

type AndesColorPickerSize = 'sm' | 'md' | 'lg';

type AndesColorPickerStatus = 'error' | 'warning';

interface AndesColorPickerTextContext {
  /** The current colour; in `mode="gradient"`, the first stop's colour. */
  $implicit: AndesColor;
  /** The colour as text in the current format; in `mode="gradient"`, the CSS gradient. */
  value: string;
  /** In `mode="gradient"`: the gradient. */
  gradient?: AndesGradient;
}

type AndesColorPickerTriggerAction = 'click' | 'hover';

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
