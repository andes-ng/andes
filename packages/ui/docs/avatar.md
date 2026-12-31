# avatar

## Use it for

Representing a person or an entity with a picture, falling back to initials or an icon. Avatars can carry a presence badge and be stacked in a group that collapses the extra ones.

## Not for

- A content picture, with or without a full-size preview: `andes-image`.
- A count or an unread dot on another element: `andes-badge`.

## Import

```ts
import { AndesAvatar, AndesAvatarBadge, AndesAvatarFallback, AndesAvatarGroup, AndesAvatarGroupCount, AndesAvatarIcon, AndesAvatarImage } from '@andes-ng/ui';
```

## Example

```html
<andes-avatar-group [max]="{ count: 3 }">
  @for (person of team; track person.id) {
  <andes-avatar>
    <andes-avatar-image [src]="person.photo" [alt]="person.name" />
    <andes-avatar-fallback>{{ person.initials }}</andes-avatar-fallback>
  </andes-avatar>
  }
</andes-avatar-group>
```

## API

### `AndesAvatar`

Selector: `andes-avatar`

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `shape` | input | `AndesAvatarShape \| undefined` | `undefined` | `circular`, `rounded` or `square`. Left unset, the avatar takes its enclosing `AndesAvatarGroup`'s shape, else `circular`. |
| `size` | input | `AndesAvatarSizeInput \| undefined` | `undefined` | A preset step (`xs`-`xl`), a pixel size (`64`), or a responsive map keyed by viewport breakpoint (`{ xs: 'sm', md: 48, xl: 72 }`, mobile-first - see `AndesAvatarResponsiveSize`). Left unset, the avatar takes its enclosing `AndesAvatarGroup`'s size, else `md`. |

Content slots: `default`

### `AndesAvatarBadge`

Selector: `andes-avatar-badge`

Small status dot pinned to a corner of an `AndesAvatar`, the usual
avatar-with-status-dot pattern.

Projected into `AndesAvatar` rather than driven by a `status` input on the
avatar itself, which keeps it consistent with the rest of this library's
slot-based composition (`AndesAvatarImage` / `AndesAvatarFallback` here,
`[slot=icon-start]` / `[slot=icon-end]` on `AndesButton`) and leaves room for
a consumer to project a fully custom indicator instead - a count chip, a
verified tick - without the avatar growing a union type per variant.

Deliberately self-contained rather than projecting the separate `AndesBadge`
component: `AndesBadge` is a count/label chip on its own feature branch and
is not a public export of `@andes-ng/ui` at this point, and a presence dot
has no text content to lay out anyway.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `status` | input | `AndesAvatarStatus` | `'online'` | — |
| `placement` | input | `AndesAvatarBadgePlacement` | `'bottom-end'` | — |
| `label` | input | `string` | `required` | Accessible name for the indicator. Required - a colour-only dot conveys nothing to a screen reader user, and colour alone is also a WCAG 1.4.1 failure, so the name is the non-visual channel. Required rather than defaulted because any default would be an untranslated English string baked into every consuming app; the same reasoning makes `AndesAvatarImage.alt` required. Pass `""` when the surrounding UI already states the presence in text - the host is then marked `aria-hidden` and skipped, rather than announced as an unnamed image. |

Content slots: `default`

### `AndesAvatarFallback`

Selector: `andes-avatar-fallback`

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `delayMs` | input | `number` | `0` | Delay (ms) before the fallback appears while the image is still loading - avoids a flash of initials for a fast-loading image. Does not delay the `error` case: a broken image should fall back immediately. |
| `gap` | input | `number` | `4` | Minimum space (px) kept between the text and each side of the avatar (default `4`). Text wider than the avatar minus twice this is scaled down to fit - so a long name or three-letter initials still read inside an `xs` avatar instead of being clipped at the edges. |

Content slots: `default`

### `AndesAvatarGroup`

