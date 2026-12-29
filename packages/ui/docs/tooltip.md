# tooltip

## Use it for

A short description of a control, shown on hover or focus.

## Not for

- Content with buttons, links or fields: `andes-popover`.
- Information the person needs in order to act: visible HTML text.
- Confirming an action: `andes-popconfirm`.

## Import

```ts
import { AndesTooltip, AndesTooltipContent, AndesTooltipProvider, AndesTooltipTrigger } from '@andes-ng/ui';
```

## Example

```html
<andes-tooltip content="Copy link">
  <andes-button variant="outline" andesTooltipTrigger>Copy</andes-button>
</andes-tooltip>
```

## API

### `AndesTooltip`

Selector: `andes-tooltip`

A hover/focus-triggered hint attached to a trigger element.

Compound API, split into `Tooltip` / `TooltipTrigger` /
`TooltipContent`:

```html
<andes-tooltip content="Delete this project">
  <button andesTooltipTrigger aria-label="Delete">
    <ng-icon name="lucideTrash2" />
  </button>
</andes-tooltip>
```

Rich content uses `AndesTooltipContent` (or a `TemplateRef` passed to
`content`) instead of a string:

```html
<andes-tooltip>
  <button andesTooltipTrigger>Status</button>
  <ng-template andesTooltipContent>
    Last synced <strong>{{ lastSynced() | date: 'short' }}</strong>
  </ng-template>
</andes-tooltip>
```

`AndesTooltip` itself renders no visible DOM for the trigger - it only
projects it (`<ng-content />`) - and owns the overlay content's wrapper, so
that the popup's markup, `role="tooltip"` and `id` (via
`AndesOverlayContentPrimitive`) always come from one place, regardless of
which content style a caller uses. It never receives focus itself
(`autoFocus: 'none'`, `trapFocus: false`, per the `tooltip` overlay preset)
and is announced to assistive tech via `aria-describedby` on the trigger,
wired by `AndesTooltipTrigger` - not `aria-labelledby`, since the tooltip
describes the trigger rather than naming it.

## Styling

The tooltip is portalled into the CDK overlay container, outside the
trigger's DOM, so it is styled through inputs (`color`, `variant`, `maxWidth`,
`tooltipClass`, `classNames`, `styles`) and four CSS custom properties that can
be set on `:root` or on a `tooltipClass` selector: `--andes-tooltip-background`,
`--andes-tooltip-foreground`, `--andes-tooltip-border-color` and
`--andes-tooltip-max-width`. `classNames` and `styles` reach the tooltip's three
parts one by one - `root`, `container` and `arrow` - as objects or as functions
of the tooltip's props.

## Smooth transition

