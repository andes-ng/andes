# image

## Use it for

Showing a content picture with loading and fallback states and a full-screen preview with zoom and rotation. `andes-image-group` lets the preview move between several pictures.

## Not for

- A picture that stands for a person or an entity: `andes-avatar`.
- A purely decorative picture: use a plain `img` or a CSS background.
- Rotating slides: `andes-carousel`.

## Import

```ts
import { AndesImage, AndesImageGroup, AndesImagePreview } from '@andes-ng/ui';
```

## Example

```html
<andes-image-group>
  @for (photo of photos; track photo.id) {
  <andes-image
    [src]="photo.thumbnail"
    [previewSrc]="photo.full"
    [alt]="photo.title"
    [width]="160"
  />
  }
</andes-image-group>
```

## API

### `AndesImage`

Selector: `andes-image`

A picture with loading and failure states and an optional full-viewport preview.

It wraps a native `<img>`: `src`, `alt`, `width`/`height`, `loading` (lazy by default),
`srcset`/`sizes` and `crossOrigin` go straight through. While it loads it can show a
`placeholder`; if it fails it swaps in `fallback`, and shows a neutral error box when
that fails too.

With `preview` (on by default) the thumbnail gets a button covering it - a hover label
("Preview", or your own `mask`) - that opens a modal viewer with zoom, rotate, flip,
reset, download and drag-to-pan. Put several images in an `andes-image-group` and the
viewer steps through all of them.

```html
<andes-image src="/photos/harbour.jpg" alt="Harbour at dusk" [width]="240" [height]="160" />
```

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `src` | input | `string \| null \| undefined` | `''` | Image URL. `null` / `undefined` means it has not arrived yet (the placeholder keeps showing); an empty string means there is no image. |
| `alt` | input | `string` | `''` | Alternative text; leave empty for a purely decorative image. |
| `width` | input | `string \| number \| null` | `null` | Box width: a number is px, a string any CSS length. |
| `height` | input | `string \| number \| null` | `null` | Box height: a number is px, a string any CSS length. |
| `fallback` | input | `string \| TemplateRef<unknown> \| null \| undefined` | `null` | Shown instead when `src` fails to load: another URL, or a template drawn in the box (an illustration, a retry button, ...). |
| `placeholder` | input | `AndesImagePlaceholder` | `false` | What to show while loading; see {@link AndesImagePlaceholder}. |
| `placeholderSrc` | input | `string \| null \| undefined` | `null` | Small image shown blurred by `placeholder="blur"` until `src` arrives. |
| `fit` | input | `AndesImageFit` | `'cover'` | How the picture fills its box. |
| `loading` | input | `"lazy" \| "eager"` | `'lazy'` | Native lazy loading; `'eager'` for images above the fold. |
| `decoding` | input | `"auto" \| "async" \| "sync"` | `'async'` | Native `decoding` hint. |
| `srcset` | input | `string \| null \| undefined` | `null` | Native `srcset`. |
| `sizes` | input | `string \| null \| undefined` | `null` | Native `sizes`. |
| `crossOrigin` | input | `"" \| "anonymous" \| "use-credentials" \| null` | `null` | Native `crossorigin`. |
| `referrerPolicy` | input | `ReferrerPolicy \| null` | `null` | Native `referrerpolicy`. |
| `preview` | input | `boolean \| "" \| AndesImagePreviewConfig` | `true` | Opens a viewer on click: `true` (default), `false` to turn it off, or a config object (zoom limits, scrim, toolbar buttons, ...). Inside an `andes-image-group` the group's configuration applies and only `false` keeps this image out of the viewer. |
| `previewSrc` | input | `string \| null \| undefined` | `null` | A larger asset to show in the viewer; the thumbnail loads `src`. |
| `mask` | input | `string \| boolean \| TemplateRef<unknown>` | `true` | The thumbnail's hover label: `true` for the default "Preview" with an eye glyph, a string, a template, or `false` for no visible label (the thumbnail still opens). |
| `maskVariant` | input | `AndesImageMaskVariant` | `'dimmed'` | How the hover cover looks; see {@link AndesImageMaskVariant}. |
| `classNames` | input | `Partial<Record<AndesImagePart, string>> \| null` | `null` | Classes for the parts: `root` (this element), `image`, `mask`, and the viewer's `viewer`, `toolbar`, `viewerImage` and `counter`. Inside a group the group's viewer parts apply. |
| `styles` | input | `Partial<Record<AndesImagePart, Record<string, string \| number>>> \| null` | `null` | Inline styles for the same parts, as `{ image: { filter: 'grayscale(1)' } }`. |
| `labels` | input | `AndesImageLabels \| null` | `null` | Localised strings; unset fields keep their English default. |
| `previewOpen` | two-way | `boolean` | `false` | Whether this image's own viewer is open (`[(previewOpen)]`). Unused inside a group. |
| `loaded` | output | `Event` | — | The thumbnail loaded. |
| `errored` | output | `Event` | — | The thumbnail (or its fallback) failed to load. |
| `previewTransformChange` | output | `AndesImageTransformEvent` | — | The viewer's pan / zoom / rotate / flip changed. Unused inside a group. |

