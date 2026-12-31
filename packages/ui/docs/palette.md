# palette

## Use it for

The list of named decorative hues (`ANDES_PALETTE_COLORS`, type `AndesPaletteColor`) accepted by `andes-tag` and `andes-badge`, for telling categories apart. It is data, not something to place in a template.

## Not for

- Letting a person pick a color: `andes-color-picker`.
- Conveying a status such as success or danger: the status colors of `andes-tag`, `andes-badge` or `andes-alert`.

## Example

```ts
import { ANDES_PALETTE_COLORS, AndesPaletteColor } from '@andes-ng/ui';

function categoryColor(index: number): AndesPaletteColor {
  return ANDES_PALETTE_COLORS[index % ANDES_PALETTE_COLORS.length];
}
```

## Also exported

- `ANDES_PALETTE_COLORS`: Named decorative hues shared by Tag, Badge and Badge ribbon - for categorizing (a project label, a department, a product line) where the semantic presets (`success`, `danger`, ...) would wrongly imply a status. Each name resolves to a themed `--_andes-palette-<name>` custom property declared in palette.css, with its own light and dark value.

## Tokens it reads

`--andes-swatch-16a34a`, `--andes-swatch-2563eb`, `--andes-swatch-2f54eb`, `--andes-swatch-d97706`, `--andes-swatch-dc2626`, `--andes-swatch-f59e0b`, `--andes-swatch-fa541c`, `--andes-swatch-faad14`
