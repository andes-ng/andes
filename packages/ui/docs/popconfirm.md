# popconfirm

## Use it for

Asking for a quick confirmation next to the control that triggered a small, low-stakes action.

## Not for

- A consequential or irreversible decision that must block the screen: `andes-alert-dialog`.
- Showing information or controls that are not a yes or no question: `andes-popover`.
- Reporting the result after the action ran: `AndesToastService`.

## Import

```ts
import { AndesPopconfirm } from '@andes-ng/ui';
```

## Example

```html
<andes-popconfirm
  title="Archive this project?"
  okText="Archive"
  (confirm)="archive()"
>
  <andes-button variant="outline" andesPopconfirmTrigger>Archive</andes-button>
</andes-popconfirm>
```

## API

### `AndesPopconfirm`

Selector: `andes-popconfirm`

A small confirmation bubble anchored to the element that triggered an action -
lighter than an alert dialog for "are you sure?" checks on reversible or
low-stakes actions.

```html
<andes-popconfirm
  title="Delete the task"
  description="Are you sure to delete this task?"
  okType="danger"
  okText="Delete"
  [onConfirm]="deleteTask"
  (cancelled)="log('kept')"
>
  <button andes-button variant="danger" andesPopconfirmTrigger>Delete</button>
</andes-popconfirm>
```

Shares placement, triggers, arrow, collision handling and `[(open)]` with
`AndesPopover`, with defaults suited to a confirmation: `placement` top, arrow
on, `click` trigger. The panel is a non-modal `alertdialog` labelled by the
title and described by the description; focus starts on Cancel (on OK when
`showCancel` is off), Escape counts as Cancel, and an outside click simply
dismisses it.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `side` | input | `AndesOverlaySide` | `'top'` | Side of the trigger the panel prefers to render on. Default `'top'`. |
| `showArrow` | input | `boolean` | `true` | Renders the pointer on the panel. Default `true`. |
| `title` | input | `AndesPopoverContentInput` | `undefined` | The question: text, a template or a function returning either. Labels the alert dialog. |
| `description` | input | `AndesPopoverContentInput` | `undefined` | Supporting text under the title: text, a template or a function returning either. |
| `icon` | input | `string \| TemplateRef<unknown> \| null \| undefined` | `undefined` | Icon before the text. `undefined` (default) renders the warning icon, a template replaces it, a string is the name of an icon registered with `provideIcons` (any lucide icon), and `null` removes it. |
| `okText` | input | `string` | `'OK'` | OK button label. Default `'OK'`. |
| `cancelText` | input | `string` | `'Cancel'` | Cancel button label. Default `'Cancel'`. |
| `okType` | input | `AndesButtonVariant` | `'primary'` | OK button variant - `'danger'` for destructive actions. Default `'primary'`. |
| `cancelType` | input | `AndesButtonVariant` | `'outline'` | Cancel button variant. Default `'outline'`. |
| `okButtonProps` | input | `AndesPopconfirmButtonProps \| null \| undefined` | `undefined` | Further settings for the OK button (variant, size, colour, `aria-label`, class...). |
| `cancelButtonProps` | input | `AndesPopconfirmButtonProps \| null \| undefined` | `undefined` | Further settings for the Cancel button. |
| `initialFocus` | input | `AndesPopconfirmInitialFocus` | `'cancel'` | Which button gets focus when the popconfirm opens. Cancel by default, the safe answer to a destructive question; `'ok'` for a routine one. |
| `actionsOn` | input | `AndesPopconfirmActionsOn` | `'open'` | When the buttons show. With `[trigger]="['hover', 'click']"` and `actionsOn="click"` the panel previews the question on hover, and a click turns the same panel into the confirmation: the buttons appear, and it stays open when the pointer leaves, until it is answered. Default `'open'`. |
| `okDisabled` | input | `boolean` | `false` | Disables the OK button. Default `false`. |
| `okLoading` | input | `boolean` | `false` | Shows the OK button's loading state. Default `false`. |
| `showCancel` | input | `boolean` | `true` | Renders the Cancel button. Default `true`. |
| `onConfirm` | input | `AndesPopconfirmHandler \| undefined` | `undefined` | Async-aware confirm handler (may return a promise). The `confirm` output still fires first on every OK press. |
| `onCancel` | input | `AndesPopconfirmHandler \| undefined` | `undefined` | Handler for Cancel and Escape (may return a promise, in which case both buttons wait for it and the popconfirm closes when it settles). The `cancelled` output still fires first. |
| `confirm` | output | `void` | — | OK was pressed. |
| `cancelled` | output | `void` | — | Cancel was pressed, or Escape dismissed the popconfirm. |
| `popupClick` | output | `MouseEvent` | — | Any click inside the panel, buttons included. |
| `placement` | input | `AndesPopoverPlacement \| undefined` | `undefined` | Single-value shorthand for `side` + `align` (`'bottomLeft'` = `side="bottom" align="start"`). Takes precedence over `side`/`align` when set. |
| `align` | input | `AndesOverlayAlign` | `'center'` | Alignment along that side. Default `'center'`. |
| `sideOffset` | input | `number \| undefined` | `undefined` | Distance in px from the trigger to the panel. By default it follows the arrow: with `showArrow` the panel sits the arrow's 8px of height plus 6px of air from the trigger (14px), so the tip never touches it; without an arrow the panel sits 8px away. The air can be set for every panel with the `--andes-popover-gap` custom property (the clear space between the trigger and the arrow tip, or the panel's edge without an arrow); a number here replaces both and is the whole distance to the panel. |
| `alignOffset` | input | `number` | `0` | Extra px offset along the alignment axis. Default `0`. |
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

Content slots: `[andesPopconfirmTrigger], [andesPopoverTrigger]`

## Types

```ts
type AndesPopconfirmActionsOn = 'open' | 'click';

interface AndesPopconfirmButtonProps {
  /** Visual variant. */
  readonly variant?: AndesButtonVariant;
  /** Size. Default `'sm'`. */
  readonly size?: AndesButtonSize;
  readonly shape?: AndesButtonShape;
  /** Semantic colour for the variants that take one. */
  readonly color?: AndesButtonColor;
  /** Red, destructive styling. */
  readonly danger?: boolean;
  readonly ghost?: boolean;
  readonly disabled?: boolean;
  readonly loading?: boolean;
  /** Accessible name, when the label alone is not enough. */
  readonly ariaLabel?: string;
  /** Extra classes on the button. */
  readonly class?: string | readonly string[];
}

type AndesPopconfirmHandler = () => unknown;

type AndesPopconfirmInitialFocus = 'cancel' | 'ok';
```

## Tokens it reads

`--andes-color-muted-foreground`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-warning`, `--andes-control-font-size-sm`, `--andes-control-height-sm`, `--andes-control-padding-x-sm`, `--andes-em-1`, `--andes-font-size-md`, `--andes-font-size-sm`, `--andes-font-weight-medium`, `--andes-line-height-sm`, `--andes-popconfirm-icon-color`, `--andes-popover-background`, `--andes-popover-foreground`, `--andes-popover-muted-foreground`, `--andes-size-0-5`, `--andes-size-2`, `--andes-size-3-25`, `--andes-size-5`, `--andes-size-6`, `--andes-space-2`, `--andes-space-3`