### `AndesImageGroup`

Selector: `andes-image-group`

Collects the `andes-image` elements inside it so one viewer can step through all of them.

Clicking any thumbnail opens the viewer on that image; previous / next buttons, the
arrow keys, `PageUp` / `PageDown`, `Home` and `End` move between them, with a
"2 / 5" counter. Images are ordered as they appear in the document, and an image
with `[preview]="false"` (or one that failed to load) is left out.

```html
<andes-image-group [preview]="{ loop: true }">
  <andes-image src="/a.jpg" alt="First" [width]="120" [height]="80" />
  <andes-image src="/b.jpg" alt="Second" [width]="120" [height]="80" />
</andes-image-group>
```

The group has no box of its own (`display: contents`): lay the thumbnails out around it.

With `items` the viewer browses that list instead of the thumbnails: one cover image can
open a whole album, and pictures that have no thumbnail on the page still appear in the
viewer. A thumbnail then opens the item with its own preview URL, or the first one.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `preview` | input | `boolean \| "" \| AndesImagePreviewConfig` | `true` | Viewer configuration shared by every image in the group, or `false` to turn previews off for all of them. A bare `preview` attribute means the defaults. |
| `labels` | input | `AndesImageLabels \| null` | `null` | Localised strings for the thumbnails' labels and the viewer. |
| `items` | input | `readonly AndesImagePreviewSource[] \| null` | `null` | The images the viewer browses, when they are not (all) on the page as thumbnails: bare URLs or items with their own `alt`, `fallback` and download `name`. |
| `classNames` | input | `Partial<Record<AndesImagePart, string>> \| null` | `null` | Classes for the shared viewer's parts (`viewer`, `toolbar`, `viewerImage`, `counter`). |
| `styles` | input | `Partial<Record<AndesImagePart, Record<string, string \| number>>> \| null` | `null` | Inline styles for the same parts. |
| `open` | two-way | `boolean` | `false` | Whether the viewer is open (`[(open)]`). |
| `current` | two-way | `number` | `0` | 0-based index of the shown image (`[(current)]`). |
| `transformChange` | output | `AndesImageTransformEvent` | — | The viewer's pan / zoom / rotate / flip changed. |
| `closed` | output | `AndesOverlayCloseReason` | — | The viewer closed; `reason` says how. |

Content slots: `default`

### `AndesImagePreview`

Selector: `andes-image-preview`

The full-viewport image viewer behind `andes-image` and `andes-image-group`.

It renders nothing in place: when `open` turns true it shows a modal overlay (focus is
trapped and returned, Escape closes, the page behind is inert) with the image centred, a
toolbar (zoom, rotate, flip, reset, download), a close button and, for more than one
item, previous/next buttons with a "2 / 5" counter.

Use it directly to preview images that have no thumbnail on the page:

```html
<andes-image-preview [items]="photos" [(open)]="open" [(current)]="index" />
```