A `unique` group (`andesTooltipProvider`, `provideAndesTooltipConfig`) shows one
tooltip at a time and glides it from trigger to trigger.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `content` | input | `AndesTooltipContentInput` | `''` | Tooltip content: plain text, or a `TemplateRef` for rich content. It is not named `title` because a static `title` attribute would also give the host a native browser tooltip. A projected `<ng-template andesTooltipContent>` takes precedence. With no content at all - `null`, `undefined` or an empty string - the tooltip does not open. A function is called while the tooltip renders, so a signal it reads keeps the content up to date. |
| `placement` | input | `AndesTooltipPlacement \| null \| undefined` | `null` | Named placement shorthand (`top`, `topLeft`, `rightBottom`, ... - all 12). When set, it overrides `side` and `align`. |
| `side` | input | `AndesOverlaySide` | `'top'` | Preferred side of the trigger. Default `'top'`. Overridden by `placement`. |
| `align` | input | `AndesOverlayAlign` | `'center'` | Alignment along that side. Default `'center'`. Overridden by `placement`. |
| `sideOffset` | input | `number` | `6` | Gap in px between the trigger and the tooltip - measured to the arrow's tip while the arrow is shown. Default `6`. |
| `alignOffset` | input | `number` | `0` | Extra px offset along the alignment axis. Default `0`. |
| `arrow` | input | `false \| AndesTooltipArrowConfig` | `{ pointAtCenter: false }` | Whether to draw an arrow pointing at the trigger. `{ pointAtCenter: true }` shifts an edge-aligned tooltip (`topLeft`, ...) so the arrow lands on the trigger's center. The arrow follows the tooltip through flips and shifts. Default `true`. |
| `autoAdjustOverflow` | input | `boolean` | `true` | Flip to the opposite side, and shift along the trigger, when the tooltip would otherwise overflow the viewport. It never moves to the sides perpendicular to the one asked for. Default `true`. |
| `trigger` | input | `AndesTooltipTriggerAction \| readonly AndesTooltipTriggerAction[]` | `ANDES_TOOLTIP_DEFAULT_TRIGGERS` | What opens the tooltip: `'hover'`, `'focus'`, `'click'`, `'contextMenu'`, or an array of them. Default `['hover', 'focus']`. |
| `disabled` | input | `boolean` | `false` | Disables the tooltip entirely: it never opens, and closes immediately if it happened to already be open when this flips to `true`. |
| `openDelay` | input | `number \| undefined` | `undefined` | Hover/focus delay, in ms, before the tooltip opens. Default: the tooltip provider's, else `600`. |
| `closeDelay` | input | `number \| undefined` | `undefined` | Delay, in ms, before the tooltip closes after mouse-leave/blur. Default: the tooltip provider's, else `0`. |
| `instantReopenWindow` | input | `number \| undefined` | `undefined` | Grouping window, in ms, for the cross-tooltip "instant reopen" pattern. Default: the tooltip provider's, else `400`. |
| `disableHoverablePopup` | input | `boolean` | `false` | By default the pointer can move from the trigger onto the tooltip - to read it, select its text or magnify it - without it closing, per WCAG 2.1 SC 1.4.13 "Content on Hover or Focus". With `true`, the tooltip lets the pointer pass straight through and closes as soon as it leaves the trigger. |
| `closeOnClick` | input | `boolean` | `true` | Close a hover/focus tooltip when its trigger is pressed (mouse or pen), and keep it closed until the pointer leaves the trigger. Ignored with a `click` trigger, which toggles instead. Same name and default as Base UI's `closeOnClick`. Default `true`. |
| `open` | two-way | `boolean` | `false` | Whether the tooltip is open. Two-way bindable (`[(open)]`); `openChange` fires whenever user interaction opens or closes it. Setting it opens or closes the tooltip programmatically (never while `disabled`). |
| `defaultOpen` | input | `boolean` | `false` | Whether the tooltip starts open, for one that is not controlled with `open`. Read once, when the tooltip first renders. |
| `openChangeDetail` | output | `AndesTooltipOpenChange` | — | Fires with the new state and what caused it whenever user interaction opens or closes the tooltip - the counterpart of `openChange`, which only carries the state. Not fired for a change made through `open`. |
| `color` | input | `(string & {}) \| AndesTooltipPresetColor \| null` | `null` | Background color: a semantic preset (`primary`, `success`, `danger`, ...) or any CSS color. The text color follows automatically - the preset's `-foreground` token, or black/white by lightness for a custom color - and the arrow always matches. |
| `variant` | input | `AndesTooltipVariant` | `'default'` | The surface: `'default'` is a near-black one with white text (a lifted grey on a dark page); `'light'` follows the theme's popover surface; `'inverse'` renders a dark slate surface with light text in both themes (lifted a step off a dark page so it still reads as a layer). A `color` takes precedence over all of them. Default `'default'`. |
| `maxWidth` | input | `string \| number \| null` | `null` | Max width of the tooltip: px as a number, or any CSS length. Default `250px`. |
| `tooltipClass` | input | `string \| readonly string[] \| null` | `null` | Extra classes on the tooltip element, a scoping hook for the CSS custom properties. |
| `classNames` | input | `AndesTooltipClassNamesInput \| null \| undefined` | `null` | Extra classes for the tooltip's parts (`root`, `container`, `arrow`), as an object or as a function of the tooltip's props. `root` adds to `tooltipClass`. ```ts classNames = { container: 'my-tooltip-box' }; classNames = ({ props }) => ({ container: props.arrow ? 'with-arrow' : 'plain' }); ``` |
| `styles` | input | `AndesTooltipStylesInput \| null \| undefined` | `null` | Inline styles for the tooltip's parts (`root`, `container`, `arrow`), as an object or as a function of the tooltip's props. Properties are spelled the CSS way or in camelCase, and a number means pixels. ```ts styles = { container: { borderRadius: 12, boxShadow: 'inset 0 0 8px #ccc' } }; ``` |
| `zIndex` | input | `number \| null` | `null` | Explicit `z-index` for the tooltip's overlay, overriding the `--andes-z-index-tooltip` token. Relative to other andes-ng overlays, since they all live in the CDK overlay container. |
| `destroyOnHidden` | input | `boolean` | `false` | Destroy the rendered content when the tooltip closes. By default it is kept, detached, and re-attached on the next open, so a component inside rich content keeps its state across openings. |
| `fresh` | input | `boolean` | `false` | Keep kept-alive content updating while the tooltip is closed. By default change detection is paused on hidden content and resumes on the next open. Only meaningful without `destroyOnHidden`. |

