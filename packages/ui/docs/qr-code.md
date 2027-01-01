# qr-code

## Use it for

Showing a link or other text as a code that a camera can scan, with loading, expired or scanned states when the code is time bound.

## Not for

- A link followed on the same device: an HTML `<a href>`.
- Displaying an existing picture: `andes-image`.

## Import

```ts
import { AndesQrCode } from '@andes-ng/ui';
```

## Example

```html
<andes-qr-code
  [value]="paymentUrl"
  [status]="status"
  (refresh)="renewCode()"
  aria-label="Payment code"
/>
```

## API

### `AndesQrCode`

Selector: `andes-qr-code`

A QR code drawn from `value` with no runtime dependency: the encoder lives in
`qr-encoder.ts`. Renders crisp, path-based inline SVG or a canvas, in dark modules on a light
ground by default (what scanners read best, on any page theme), with square, rounded or dot
modules and styled corner patterns. It can carry a centre logo (an image or any template,
raising the error correction level as the logo needs), shows an overlay for the `loading`,
`expired` and `scanned` states of a login or payment flow, and exports PNG or SVG.

- `value` is a string or a list of segments (each encoded in its most compact mode, or in a
  mode you name). A value that cannot be encoded does not throw: the `error` output emits and
  a placeholder takes the code's place, as it does while there is no value.
- `classNames` and `styles` reach each part (`root`, `symbol`, `canvas`, `svg`, `icon`, `mask`,
  `status`, `refresh`) as objects or as functions of `{ props }`.
- Methods: `toSvg()`, `toDataUrl()`, `toBlob()`, `download()`, `copy()`, `canCopy()` and
  `redraw()`. An exported image holds the logo only when it is an `icon` image, or when
  `icon` is passed in the export options.

Accessibility: the symbol is `role="img"` with a name built from `aria-label` (or the
default `QR code: <value>`) and the current status; the refresh control is a real button
outside the image, and status and error changes are announced through a polite live region.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | input | `string \| readonly AndesQrCodeSegment[]` | `''` | The text to encode (a URL, a payment payload...), or a list of segments: each string takes the most compact mode it can, `{ mode, text }` forces one. Empty draws a placeholder. |
| `type` | input | `AndesQrCodeType` | `'svg'` | — |
| `size` | input | `number` | `160` | Side of the graphic in CSS pixels, quiet zone included. |
| `fluid` | input | `boolean` | `false` | Fill the width of the container, up to `size`; the drawing scales without blurring. |
| `color` | input | `string \| undefined` | `undefined` | Module colour: any CSS colour, `var(--token)` included. Default: a dark slate. |
| `bgColor` | input | `string \| undefined` | `undefined` | Colour of the frame, and of the quiet zone too unless `quietZoneColor` is set. |
| `finderColor` | input | `string \| undefined` | `undefined` | Colour of the three corner patterns. Default: the module colour. |
| `quietZoneColor` | input | `string \| undefined` | `undefined` | Colour behind the symbol, quiet zone included. Default: `bgColor`. |
| `shape` | input | `AndesQrModuleShape` | `'square'` | Shape of the data modules. |
| `finderShape` | input | `AndesQrFinderShape` | `'square'` | Shape of the three corner patterns. |
| `bordered` | input | `boolean` | `true` | Draws a border and padding around the symbol. |
| `errorLevel` | input | `AndesQrErrorLevel` | `'M'` | Requested error correction level; a logo or `boostLevel` may raise it. |
| `boostLevel` | input | `boolean` | `true` | Raise the level when it does not make the symbol bigger. |
| `quietZone` | input | `number` | `2` | Empty modules around the symbol, in modules. The specification asks for 4. |
| `mask` | input | `number \| undefined` | `undefined` | Force one of the masks 0-7; left out, the one with the lowest penalty is chosen. |
| `minVersion` | input | `number \| undefined` | `undefined` | Smallest version (1-40) to use; a larger one makes a denser, finer symbol. |
| `icon` | input | `string \| undefined` | `undefined` | URL or data URI of a logo drawn over the centre. |
| `iconTemplate` | input | `TemplateRef<AndesQrCodeIconContext> \| undefined` | `undefined` | Any template drawn over the centre, e.g. a lucide `ng-icon`; sized like `iconSize`. |
| `iconSize` | input | `number \| AndesQrCodeIconSize \| undefined` | `undefined` | Logo size in pixels (a number, or `{ width, height }`). Default: 20 % of `size`. |
| `iconBordered` | input | `boolean` | `true` | Leave a clear margin of one module around the logo. |
| `excavate` | input | `boolean` | `true` | Clear the modules under the logo (default). Off, the logo sits over them. |
| `status` | input | `AndesQrCodeStatus` | `'active'` | — |
| `statusRender` | input | `TemplateRef<AndesQrCodeStatusContext> \| undefined` | `undefined` | Replaces the default content of the status overlay. |
| `labels` | input | `Partial<AndesQrCodeLabels> \| undefined` | `undefined` | — |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `classNames` | input | `AndesQrCodeClassNamesInput \| undefined` | `undefined` | Extra classes per part, as an object or a function of `{ props }`. |
| `styles` | input | `AndesQrCodeStylesInput \| undefined` | `undefined` | Inline styles per part, as an object or a function of `{ props }`. |
| `refresh` | output | `void` | — | Emits when the user activates the refresh control of the `expired` overlay. |
| `encodeError` | output | `AndesQrCodeError` | — | Emits when `value` is set but cannot be turned into a code (too long, or invalid). |