Keyboard (when `keyboard` is on): `+` / `-` zoom, `0` reset, `R` / `Shift+R` rotate,
`H` / `V` flip, `PageUp` / `PageDown` previous / next, `Home` / `End` first / last, and
the arrow keys step through items - or pan, while the image is zoomed.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `items` | input | `readonly AndesImagePreviewItem[]` | `[]` | The images to browse. |
| `open` | two-way | `boolean` | `false` | Whether the viewer is open (`[(open)]`). |
| `current` | two-way | `number` | `0` | 0-based index of the shown item (`[(current)]`). |
| `config` | input | `AndesImagePreviewConfig \| null` | `null` | Behaviour of the viewer; see {@link AndesImagePreviewConfig}. |
| `labels` | input | `AndesImageLabels \| null` | `null` | Localised strings; unset fields keep their English default. |
| `classNames` | input | `Partial<Record<AndesImagePart, string>> \| null` | `null` | Classes for the viewer's parts (`viewer`, `toolbar`, `viewerImage`, `counter`). |
| `styles` | input | `Partial<Record<AndesImagePart, Record<string, string \| number>>> \| null` | `null` | Inline styles for the same parts. |
| `origin` | input | `HTMLElement \| null` | `null` | The element the viewer grows out of when it opens and shrinks back into when it closes, usually the thumbnail. Without one, the viewer zooms from the centre of the screen. |
| `transformChange` | output | `AndesImageTransformEvent` | — | The transform changed; `action` says why. |
| `opened` | output | `void` | — | The viewer finished opening. |
| `closed` | output | `AndesOverlayCloseReason` | — | The viewer closed (after its exit animation); `reason` says how. |

## Types