Content slots: `default`

### `AndesTooltipContent`

Selector: `ng-template[andesTooltipContent]`

Marks an `<ng-template>` as a tooltip's rich content:

```html
<andes-tooltip>
  <button andesTooltipTrigger>Delete</button>
  <ng-template andesTooltipContent>
    Permanently delete <strong>{{ project.name }}</strong>
  </ng-template>
</andes-tooltip>
```

`AndesTooltip` reads {@link templateRef} and renders it inside its own
overlay wrapper, which is what actually carries `andesOverlayContent`'s
`id`/`role="tooltip"` - the id the trigger's `aria-describedby` points at.
The wrapper markup has to stay under `AndesTooltip`'s control so that id
and styling can never drift from what the trigger claims to describe.

Optional: a plain-text tooltip only needs `<andes-tooltip content="...">`
and no `AndesTooltipContent` at all.

### `AndesTooltipProvider`

Selector: `[andesTooltipProvider]`

Shares defaults, and a "grouping" clock, between the tooltips inside the element it
is put on:

```html
<div andesTooltipProvider unique [openDelay]="300">
  <andes-tooltip content="Cut"><button andesTooltipTrigger>Cut</button></andes-tooltip>
  <andes-tooltip content="Copy"><button andesTooltipTrigger>Copy</button></andes-tooltip>
</div>
```

With `unique`, one tooltip is shown at a time and it glides from trigger to trigger
(a smooth transition). Without it the provider only changes the timing
defaults, and the tooltips inside it share an
"instant reopen" window apart from the rest of the page. A tooltip's own `openDelay`,
`closeDelay` or `instantReopenWindow` still wins.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `unique` | input | `boolean` | `false` | Show one tooltip at a time and glide it between triggers. Default `false`. |
| `openDelay` | input | `number \| undefined` | `undefined` | Default `openDelay`, in ms, for the tooltips inside. |
| `closeDelay` | input | `number \| undefined` | `undefined` | Default `closeDelay`, in ms, for the tooltips inside. |
| `instantReopenWindow` | input | `number \| undefined` | `undefined` | Default `instantReopenWindow`, in ms, for the tooltips inside. |

### `AndesTooltipTrigger`

Selector: `[andesTooltipTrigger]`

Marks an element as a tooltip's trigger. Registers it as the overlay's
positioning anchor and adds the tooltip content's id to its
`aria-describedby` while open - the WAI-ARIA "description" pattern,
distinct from `aria-labelledby`/`aria-haspopup`/`aria-expanded`, which
describe a widget the user *opens* (Popover, Dropdown Menu, Dialog). A
tooltip is not opened; it describes whatever the trigger already is.
`AndesOverlayTriggerPrimitive` (built around that "expanded" contract) is
intentionally not reused here - the two ARIA contracts differ enough that
composing it would mean fighting its defaults (`aria-haspopup`,
`aria-expanded`) rather than reusing them.

The id is added as a token, not written over the attribute, so a trigger's
own `aria-describedby` (a hint paragraph, an error message) survives.

## Custom-element triggers

