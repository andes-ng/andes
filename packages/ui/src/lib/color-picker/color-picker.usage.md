## Use it for

Choosing a color or a gradient, from a swatch that opens a panel with presets and format inputs. `andes-color-picker-panel` shows the same panel inline.

## Not for

- Picking among a few named options that are not arbitrary colors: `andes-radio-group` or `andes-select`.

## Example

```html
<andes-color-picker
  aria-label="Brand color"
  [(value)]="brandColor"
  [presets]="brandPresets"
  showText
/>
```