```ts
interface AndesImageCountContext {
  /** 1-based position of the shown image. */
  readonly $implicit: number;
  readonly current: number;
  readonly total: number;
}

interface AndesImageExtraActionsContext {
  readonly $implicit: AndesImagePreviewItem;
  readonly item: AndesImagePreviewItem;
  /** 0-based index of the shown image. */
  readonly index: number;
  readonly total: number;
  readonly transform: AndesImageTransform;
  /** Closes the preview. */
  readonly close: () => void;
}

type AndesImageFit =
  'fill' | 'contain' | 'cover' | 'none' | 'scale-down';

interface AndesImageLabels {
  /** Thumbnail mask text and the name of the thumbnail's preview button. */
  readonly preview?: string;
  /** Accessible name of the preview dialog when the image has no `alt`. */
  readonly dialog?: string;
  readonly close?: string;
  readonly zoomIn?: string;
  readonly zoomOut?: string;
  readonly rotateLeft?: string;
  readonly rotateRight?: string;
  readonly flipX?: string;
  readonly flipY?: string;
  readonly reset?: string;
  readonly download?: string;
  readonly previous?: string;
  readonly next?: string;
  /** Accessible name of the group of toolbar buttons. */
  readonly toolbar?: string;
  /** Shown in the preview when the image cannot be loaded. */
  readonly loadError?: string;
  /** Accessible name of the loading progress bar of a `placeholder` with a percent. */
  readonly loading?: string;
  /** Accessible name of the zoom ratio shown in the toolbar. */
  readonly zoomRatio?: string;
  /** Screen-reader announcement on stepping: receives the 1-based position and total. */
  readonly position?: (current: number, total: number) => string;
}

type AndesImageMaskVariant = 'dimmed' | 'blur' | 'none';

type AndesImagePart =
  'root' | 'image' | 'mask' | 'viewer' | 'toolbar' | 'viewerImage' | 'counter';

type AndesImagePlaceholder =
  | boolean
  | 'skeleton'
  | 'blur'
  | AndesImageProgressPlaceholder
  | TemplateRef<unknown>;

type AndesImagePreviewAction =
  | 'zoomOut'
  | 'zoomIn'
  | 'rotateLeft'
  | 'rotateRight'
  | 'flipX'
  | 'flipY'
  | 'reset'
  | 'download';

interface AndesImagePreviewActions {
  zoomIn(): void;
  zoomOut(): void;
  rotateLeft(): void;
  rotateRight(): void;
  flipX(): void;
  flipY(): void;
  reset(): void;
  /** Saves the shown image as it is stored (not as it is rotated or flipped). */
  download(): Promise<void>;
  previous(): void;
  next(): void;
  /** Shows the item at a 0-based index. */
  goTo(index: number): void;
  close(): void;
}

interface AndesImagePreviewConfig {
  /** Each zoom step multiplies the scale by `1 + scaleStep`. Default `0.5`. */
  readonly scaleStep?: number;
  /** Smallest zoom factor; 1 is "fit". Default `1`. */
  readonly minScale?: number;
  /** Largest zoom factor. Default `50`. */
  readonly maxScale?: number;
  /** Pan the zoomed image by dragging (or with the arrow keys). Default `true`. */
  readonly movable?: boolean;
  /** Zoom with the mouse wheel / trackpad pinch. Default `true`. */
  readonly wheel?: boolean;
  /** Keyboard shortcuts (zoom, rotate, flip, navigate). Default `true`. */
  readonly keyboard?: boolean;
  /** Escape closes the preview. Default `true`. */
  readonly closeOnEscape?: boolean;
  /**
   * The scrim behind the preview: `false` removes it, an object tunes it.
   * Default `true`.
   */
  readonly scrim?: boolean | AndesImagePreviewScrim;
  /** Wrap from the last image to the first and back, in a group. Default `false`. */
  readonly loop?: boolean;
  /** Which toolbar buttons to show, in order. Default: all of them. */
  readonly actions?: readonly AndesImagePreviewAction[];
  /** Extra toolbar content rendered after the built-in buttons. */
  readonly extraActions?: TemplateRef<AndesImageExtraActionsContext> | null;
  /** Replaces the "2 / 5" counter. */
  readonly countTemplate?: TemplateRef<AndesImageCountContext> | null;
  /**
   * Replaces the toolbar's content; it receives the actions, the shown item, its index and
   * transform, and the built-in buttons as `defaultToolbar`.
   */
  readonly toolbarTemplate?: TemplateRef<AndesImageToolbarContext> | null;
  /** Replaces the previewed `<img>` (a video, a canvas, ...); the transform still applies. */
  readonly imageTemplate?: TemplateRef<AndesImageRenderContext> | null;
  /** Show the zoom ratio ("150%") between the zoom buttons. Default `true`. */
  readonly zoomRatio?: boolean;
}

interface AndesImagePreviewItem {
  /** Full-size source. */
  readonly src: string;
  /** Alternative text; announced when the preview opens or steps. */
  readonly alt?: string;
  /** Tried once if `src` fails to load. */
  readonly fallback?: string;
  /** File name used by the download action; defaults to the last URL segment. */
  readonly name?: string;
  /** Forwarded to the previewed `<img>`. */
  readonly crossOrigin?: 'anonymous' | 'use-credentials' | '' | null;
}

interface AndesImagePreviewScrim {
  /** Blur the page behind the scrim. Default `false`. */
  readonly blur?: boolean;
  /** A click on the empty area around the image closes the preview. Default `true`. */
  readonly closable?: boolean;
}

type AndesImagePreviewSource = string | AndesImagePreviewItem;

interface AndesImageProgressPlaceholder {
  readonly progress: true | { readonly percent: number };
}

interface AndesImageRenderContext {
  readonly $implicit: AndesImagePreviewItem;
  readonly item: AndesImagePreviewItem;
  readonly index: number;
  readonly total: number;
  readonly transform: AndesImageTransform;
}

interface AndesImageToolbarContext {
  readonly $implicit: AndesImagePreviewActions;
  readonly actions: AndesImagePreviewActions;
  readonly item: AndesImagePreviewItem;
  /** 0-based index of the shown image. */
  readonly index: number;
  readonly total: number;
  readonly transform: AndesImageTransform;
  /** The shown `<img>` (null with an `imageTemplate`), to draw it onto a canvas. */
  readonly image: HTMLImageElement | null;
  /** Whether a built-in action is disabled right now (zoom at a limit, reset at rest). */
  readonly disabled: (action: AndesImagePreviewAction) => boolean;
  /** The built-in buttons, as a template to place inside the custom toolbar. */
  readonly defaultToolbar: TemplateRef<unknown>;
}

interface AndesImageTransform {
  /** Horizontal pan, in px. */
  readonly x: number;
  /** Vertical pan, in px. */
  readonly y: number;
  /** Cumulative rotation in degrees (multiples of 90; clockwise is positive). */
  readonly rotate: number;
  /** Zoom factor; 1 fits the image to the viewport. */
  readonly scale: number;
  /** Mirrored left-to-right on screen. */
  readonly flipX: boolean;
  /** Mirrored top-to-bottom on screen. */
  readonly flipY: boolean;
}

type AndesImageTransformAction =
  | AndesImagePreviewAction
  | 'wheel'
  | 'doubleClick'
  | 'keyboard'
  | 'move'
  | 'navigate';

interface AndesImageTransformEvent {
  readonly transform: AndesImageTransform;
  readonly action: AndesImageTransformAction;
}
```

