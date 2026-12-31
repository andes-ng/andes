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
