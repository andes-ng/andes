# popover: AndesPopover

### `AndesPopover`

Selector: `andes-popover`

Non-modal floating panel anchored to a trigger element.

`AndesPopover` owns the shared `AndesOverlayPrimitive` instance (portal, anchored
positioning, escape/outside-click dismissal, focus-in-without-trapping) and
exposes it to its content-projected parts:

- `[andesPopoverTrigger]` — put on whatever element should open it.
- `<andes-popover-content>` — wraps a free-form panel body. Optional: with only
  the `title`/`content` inputs, a panel is rendered for you.
- `[andesPopoverHeader]`, `[andesPopoverTitle]`, `[andesPopoverDescription]` —
  composable parts for a panel's copy. Title and description register their
  ids, so the panel gets `aria-labelledby`/`aria-describedby` automatically.
- `[andesPopoverClose]` — closes the panel from inside it.

```html
<andes-popover placement="rightTop" title="Details" [content]="body" trigger="hover">
  <button andes-button andesPopoverTrigger>Open</button>
</andes-popover>
<ng-template #body>Rich <strong>content</strong></ng-template>
```

```html
<andes-popover>
  <button andes-button andesPopoverTrigger>Dimensions</button>
  <andes-popover-content>
    <div andesPopoverHeader>
      <h3 andesPopoverTitle>Dimensions</h3>
      <p andesPopoverDescription>Set the dimensions for the layer.</p>
    </div>
    <button type="button" andesPopoverClose>Done</button>
  </andes-popover-content>
</andes-popover>
```

`open` is a `model()`, so it works both uncontrolled (default `false`, driven by
the trigger) and controlled (`[(open)]="visible"` from a parent); `(openChange)`
reports every change the popover makes itself.

Focus: click/context-menu/programmatic opens move focus to the first tabbable
element in the panel (not trapped) and return it to the trigger on close;
hover/focus opens leave focus where it is.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `title` | input | `AndesPopoverContentInput` | `undefined` | Panel header: text, a template or a function returning either. Labels the dialog (`aria-labelledby`). A template receives `let-close` to dismiss the panel. |
| `content` | input | `AndesPopoverContentInput` | `undefined` | Panel body: text, a template or a function returning either. Rendered below the title. |
| `placement` | input | `AndesPopoverPlacement \| undefined` | `undefined` | Single-value shorthand for `side` + `align` (`'bottomLeft'` = `side="bottom" align="start"`). Takes precedence over `side`/`align` when set. |
| `side` | input | `AndesOverlaySide` | `'bottom'` | Side of the trigger the panel prefers to render on. Default `'bottom'`. |
| `align` | input | `AndesOverlayAlign` | `'center'` | Alignment along that side. Default `'center'`. |
| `sideOffset` | input | `number \| undefined` | `undefined` | Distance in px from the trigger to the panel. By default it follows the arrow: with `showArrow` the panel sits the arrow's 8px of height plus 6px of air from the trigger (14px), so the tip never touches it; without an arrow the panel sits 8px away. The air can be set for every panel with the `--andes-popover-gap` custom property (the clear space between the trigger and the arrow tip, or the panel's edge without an arrow); a number here replaces both and is the whole distance to the panel. |
| `alignOffset` | input | `number` | `0` | Extra px offset along the alignment axis. Default `0`. |
| `showArrow` | input | `boolean` | `false` | Renders a small pointer element on the panel, on the anchored side. Default `false`. |
| `arrowPointAtCenter` | input | `boolean` | `false` | Shifts `start`/`end`-aligned panels so the arrow points at the trigger's center rather than near its edge. Only meaningful with `showArrow`. Default `false`. |
| `autoAdjustOverflow` | input | `boolean` | `true` | Flip to the opposite side when the preferred one does not fit in the viewport, and shift along the cross axis to stay on screen. Default `true`. |
| `trigger` | input | `AndesPopoverTriggerAction \| readonly AndesPopoverTriggerAction[]` | `'click'` | What opens the panel: `'click'`, `'hover'`, `'focus'`, `'contextMenu'`, or an array combining several. Default `'click'`. |
| `openDelay` | input | `number` | `ANDES_POPOVER_DEFAULT_HOVER_DELAY` | Hover-trigger delay in ms before opening. Default `100`. |
| `closeDelay` | input | `number` | `ANDES_POPOVER_DEFAULT_HOVER_DELAY` | Hover-trigger delay in ms before closing once the pointer leaves. Default `100`. |
| `disabled` | input | `boolean` | `false` | Never opens while set; closes if already open. Default `false`. |
| `destroyOnHidden` | input | `boolean` | `false` | Destroy template content (`title`/`content`/`description` passed as a `TemplateRef`) on close instead of keeping its view alive for the next open. Default `false`. Projected `<andes-popover-content>` children are created by the consumer's template and always keep their state. |
| `zIndex` | input | `number \| undefined` | `undefined` | Explicit stacking order, overriding the `--andes-z-index-popover` layer. |
| `panelClass` | input | `string \| readonly string[] \| null` | `null` | Extra classes on the overlay pane - the hook for scoping the `--andes-popover-*` custom properties to one instance. |
| `color` | input | `"success" \| "info" \| "warning" \| "danger" \| "primary" \| "secondary" \| (string & {}) \| null \| undefined` | `undefined` | Panel background: a semantic preset (`primary`, `success`, `danger`, ...) or any CSS color. Text follows automatically - the preset's `-foreground` token, or black/white by lightness for a custom color - and the border and arrow match the background. Default: the regular popover surface. |
| `maxHeight` | input | `string \| number \| null \| undefined` | `undefined` | Caps the panel's height and scrolls what lies below the title once the content outgrows it: a number is taken as px, a string as any CSS length (`'50vh'`, `'20rem'`). The title stays pinned and the arrow is never clipped, because only the inner body region scrolls - the surface itself keeps `overflow: visible`. Default: no cap, the panel grows with its content. |
| `width` | input | `string \| number \| null \| undefined` | `undefined` | Panel width: a number is taken as px, a string as any CSS length. Default: fits the content. |
| `maxWidth` | input | `string \| number \| null \| undefined` | `undefined` | Widest the panel may grow before its text wraps: a number is px, a string any CSS length. Default `24rem`, and never wider than the viewport. |
| `container` | input | `AndesPopoverContainer` | `null` | Where the panel is drawn: an element, an `ElementRef`, a CSS selector or a function returning one. The panel then lives inside it (so a theme scope, `dir` or shadow root on that element applies) but is still positioned against the viewport, so the element must not have a `transform` or `filter`. Default: the page-wide overlay layer. |
| `classNames` | input | `AndesPopoverClassNamesInput \| null \| undefined` | `null` | Extra classes for the panel's parts (an object, or a function of the panel's props). |
| `styles` | input | `AndesPopoverStylesInput \| null \| undefined` | `null` | Inline styles for the panel's parts (an object, or a function of the panel's props). |
| `closeOnEscape` | input | `boolean` | `true` | Escape closes the panel. Default `true`. |
| `closeOnOutsideClick` | input | `boolean` | `true` | A press outside the panel and its trigger closes it. Default `true`. |
| `autoFocus` | input | `AndesOverlayAutoFocus` | `'first-tabbable'` | Where focus goes when a click, context-menu or programmatic open draws the panel: the first tabbable element in it (`'first-tabbable'`, default), the panel itself (`'container'`) or nowhere (`'none'`). Hover and focus opens never move focus. |
| `restoreFocus` | input | `boolean` | `true` | Returns focus to the trigger when a click-opened panel closes. Default `true`. |
| `open` | two-way | `boolean` | `false` | Open state. Two-way bindable for controlled usage; uncontrolled otherwise. Its `openChange` output fires whenever the component itself changes the state (trigger, Escape, outside click, confirm/cancel) - not when the parent writes `[open]`. |
| `defaultOpen` | input | `boolean` | `false` | Whether the panel starts open, for one that is not controlled with `open`. Read once, when the panel first renders. |
| `openChangeDetail` | output | `AndesPopoverOpenChange` | — | Fires with the new state and what caused it whenever the user (or `show()`, `close()`, `toggle()`) opens or closes the panel: the counterpart of `openChange`, which only carries the state. Not fired for a change made by writing `open`. |