## Also exported

- `ANDES_IMAGE_LABELS`: English defaults for {@link AndesImageLabels}.
- `ANDES_IMAGE_PREVIEW_ACTIONS`: Every default toolbar action, in the order the toolbar lays them out.
- `ANDES_IMAGE_PREVIEW_BACKDROP_CLASS`: Class on the scrim; `image-preview.css` retimes its fade and adds the blur variant.
- `andesDrawTransformedImage(image: HTMLImageElement, transform: AndesImageTransform): HTMLCanvasElement | null`: Draws `image` rotated and mirrored the way `transform` shows it onto a new canvas, at the image's natural size; pan and zoom only change the view and are left out. Use it to save what the viewer shows (`canvas.toBlob(...)`). Returns `null` before the image has loaded or where there is no 2D canvas.

## Tokens it reads

`--andes-color-background`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-ghost`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-overlay`, `--andes-color-primary`, `--andes-color-primary-foreground`, `--andes-font-family`, `--andes-font-size-2xl`, `--andes-font-size-lg`, `--andes-font-size-md`, `--andes-font-size-xl`, `--andes-image-background-fallback`, `--andes-image-focus-ring-fallback`, `--andes-image-foreground-fallback`, `--andes-image-muted-fallback`, `--andes-image-muted-foreground-fallback`, `--andes-image-overlay-fallback`, `--andes-image-preview-control-background`, `--andes-image-preview-control-background-hover`, `--andes-image-preview-control-color`, `--andes-image-preview-control-color-disabled`, `--andes-image-preview-control-color-hover`, `--andes-image-preview-control-size`, `--andes-image-preview-duration`, `--andes-image-preview-ease`, `--andes-image-preview-exit-duration`, `--andes-image-preview-origin`, `--andes-image-primary-foreground-fallback`, `--andes-image-radius`, `--andes-image-wash-blue`, `--andes-image-wash-blue-fallback`, `--andes-image-wash-cyan`, `--andes-image-wash-lilac`, `--andes-image-wash-lilac-fallback`, `--andes-motion-duration-1800ms`, `--andes-motion-duration-250ms`, `--andes-motion-duration-4000ms`, `--andes-motion-duration-cycle`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-motion-duration-slow`, `--andes-motion-duration-slower`, `--andes-motion-ease-in-out-circ`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-14`, `--andes-px-2`, `--andes-px-3`, `--andes-px-4`, `--andes-radius-full`, `--andes-radius-md`, `--andes-size-0-75`, `--andes-size-1-5`, `--andes-size-10`, `--andes-size-12`, `--andes-size-16`, `--andes-size-18`, `--andes-size-3`, `--andes-size-3-25`, `--andes-size-3-5`, `--andes-size-30`, `--andes-size-7`, `--andes-size-9`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-space-5`, `--andes-swatch-0f172a`, `--andes-swatch-15-23-42-45`, `--andes-swatch-2563eb`, `--andes-swatch-4aa3ff`, `--andes-swatch-5f6f86`, `--andes-swatch-d68cf0`, `--andes-swatch-f1f5f9`, `--andes-swatch-white`, `--andes-text-font-size`, `--andes-text-line-height`