## Types

```ts
type AndesQrCodeClassNames = Partial<
  Record<AndesQrCodePart, string | readonly string[]>
>;

type AndesQrCodeClassNamesInput =
  | AndesQrCodeClassNames
  | ((info: AndesQrCodeStyleInfo) => AndesQrCodeClassNames);

interface AndesQrCodeError {
  readonly reason: AndesQrCodeErrorReason;
  readonly message: string;
}

type AndesQrCodeErrorReason = 'overflow' | 'invalid';

interface AndesQrCodeIconContext {
  readonly $implicit: number;
  readonly width: number;
  readonly height: number;
}

interface AndesQrCodeIconSize {
  readonly width: number;
  readonly height: number;
}

interface AndesQrCodeLabels {
  /** Accessible name prefix, and the whole name when there is no value. */
  readonly qrCode: string;
  readonly loading: string;
  readonly expired: string;
  readonly refresh: string;
  readonly scanned: string;
  /** Shown in place of the code while there is no value. */
  readonly empty: string;
  /** Shown in place of the code when the value cannot be encoded. */
  readonly overflow: string;
}

type AndesQrCodePart =
  'root' | 'symbol' | 'canvas' | 'svg' | 'icon' | 'mask' | 'status' | 'refresh';

type AndesQrCodePartStyle = Readonly<
  Record<string, string | number | null | undefined>
>;

type AndesQrCodeSegment =
  string | { readonly mode: QrMode; readonly text: string };

type AndesQrCodeStatus = 'active' | 'loading' | 'expired' | 'scanned';

interface AndesQrCodeStatusContext {
  readonly $implicit: AndesQrCodeStatus;
  readonly status: AndesQrCodeStatus;
  /** Emits the component's `refresh` output. */
  readonly refresh: () => void;
}

interface AndesQrCodeStyleInfo {
  readonly props: {
    readonly type: 'svg' | 'canvas';
    readonly status: 'active' | 'loading' | 'expired' | 'scanned';
    readonly size: number;
    readonly bordered: boolean;
    readonly shape: AndesQrModuleShape;
    readonly finderShape: AndesQrFinderShape;
    /** The level in use, after the logo and `boostLevel` adjustments; `null` without a code. */
    readonly errorLevel: AndesQrErrorLevel | null;
    readonly hasIcon: boolean;
    readonly hasCode: boolean;
  };
}

type AndesQrCodeStyles = Partial<
  Record<AndesQrCodePart, AndesQrCodePartStyle>
>;

type AndesQrCodeStylesInput =
  AndesQrCodeStyles | ((info: AndesQrCodeStyleInfo) => AndesQrCodeStyles);

type AndesQrCodeType = 'svg' | 'canvas';

type AndesQrErrorLevel = 'L' | 'M' | 'Q' | 'H';

type AndesQrFinderShape = 'square' | 'rounded' | 'circle';

type AndesQrModuleShape = 'square' | 'rounded' | 'dots';
```

## Also exported

- `andesQrCodeStyleObject(style: Readonly<Record<string, string | number | null | undefined>> | undefined): Record<string, string> | null`: Normalises one part's style object for an Angular `[style]` binding: dashed names, numbers turned into pixels (unless the property is unitless) and no empty entries.

## Tokens it reads

`--andes-color-background`, `--andes-color-border`, `--andes-color-card`, `--andes-color-danger-hover`, `--andes-color-foreground`, `--andes-color-primary`, `--andes-color-success`, `--andes-color-success-hover`, `--andes-font-family`, `--andes-font-size-sm`, `--andes-motion-duration-cycle`, `--andes-motion-duration-mid`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-2`, `--andes-qr-code-bg`, `--andes-qr-code-color`, `--andes-qr-code-danger-hover-fallback`, `--andes-qr-code-finder`, `--andes-qr-code-mask-bg`, `--andes-qr-code-padding`, `--andes-qr-code-primary-fallback`, `--andes-qr-code-quiet`, `--andes-qr-code-radius`, `--andes-qr-code-success-fallback`, `--andes-qr-code-success-hover-fallback`, `--andes-radius-lg`, `--andes-radius-sm`, `--andes-size-4`, `--andes-size-5`, `--andes-size-6`, `--andes-space-2`, `--andes-space-3`, `--andes-swatch-0f172a`, `--andes-swatch-15803d`, `--andes-swatch-16a34a`, `--andes-swatch-2563eb`, `--andes-swatch-b91c1c`, `--andes-swatch-white`, `--andes-text-line-height`, `--andes-z-index-lifted`