Content slots: `[andesPopoverTrigger], [andesPopconfirmTrigger]`, `andes-popover-content`

## Types

```ts
type AndesPopoverChangeSource =
  | 'click'
  | 'hover'
  | 'focus'
  | 'contextMenu'
  | 'escape-key'
  | 'outside-click'
  | 'close-button'
  | 'confirm'
  | 'cancel'
  | 'imperative';

type AndesPopoverClassNames = Partial<
  Record<AndesPopoverSemanticPart, string | readonly string[]>
>;

type AndesPopoverClassNamesInput =
  | AndesPopoverClassNames
  | ((info: AndesPopoverSemanticInfo) => AndesPopoverClassNames);

type AndesPopoverContainer =
  | HTMLElement
  | ElementRef<HTMLElement>
  | string
  | (() => HTMLElement | null | undefined)
  | null
  | undefined;

type AndesPopoverContentInput =
  | AndesPopoverRenderable
  | null
  | undefined
  | ((
      context: AndesPopoverTemplateContext,
    ) => AndesPopoverRenderable | null | undefined);

type AndesPopoverMode = 'hover' | 'click';

interface AndesPopoverOpenChange {
  readonly open: boolean;
  readonly source: AndesPopoverChangeSource;
}

type AndesPopoverPlacement =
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

type AndesPopoverRenderable = string | TemplateRef<unknown>;

interface AndesPopoverSemanticInfo {
  readonly props: AndesPopoverSemanticProps;
}

type AndesPopoverSemanticPart =
  'root' | 'arrow' | 'title' | 'body' | 'icon' | 'footer';

interface AndesPopoverSemanticProps {
  /** The `placement` input, or `undefined` when `side` and `align` are used. */
  readonly placement: AndesPopoverPlacement | undefined;
  /** The side the panel prefers, whether it came from `placement` or `side`. */
  readonly side: AndesOverlaySide;
  /** The alignment along that side. */
  readonly align: AndesOverlayAlign;
  /** Whether the arrow is shown. */
  readonly showArrow: boolean;
  /** The `color` input. */
  readonly color: string | null;
  /** Whether the panel is open. */
  readonly open: boolean;
}

type AndesPopoverStyles = Partial<
  Record<
    AndesPopoverSemanticPart,
    Readonly<Record<string, string | number | null | undefined>>
  >
>;

type AndesPopoverStylesInput =
  AndesPopoverStyles | ((info: AndesPopoverSemanticInfo) => AndesPopoverStyles);

interface AndesPopoverTemplateContext {
  /** The popover or popconfirm that renders the template. */
  readonly $implicit: { close(): void };
  /** Closes the panel; the same as `$implicit.close()`. */
  readonly close: () => void;
  /** Whether the panel is a hover preview or has been pinned open by a click. */
  readonly mode: AndesPopoverMode;
}

type AndesPopoverTriggerAction =
  'click' | 'hover' | 'focus' | 'contextMenu';
```