A custom element that is not itself focusable - `<andes-button>`, whose
host has no box of its own and whose real `<button>` is inside - delegates
to its first focusable descendant: that is what the tooltip anchors to and
what gets `aria-describedby`. Focus is heard through `focusin`/`focusout`,
which bubble up from it.

## Disabled triggers

Browsers do not reliably dispatch pointer events to a disabled form
control, so a tooltip explaining *why* a button is disabled would never
appear. Instead of wrapping such children in an extra `<span>`,
`<andes-tooltip>`'s own host becomes the wrapper: while the target
matches `:disabled`, it gets `pointer-events: none` (so the pointer lands on
the wrapper), the wrapper turns `inline-block` with a `not-allowed` cursor,
and hover/touch/click are handled there instead.

Interaction itself (hover delay, focus, click, context menu, touch
long-press) is `AndesTooltipHoverIntent`'s job; Escape dismissal and the
anchored positioning are the shared `AndesOverlayPrimitive`'s.

## Types

```ts
interface AndesTooltipArrowConfig {
  readonly pointAtCenter: boolean;
}

type AndesTooltipChangeSource =
  | 'hover'
  | 'focus'
  | 'click'
  | 'contextMenu'
  | 'touch'
  | 'press'
  | 'escape-key'
  | 'outside-click'
  | 'disabled'
  | 'imperative';

type AndesTooltipClassNames = Partial<
  Record<AndesTooltipSemanticPart, string | readonly string[]>
>;

type AndesTooltipClassNamesInput =
  | AndesTooltipClassNames
  | ((info: AndesTooltipSemanticInfo) => AndesTooltipClassNames);

type AndesTooltipContentInput =
  | string
  | TemplateRef<unknown>
  | null
  | undefined
  | (() => string | TemplateRef<unknown> | null | undefined);

type AndesTooltipHueColor = (typeof ANDES_TOOLTIP_HUE_COLORS)[number];

interface AndesTooltipOpenChange {
  readonly open: boolean;
  readonly source: AndesTooltipChangeSource;
}

type AndesTooltipPlacement =
  | 'top'
  | 'topLeft'
  | 'topRight'
  | 'bottom'
  | 'bottomLeft'
  | 'bottomRight'
  | 'left'
  | 'leftTop'
  | 'leftBottom'
  | 'right'
  | 'rightTop'
  | 'rightBottom';

type AndesTooltipPresetColor =
  (typeof ANDES_TOOLTIP_PRESET_COLORS)[number] | AndesTooltipHueColor;

interface AndesTooltipSemanticInfo {
  readonly props: AndesTooltipSemanticProps;
}

type AndesTooltipSemanticPart = 'root' | 'container' | 'arrow';

interface AndesTooltipSemanticProps {
  /** The `placement` input, or `null` when `side` and `align` are used. */
  readonly placement: AndesTooltipPlacement | null;
  /** The preferred side, whether it came from `placement` or from `side`. */
  readonly side: AndesOverlaySide;
  /** The alignment along that side, whether it came from `placement` or from `align`. */
  readonly align: AndesOverlayAlign;
  /** Whether the arrow is shown. */
  readonly arrow: boolean;
  /** Whether the arrow points at the trigger's center instead of just inside its edge. */
  readonly pointAtCenter: boolean;
  /** The `color` input. */
  readonly color: string | null;
  /** The `variant` input. */
  readonly variant: string;
  /** Whether the tooltip is open. */
  readonly open: boolean;
}

type AndesTooltipStyles = Partial<
  Record<
    AndesTooltipSemanticPart,
    Readonly<Record<string, string | number | null | undefined>>
  >
>;

type AndesTooltipStylesInput =
  AndesTooltipStyles | ((info: AndesTooltipSemanticInfo) => AndesTooltipStyles);

type AndesTooltipTriggerAction =
  'hover' | 'focus' | 'click' | 'contextMenu';

type AndesTooltipVariant = 'default' | 'light' | 'inverse';
```

## Also exported

