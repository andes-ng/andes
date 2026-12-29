# color-picker

## Use it for

Choosing a color or a gradient, from a swatch that opens a panel with presets and format inputs. `andes-color-picker-panel` shows the same panel inline.

## Not for

- Picking among a few named options that are not arbitrary colors: `andes-radio-group` or `andes-select`.

## Import

```ts
import { AndesColorPicker, AndesColorPickerPanel, AndesColorPickerTrigger } from '@andes-ng/ui';
```

## Example

```html
<andes-color-picker
  aria-label="Brand color"
  [(value)]="brandColor"
  [presets]="brandPresets"
  showText
/>
```

## Parts

Read the page of each part you write.

| Part | Selector |
| --- | --- |
| [`AndesColorPicker`](color-picker/AndesColorPicker.md) | `andes-color-picker` |
| [`AndesColorPickerPanel`](color-picker/AndesColorPickerPanel.md) | `andes-color-picker-panel` |
| [`AndesColorPickerTrigger`](color-picker/AndesColorPickerTrigger.md) | `[andesColorPickerTrigger]` |

## Also exported

- `ANDES_COLOR_PICKER_DEFAULT_LABELS`
- `ANDES_COLOR_PICKER_HOVER_CLOSE_DELAY`: Delay, in ms, between the pointer leaving the trigger (or the panel) and a hover-opened panel closing: long enough to cross the gap between them.
- `ANDES_COLOR_PICKER_HOVER_OPEN_DELAY`: Delay, in ms, between the pointer resting on a `trigger="hover"` trigger and the panel opening.
- `ANDES_GRADIENT_DEFAULT_ANGLE`: Angle of a gradient made from a single colour or from scratch: left to right.
- `AndesColor`: An immutable colour. It is stored as hue / saturation / brightness / alpha, floats, which is what the picker's area and sliders edit; RGB, HSL and the string forms are derived and rounded on the way out. Keeping HSB as the source of truth is what lets the hue survive while the colour passes through black, white or a grey, where RGB cannot represent it.
- `AndesGradient`: An immutable linear gradient: an angle and two or more colour stops, sorted by position (stops at the same position keep their order). It is an {@link AndesGradientValue}, so it can be used wherever one is expected, and it reads and writes CSS `linear-gradient()` text.

## Tokens it reads

`--andes-color-angle`, `--andes-color-area-color`, `--andes-color-area-hue`, `--andes-color-area-x`, `--andes-color-area-y`, `--andes-color-background`, `--andes-color-border`, `--andes-color-card`, `--andes-color-card-foreground`, `--andes-color-danger`, `--andes-color-danger-text`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-gradient-position`, `--andes-color-gradient-stop`, `--andes-color-input`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-picker-area-shade`, `--andes-color-picker-area-tint`, `--andes-color-picker-background-fallback`, `--andes-color-picker-border-fallback`, `--andes-color-picker-card-fallback`, `--andes-color-picker-card-foreground-fallback`, `--andes-color-picker-contrast-background`, `--andes-color-picker-contrast-foreground`, `--andes-color-picker-danger-fallback`, `--andes-color-picker-danger-text-fallback`, `--andes-color-picker-focus-ring-fallback`, `--andes-color-picker-foreground-fallback`, `--andes-color-picker-input-fallback`, `--andes-color-picker-muted-fallback`, `--andes-color-picker-muted-foreground-fallback`, `--andes-color-picker-popover-fallback`, `--andes-color-picker-popover-foreground-fallback`, `--andes-color-picker-preset`, `--andes-color-picker-preset-gradient`, `--andes-color-picker-primary-fallback`, `--andes-color-picker-shadow-popover-fallback`, `--andes-color-picker-success-fallback`, `--andes-color-picker-success-text-fallback`, `--andes-color-picker-thumb-border`, `--andes-color-picker-thumb-shadow`, `--andes-color-picker-thumb-shadow-ink`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-primary`, `--andes-color-slider-color`, `--andes-color-slider-position`, `--andes-color-success`, `--andes-color-success-text`, `--andes-color-warning-hover`, `--andes-control-height-lg`, `--andes-control-height-md`, `--andes-control-height-sm`, `--andes-control-radius-lg`, `--andes-control-radius-md`, `--andes-control-radius-sm`, `--andes-font-family`, `--andes-font-size-md`, `--andes-font-size-sm`, `--andes-font-size-xs`, `--andes-font-weight-semibold`, `--andes-input-number-width`, `--andes-line-height-md`, `--andes-line-height-sm`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-motion-ease-in`, `--andes-motion-ease-out`, `--andes-px-0-25`, `--andes-px-1`, `--andes-px-2`, `--andes-px-3`, `--andes-px-4`, `--andes-radius-full`, `--andes-radius-sm`, `--andes-shadow-popover`, `--andes-shadow-popup`, `--andes-size-0-5`, `--andes-size-0-75`, `--andes-size-1`, `--andes-size-1-25`, `--andes-size-1-5`, `--andes-size-11`, `--andes-size-12`, `--andes-size-14`, `--andes-size-15`, `--andes-size-16`, `--andes-size-2`, `--andes-size-2-5`, `--andes-size-2-75`, `--andes-size-3`, `--andes-size-3-25`, `--andes-size-4`, `--andes-size-40`, `--andes-size-5`, `--andes-size-56`, `--andes-size-6`, `--andes-size-64`, `--andes-size-7`, `--andes-size-8`, `--andes-size-80`, `--andes-size-9`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-swatch-0f172a`, `--andes-swatch-15803d`, `--andes-swatch-16a34a`, `--andes-swatch-2563eb`, `--andes-swatch-64748b`, `--andes-swatch-b91c1c`, `--andes-swatch-black`, `--andes-swatch-dc2626`, `--andes-swatch-e2e8f0`, `--andes-swatch-f1f5f9`, `--andes-swatch-white`, `--andes-text-line-height`, `--andes-z-index-lifted`
