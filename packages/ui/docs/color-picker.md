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
  - `toRgb(): AndesRgba`: RGB with whole-number channels and alpha rounded to two decimals.
  - `toHsb(): AndesHsba`: HSB rounded to whole degrees / percent, alpha to two decimals.
  - `toHsl(): AndesHsla`: HSL rounded to whole degrees / percent, alpha to two decimals.
  - `toOklch(): AndesOklch`: OKLCH, unrounded: computed from the exact (unrounded) RGB of the colour, so a value read from `oklch()` text gives back the numbers it was written with.
  - `toHex(allowAlpha?: boolean): string`: `#rrggbb`, or `#rrggbbaa` when not opaque (unless `allowAlpha` is `false`).
  - `toRgbString(): string`: `rgb(r, g, b)` / `rgba(r, g, b, a)`.
  - `toHslString(): string`: `hsl(h, s%, l%)` / `hsla(h, s%, l%, a)`.
  - `toHsbString(): string`: `hsb(h, s%, b%)` / `hsba(h, s%, b%, a)`.
  - `toOklchString(): string`: `oklch(L% C H)` / `oklch(L% C H / a)`: lightness to 2 decimals, chroma to 4, hue to 2.
  - `toFormat(format: AndesColorFormat, allowAlpha?: boolean): string`: The colour as text in one of the picker's formats.
  - `withAlpha(alpha: number): AndesColor`: A copy with another opacity.
  - `withHsb(patch: { h?: number | undefined; s?: number | undefined; b?: number | undefined; a?: number | undefined; }): AndesColor`: A copy with some of the HSB components replaced.
  - `withHsl(patch: { h?: number | undefined; s?: number | undefined; l?: number | undefined; }): AndesColor`: A copy with some of the HSL components replaced; the hue is kept as it is when only saturation or lightness change, even where HSL has none (greys).
  - `contrastRatio(background: AndesColor): number`: WCAG 2 contrast ratio (1-21) of this colour drawn on `background`. Translucency is resolved the way the eye sees it: a translucent background is first composited onto white (the page), then this colour, if translucent, is composited onto that. Unrounded: compare it with the thresholds as is (4.5 is not met by 4.499).
  - `equals(other: AndesColor | null | undefined): boolean`: Whether both colours read identically in RGBA - the comparison users can see.
  - `isTransparent(): boolean`: Fully transparent.
  - `isLight(): boolean`: Whether the colour is light enough that dark text reads on it (relative luminance of the colour composited onto white above one half).
  - `toString(): string`
  - `toJSON(): string`
- `AndesGradient`: An immutable linear gradient: an angle and two or more colour stops, sorted by position (stops at the same position keep their order). It is an {@link AndesGradientValue}, so it can be used wherever one is expected, and it reads and writes CSS `linear-gradient()` text.
  - `colorAt(position: number): AndesColor`: The colour the gradient shows at `position` (percent), interpolated between its two neighbouring stops in premultiplied-alpha sRGB, as browsers paint gradients by default.
  - `withAngle(angle: number): AndesGradient`: A copy with another angle.
  - `opaque(): AndesGradient`: A copy with every stop made opaque.
  - `toCss(format?: AndesColorFormat, allowAlpha?: boolean): string`: CSS `linear-gradient()` text with the stop colours in `format`. `hsb` is not CSS, so it writes hex instead: the text always paints as given.
  - `toValue(format?: AndesColorFormat, allowAlpha?: boolean): AndesGradientValue`: The gradient as plain data, stop colours as text in `format` (`hsb` writes hex).
  - `equals(other: AndesGradient | null | undefined): boolean`: Whether both gradients read identically: same angle, positions and visible colours.
  - `toString(): string`
  - `toJSON(): AndesGradientValue`

## Tokens it reads

`--andes-color-angle`, `--andes-color-area-color`, `--andes-color-area-hue`, `--andes-color-area-x`, `--andes-color-area-y`, `--andes-color-background`, `--andes-color-border`, `--andes-color-card`, `--andes-color-card-foreground`, `--andes-color-danger`, `--andes-color-danger-text`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-gradient-position`, `--andes-color-gradient-stop`, `--andes-color-input`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-picker-area-shade`, `--andes-color-picker-area-tint`, `--andes-color-picker-background-fallback`, `--andes-color-picker-border-fallback`, `--andes-color-picker-card-fallback`, `--andes-color-picker-card-foreground-fallback`, `--andes-color-picker-contrast-background`, `--andes-color-picker-contrast-foreground`, `--andes-color-picker-danger-fallback`, `--andes-color-picker-danger-text-fallback`, `--andes-color-picker-focus-ring-fallback`, `--andes-color-picker-foreground-fallback`, `--andes-color-picker-input-fallback`, `--andes-color-picker-muted-fallback`, `--andes-color-picker-muted-foreground-fallback`, `--andes-color-picker-popover-fallback`, `--andes-color-picker-popover-foreground-fallback`, `--andes-color-picker-preset`, `--andes-color-picker-preset-gradient`, `--andes-color-picker-primary-fallback`, `--andes-color-picker-shadow-popover-fallback`, `--andes-color-picker-success-fallback`, `--andes-color-picker-success-text-fallback`, `--andes-color-picker-thumb-border`, `--andes-color-picker-thumb-shadow`, `--andes-color-picker-thumb-shadow-ink`, `--andes-color-picker-width`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-primary`, `--andes-color-slider-color`, `--andes-color-slider-position`, `--andes-color-success`, `--andes-color-success-text`, `--andes-color-warning-hover`, `--andes-control-height-lg`, `--andes-control-height-md`, `--andes-control-height-sm`, `--andes-control-radius-lg`, `--andes-control-radius-md`, `--andes-control-radius-sm`, `--andes-font-family`, `--andes-font-size-md`, `--andes-font-size-sm`, `--andes-font-size-xs`, `--andes-font-weight-semibold`, `--andes-input-number-width`, `--andes-line-height-md`, `--andes-line-height-sm`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-motion-ease-in`, `--andes-motion-ease-out`, `--andes-px-0-25`, `--andes-px-1`, `--andes-px-2`, `--andes-px-3`, `--andes-px-4`, `--andes-radius-full`, `--andes-radius-sm`, `--andes-shadow-popover`, `--andes-shadow-popup`, `--andes-size-0-5`, `--andes-size-0-75`, `--andes-size-1`, `--andes-size-1-25`, `--andes-size-1-5`, `--andes-size-11`, `--andes-size-12`, `--andes-size-14`, `--andes-size-15`, `--andes-size-16`, `--andes-size-2`, `--andes-size-2-5`, `--andes-size-2-75`, `--andes-size-3`, `--andes-size-3-25`, `--andes-size-4`, `--andes-size-40`, `--andes-size-5`, `--andes-size-56`, `--andes-size-6`, `--andes-size-64`, `--andes-size-7`, `--andes-size-8`, `--andes-size-80`, `--andes-size-9`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-swatch-0f172a`, `--andes-swatch-15803d`, `--andes-swatch-16a34a`, `--andes-swatch-2563eb`, `--andes-swatch-64748b`, `--andes-swatch-b91c1c`, `--andes-swatch-black`, `--andes-swatch-dc2626`, `--andes-swatch-e2e8f0`, `--andes-swatch-f1f5f9`, `--andes-swatch-white`, `--andes-text-line-height`, `--andes-z-index-lifted`
