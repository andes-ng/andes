# watermark

## Use it for

Repeating a faint text or image over content, or stamping it once (`layout="single"`), to mark it as a draft or confidential, or to show who is viewing it. It deters copying and does not protect the data.

`content` may hold `{name}` placeholders filled from `vars`; pass dates already formatted. The mark is printed and exported to PDF; `[print]="false"` prints the content without it. Under a dark theme set `font.color`, or the default mark is too pale for paper. `tampered` fires after the mark was removed, hidden or restyled and has been put back.

## Not for

- A status label on a record: `andes-tag` or `andes-badge`.
- A warning the person must read: `andes-alert`.
- A fixed corner ribbon on a card: `andes-badge-ribbon`.

## Import

```ts
import { AndesWatermark, AndesWatermarkInherit } from '@andes-ng/ui';
```

## Example

```html
<andes-watermark
  [content]="['Confidential', '{user}']"
  [vars]="{ user: userName }"
  (tampered)="recordTampering()"
>
  <section>Payroll summary</section>
</andes-watermark>
```

## API

### `AndesWatermark`

Selector: `andes-watermark`

Overlays a repeating watermark on its content. The overlay never intercepts the pointer,
so the content underneath stays fully interactive, and it is put back if it is removed or
edited from outside.

```html
<andes-watermark [content]="['Confidential', user.email]">...</andes-watermark>
```

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `content` | input | `string \| readonly string[] \| undefined` | `undefined` | Text to repeat; an array draws several lines. |
| `vars` | input | `Readonly<Record<string, string \| number>> \| undefined` | `undefined` | Values for the `{name}` placeholders of `content`, such as the viewer and the date. Dates are passed already formatted, so the screen decides their format. |
| `image` | input | `string \| undefined` | `undefined` | Image URL to repeat instead of text. |
| `font` | input | `AndesWatermarkFont \| undefined` | `undefined` | — |
| `layout` | input | `AndesWatermarkLayout` | `'repeat'` | `repeat` tiles the mark; `single` stamps it once in the centre. |
| `rotate` | input | `number` | `ANDES_WATERMARK_DEFAULT_ROTATE` | — |
| `gap` | input | `readonly [number, number]` | `ANDES_WATERMARK_DEFAULT_GAP` | Space between marks, `[horizontal, vertical]` in pixels. |
| `offset` | input | `readonly [number, number]` | `[0, 0]` | Shifts the pattern from the top-start corner, `[x, y]` in pixels. |
| `width` | input | `number \| undefined` | `undefined` | — |
| `height` | input | `number \| undefined` | `undefined` | — |
| `zIndex` | input | `number` | `9` | — |
| `print` | input | `boolean` | `true` | The mark goes to paper and exported PDFs too; `false` prints the content without it. The default colour follows the theme: under a dark theme set `font.color` for paper. |
| `inherit` | input | `boolean` | `true` | Lets content rendered outside this element (dialogs, menus) show the same watermark. |
| `fullPage` | input | `boolean` | `false` | Covers the whole viewport instead of just this element. |
| `tampered` | output | `void` | — | The mark was removed, hidden or edited from outside (and has been put back): a chance to record it. Editing the content under the mark, or removing this whole element, is not seen. |

Content slots: `default`

### `AndesWatermarkInherit`

Selector: `[andesWatermarkInherit]`

Paints the watermark of the nearest-published `andes-watermark` onto an element that renders
outside it, such as a dialog or drawer panel (overlays are attached to the page body).

```html
<div andesWatermarkInherit>Dialog content</div>
```

## Types

```ts
interface AndesWatermarkFont {
  /** Size in pixels. Default 16. */
  size?: number | undefined;
  weight?: number | string | undefined;
  /** Any canvas colour. Defaults to the theme foreground at low opacity. */
  color?: string | undefined;
  /** Defaults to the surrounding font. */
  family?: string | undefined;
  style?: 'normal' | 'italic' | 'oblique' | undefined;
}

type AndesWatermarkLayout = 'repeat' | 'single';
```

## Also exported

- `andesWatermarkDataUrl(options: AndesWatermarkOptions, environment: AndesWatermarkEnvironment): Promise<string | null>`: The tile as a data URL, for reuse outside the component.
- `AndesWatermarkService`: Renders watermark tiles on demand, and shares the watermark of an enclosing `andes-watermark` with content that renders outside it (dialogs, drawers, menus).
  - `tile(options: AndesWatermarkOptions, environment?: Partial<AndesWatermarkEnvironment> | undefined): Promise<AndesWatermarkTile | null>`: Resolves to `null` on the server, where there is no canvas.
  - `dataUrl(options: AndesWatermarkOptions, environment?: Partial<AndesWatermarkEnvironment> | undefined): Promise<string | null>`
  - `publish(owner: object, paint: AndesWatermarkPaint): void`: Makes `paint` available to `andesWatermarkInherit` content. The latest publisher wins.
  - `revoke(owner: object): void`
- `andesWatermarkTile(options: AndesWatermarkOptions, environment: AndesWatermarkEnvironment): Promise<AndesWatermarkTile | null>`: Renders the tile. Resolves to `null` when there is nothing to draw or no canvas is available (server rendering). A repeating pattern holds two staggered marks, so rows interleave; a single stamp is just large enough to hold one rotated mark.