Selector: `andes-avatar-group`

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `size` | input | `AndesAvatarSizeInput \| undefined` | `undefined` | Size for every avatar and `+N` chip inside, unless one sets its own. Same values as `AndesAvatar.size`, responsive maps included. |
| `shape` | input | `AndesAvatarShape \| undefined` | `undefined` | Shape for every avatar and `+N` chip inside, unless one sets its own. |
| `max` | input | `AndesAvatarGroupMax \| undefined` | `undefined` | Cap the visible avatars at `max.count` and collapse the rest into a generated `+N` chip whose panel shows who's hidden as faces - photo, else initials, else a person glyph - each named by the avatar's image `alt`, icon `label` or fallback text (as its `aria-label` and the caption on hover/focus). Leave unset to show every avatar - and to keep composing a hand-placed `andes-avatar-group-count` instead, as before; don't combine the two. Set `max` for any group that can grow: without it the stack never wraps or shrinks, so 100 avatars make a row 100 avatars wide. |

Content slots: `default`

### `AndesAvatarGroupCount`

Selector: `andes-avatar-group-count`

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `count` | input | `number` | `required` | Number of avatars hidden past the visible group - rendered as `+count`. |
| `shape` | input | `AndesAvatarShape \| undefined` | `undefined` | Left unset, follows the enclosing `AndesAvatarGroup`, else `circular`. |
| `size` | input | `AndesAvatarSizeInput \| undefined` | `undefined` | Same values as `AndesAvatar.size`. Left unset, follows the enclosing `AndesAvatarGroup`, else `md`. |
| `hiddenNames` | input | `readonly string[]` | `[]` | Names of the avatars this chip stands in for. When non-empty the chip turns into a real focusable trigger that reveals them on hover and on keyboard focus, because a static `+N` is otherwise a dead end for anyone trying to find out WHO is hidden. Left empty (and with no `panelTemplate`) the chip stays exactly what it was: inert, non-focusable text. That keeps a group whose hidden members have no names to show from advertising an empty panel, and keeps this input additive for existing callers. |
| `hiddenFaces` | input | `readonly AndesAvatarFace[]` | `[]` | The hidden avatars as faces: a photo, else initials, else a person glyph, named for assistive technology and in the label floating beside the panel. When non-empty (and there is no `panelTemplate`) the panel is a grid of these faces instead of a list of names - a scrolling grid for many, or one line (`panelLayout="row"`) for a few. `AndesAvatarGroup`'s `max` fills it from the hidden avatars. |
| `overflowLabel` | input | `string` | `''` | Heading rendered above the panel's content, e.g. "Also in this project". Left empty, the names list has no heading, and the faces grid shows `moreLabel` as its heading only when it scrolls. |
| `moreLabel` | input | `string` | `'+{count} more'` | Text for the chip's accessible name, the faces grid's name and the heading of a scrolling faces grid; `{count}` is replaced by the number hidden. Translate it when the app is not English. |
| `panelLayout` | input | `AndesAvatarGroupCountLayout` | `'grid'` | `grid` (default): a wrapping grid, 6-8 faces wide, that scrolls vertically past five rows - fine for any number of faces. `row`: one horizontal line that scrolls sideways and snaps to faces - only for a handful. |
| `opened` | output | `void` | — | Emits each time the panel opens, so a group can refresh `hiddenFaces`. |
| `placement` | input | `AndesAvatarGroupCountPlacement` | `'top'` | — |
| `trigger` | input | `AndesAvatarGroupCountTrigger` | `'hover'` | — |
| `panelTemplate` | input | `TemplateRef<AndesAvatarGroupCountPanelContext> \| undefined` | `undefined` | Custom panel content, replacing the plain list of names - e.g. the hidden people rendered as avatars with links. Receives the names and count (`AndesAvatarGroupCountPanelContext`). With the `hover` trigger the panel is a tooltip, so keep it non-interactive; use `trigger="click"` for links or buttons. |

### `AndesAvatarIcon`

Selector: `andes-avatar-icon`

Icon-only avatar content: a first-class "icon mode" for avatars that
represent a generic/unknown entity rather than a person with a photo.