- `ANDES_TOOLTIP_CONFIG`: Where a tooltip finds its group's shared defaults: the nearest {@link provideAndesTooltipConfig} or `andesTooltipProvider` above it.
- `ANDES_TOOLTIP_DEFAULT_CLOSE_DELAY`: Default close delay, in ms. `0`: a tooltip is a passive hint, so blur closes it promptly. Leaving with the pointer still waits at least `ANDES_TOOLTIP_HOVERABLE_GRACE` while the tooltip is hoverable (the default), so the pointer can cross onto it.
- `ANDES_TOOLTIP_DEFAULT_INSTANT_REOPEN_WINDOW`: Default "instant reopen" grouping window, in ms: if another `<andes-tooltip>` anywhere on the page closed within this window, the next one to open skips `openDelay` entirely. The window exists for exactly this case - e.g. sweeping across a toolbar of icon buttons should feel instant after the first tooltip opens.
- `ANDES_TOOLTIP_DEFAULT_OPEN_DELAY`: Default open delay, in ms: long enough that a pointer sweeping across the page does not flash hints.
- `ANDES_TOOLTIP_DEFAULT_TRIGGERS`: Default triggers. `focus` is included alongside `hover` so keyboard users get the same hint mouse users do, per the WAI-ARIA tooltip pattern.
- `ANDES_TOOLTIP_HANDOFF_DURATION`: How long, in ms, a `unique` group's tooltip takes to glide to the next trigger.
- `ANDES_TOOLTIP_HUE_COLORS`: Named hues, with fixed fills, for a tooltip that labels rather than themes. A hue is the same in both themes.
- `ANDES_TOOLTIP_LONG_PRESS_DELAY`: How long, in ms, a finger has to rest on a trigger before its tooltip opens - the touch stand-in for hover. Matches the platform long-press threshold closely enough to feel native without fighting it.
- `ANDES_TOOLTIP_PLACEMENTS`: Every placement name, side by side: top, bottom, left, right.
- `ANDES_TOOLTIP_PRESET_COLORS`: Semantic color presets, each backed by an existing `--andes-color-*` / `--andes-color-*-foreground` token pair. For a hue with no andes-ng token, pass any CSS color instead - or one of {@link ANDES_TOOLTIP_HUE_COLORS}.
- `ANDES_TOOLTIP_TOUCH_HIDE_DELAY`: How long, in ms, a long-press-opened tooltip stays up after the finger lifts. There is no "pointer leave" to close it on touch, and closing the instant the finger lifts would hide it before it could be read.
- `provideAndesTooltipConfig`: Shares defaults, and a "grouping" clock, between the tooltips below the place it is provided - the application (`bootstrapApplication`'s `providers`) or one component's `providers`. This is the app-wide place to set the open delay, the skip delay and `unique`.

## Tokens it reads

`--andes-color-border`, `--andes-color-danger`, `--andes-color-danger-foreground`, `--andes-color-foreground`, `--andes-color-info`, `--andes-color-info-foreground`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-primary`, `--andes-color-primary-foreground`, `--andes-color-secondary`, `--andes-color-secondary-foreground`, `--andes-color-success`, `--andes-color-success-foreground`, `--andes-color-warning`, `--andes-color-warning-foreground`, `--andes-duration-fast`, `--andes-ease-in`, `--andes-ease-out`, `--andes-font-family`, `--andes-font-size-sm`, `--andes-px-1`, `--andes-px-16`, `--andes-px-3`, `--andes-px-4`, `--andes-px-6`, `--andes-px-8`, `--andes-px-9`, `--andes-radius-md`, `--andes-size-1-5`, `--andes-size-4`, `--andes-size-7`, `--andes-size-8`, `--andes-space-2`, `--andes-swatch-2f54eb`, `--andes-swatch-black`, `--andes-swatch-black-5`, `--andes-swatch-black-8`, `--andes-swatch-eb2f96`, `--andes-swatch-fa541c`, `--andes-swatch-faad14`, `--andes-swatch-white`, `--andes-text-line-height`, `--andes-tooltip-arrow-offset`, `--andes-tooltip-background`, `--andes-tooltip-border-color`, `--andes-tooltip-container-fg`, `--andes-tooltip-foreground`, `--andes-tooltip-light-shadow-ink`, `--andes-tooltip-max-width`, `--andes-tooltip-shadow`