Deliberately NOT the same thing as putting an icon inside
`AndesAvatarFallback`. A fallback is bound to the image-load state machine:
with no `AndesAvatarImage` sibling the avatar sits at `data-status="loading"`
forever, and a `delayMs` fallback would stay hidden for that whole time -
neither of which is correct for an avatar that never had an image to begin
with. `AndesAvatarIcon` renders unconditionally and carries no state.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | input | `string` | `required` | Accessible name for the icon. Required - same rationale as `AndesAvatarImage.alt`: an icon avatar with no accessible name and no adjacent text is invisible to screen reader users, and silently defaulting to something like "Avatar" would ship untranslated English into every consuming app. Pass `""` when the avatar is genuinely decorative because neighbouring text already identifies the entity - the empty string then marks the host `aria-hidden` so the icon is skipped rather than announced as an unnamed image. |

Content slots: `default`

### `AndesAvatarImage`

Selector: `andes-avatar-image`

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `src` | input | `string` | `required` | Image URL. Required - a broken/empty src should be handled by the fallback. |
| `alt` | input | `string` | `required` | Accessible alt text. Required by design: an avatar image with no `alt` and no visible fallback text is invisible to screen reader users. Pass `""` only when the avatar is truly decorative and adjacent text already identifies the person/entity. |
| `referrerPolicy` | input | `string \| undefined` | `undefined` | — |
| `crossOrigin` | input | `"" \| "anonymous" \| "use-credentials" \| undefined` | `undefined` | CORS mode for the image request. `''` is the same as `'anonymous'`. |
| `srcSet` | input | `string \| undefined` | `undefined` | Candidate sources for different pixel densities/widths (`<img srcset>`). |
| `sizes` | input | `string \| undefined` | `undefined` | Source-size hints for a width-descriptor `srcSet` (`<img sizes>`). |
| `draggable` | input | `boolean \| "true" \| "false" \| undefined` | `undefined` | Whether the image can be dragged. Unset leaves the browser default (which is draggable); `false` suits avatars inside draggable/sortable rows, where dragging the photo would hijack the row's own drag. |
| `loadError` | output | `AndesAvatarImageErrorEvent` | — | The image failed to load. Call `preventFallback()` on the event to keep showing the image rather than the fallback. Not named `error`, which would shadow the native DOM event. |

## Types

```ts
type AndesAvatarBadgePlacement =
  'bottom-end' | 'bottom-start' | 'top-end' | 'top-start';

type AndesAvatarBreakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';

interface AndesAvatarFace {
  /** Who it is. Becomes the face's accessible name and its hover/focus caption. */
  readonly name: string;
  /** Photo URL, when the avatar has one. Drawn over the initials/icon. */
  readonly src?: string;
  /** Initials or short text drawn when there is no photo (or it fails to load). */
  readonly text?: string;
  /** Draw the generic person glyph (no photo, no text, no name to take initials from). */
  readonly icon?: boolean;
  /** Value of the avatar's own `--andes-avatar-background`, if it sets one. */
  readonly background?: string;
  /** Value of the avatar's own `--andes-avatar-foreground`, if it sets one. */
  readonly foreground?: string;
}

type AndesAvatarGroupCountLayout = 'grid' | 'row';

interface AndesAvatarGroupCountPanelContext {
  /** The hidden names (`hiddenNames`), also available as `names`. */
  readonly $implicit: readonly string[];
  readonly names: readonly string[];
  /** The hidden avatars as faces (`hiddenFaces`): name, photo, initials, colors. */
  readonly faces: readonly AndesAvatarFace[];
  /** The `+N` count. */
  readonly count: number;
}

type AndesAvatarGroupCountPlacement = 'top' | 'bottom';

type AndesAvatarGroupCountTrigger = 'hover' | 'focus' | 'click';

interface AndesAvatarGroupMax {
  /** How many avatars stay visible; the rest collapse into a `+N` chip. */
  readonly count: number;
  /** Extra classes for the `+N` chip. */
  readonly class?: string;
  /** Inline styles for the `+N` chip. */
  readonly style?: Readonly<Record<string, string | number>>;
  /**
   * The panel listing who's hidden. On by default; `false` leaves
   * an inert `+N`.
   */
  readonly popover?: boolean | AndesAvatarGroupPopover;
}

interface AndesAvatarGroupPopover {
  /** Default `top`. */
  readonly placement?: AndesAvatarGroupCountPlacement;
  /**
   * Default `hover` (which also opens on keyboard focus and tap); `focus`
   * opens on keyboard focus and tap only; `click` toggles a disclosure.
   */
  readonly trigger?: AndesAvatarGroupCountTrigger;
  /**
   * `grid` (default): the hidden avatars as faces in a wrapping grid, 6-8
   * wide, that scrolls vertically past five rows - fine for hundreds.
   * `row`: one horizontal line that scrolls sideways and snaps to faces -
   * only for a handful.
   */
  readonly layout?: AndesAvatarGroupCountLayout;
  /** Heading above the faces, e.g. "Also in this project". */
  readonly label?: string;
  /**
   * Text for the chip's accessible name, the panel's name and the heading of a
   * scrolling panel; `{count}` becomes the number hidden. Default
   * `"+{count} more"` - translate it for non-English apps.
   */
  readonly moreLabel?: string;
  /**
   * Custom panel content replacing the faces; see
   * `AndesAvatarGroupCount.panelTemplate`.
   */
  readonly template?: TemplateRef<AndesAvatarGroupCountPanelContext>;
}

interface AndesAvatarImageErrorEvent {
  /** The native `<img>` `error` event. */
  readonly event: Event;
  /**
   * Keep rendering the `<img>` (the browser's broken-image/`alt` rendering)
   * instead of switching to `AndesAvatarFallback`. Has to be called
   * synchronously inside the `(loadError)` handler.
   */
  preventFallback(): void;
}

type AndesAvatarResponsiveSize = Partial<
  Record<AndesAvatarBreakpoint, AndesAvatarSizePreset | number>
>;

type AndesAvatarShape = 'circular' | 'rounded' | 'square';

type AndesAvatarSizeInput =
  AndesAvatarSizePreset | number | AndesAvatarResponsiveSize;

type AndesAvatarSizePreset = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

type AndesAvatarStatus = 'online' | 'offline' | 'busy' | 'away';
```

## Tokens it reads

`--andes-avatar-background`, `--andes-avatar-box`, `--andes-avatar-foreground`, `--andes-avatar-group-overlap`, `--andes-avatar-icon-scale`, `--andes-avatar-radius`, `--andes-avatar-ring-color`, `--andes-avatar-shadow`, `--andes-color-background`, `--andes-color-border`, `--andes-color-card`, `--andes-color-danger`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-muted-foreground`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-primary`, `--andes-color-secondary`, `--andes-color-success`, `--andes-color-warning-hover`, `--andes-em-0-125`, `--andes-em-0-75`, `--andes-font-family`, `--andes-font-size-md`, `--andes-font-size-sm`, `--andes-font-size-xl`, `--andes-font-size-xs`, `--andes-font-weight-medium`, `--andes-font-weight-regular`, `--andes-line-height-sm`, `--andes-motion-duration-240ms`, `--andes-motion-duration-280ms`, `--andes-motion-duration-320ms`, `--andes-motion-duration-slow`, `--andes-motion-ease-out-expo`, `--andes-px-1`, `--andes-px-12`, `--andes-px-2`, `--andes-px-4`, `--andes-px-8`, `--andes-radius-full`, `--andes-radius-lg`, `--andes-radius-md`, `--andes-size-0-5`, `--andes-size-1`, `--andes-size-10`, `--andes-size-14`, `--andes-size-2`, `--andes-size-2-5`, `--andes-size-48`, `--andes-size-5`, `--andes-size-56`, `--andes-size-6`, `--andes-size-64`, `--andes-size-8`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-text-line-height`, `--andes-z-index-lifted`, `--andes-z-index-tooltip`
