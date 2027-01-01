# hover-card

## Use it for

Previewing a link on hover or focus.

## Not for

Essential content or actions: `andes-popover`. Plain hints: `andes-tooltip`.

## Import

```ts
import { AndesHoverCard, AndesHoverCardContent, AndesHoverCardTrigger } from '@andes-ng/ui';
```

## Example

```html
<andes-hover-card>
  <a href="/people/ana" andesHoverCardTrigger>Ana Torres</a>
  <ng-template andesHoverCardContent>
    <strong>Ana Torres</strong>
    <p>Finance lead. Joined in 2021.</p>
  </ng-template>
</andes-hover-card>
```

## API

### `AndesHoverCard`

Selector: `andes-hover-card`

A preview card that appears when the pointer rests on its trigger or keyboard focus reaches
it, and stays while the pointer is over the card itself.

```html
<andes-hover-card>
  <a andesHoverCardTrigger href="/people/ana">&#64;ana</a>
  <ng-template andesHoverCardContent>
    <strong>Ana Torres</strong>
    <p>Finance lead. Joined in 2021.</p>
  </ng-template>
</andes-hover-card>
```

## What it is, and is not

A hover card is a hint with a body, not a dialog: it has no role, takes no focus when it
opens and traps nothing. The trigger describes itself with it (`aria-describedby`) while it
is open, exactly as a tooltip does, which is why the content should be a preview of the
trigger rather than the only way to do something. Because it can still hold links and
buttons, it follows WCAG 1.4.13: it is dismissible (`Escape`), hoverable (the pointer can
travel to it across an invisible bridge over the gap) and persistent (it stays until the
pointer and focus leave, or it is dismissed).

## Interaction

- Mouse and pen: opens `openDelay` ms after the pointer enters the trigger, closes
  `closeDelay` ms after it has left both the trigger and the card. Pressing inside the card
  (selecting its text) holds it open until the button is released.
- Keyboard: focus that shows a ring opens it after `openDelay`; `Escape` closes it, returning
  focus to the trigger if it was inside the card. `Tab` moves on normally and closes the card.
  To use what is inside it, press `Alt+ArrowDown` on the trigger: the card opens at once and
  focus moves to its first interactive element. `Tab` and `Shift+Tab` then travel through the
  card and leave it for the element after, or back to, the trigger.
- Touch: there is no hover, so a tap on the trigger toggles the card (the first tap does not
  follow a link trigger) and a tap anywhere else closes it.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `side` | input | `AndesOverlaySide` | `'bottom'` | Preferred side of the trigger. Default `'bottom'`. Overridden by `placement`. |
| `align` | input | `AndesOverlayAlign` | `'center'` | Alignment along that side. Default `'center'`. Overridden by `placement`. |
| `placement` | input | `AndesHoverCardPlacement \| null \| undefined` | `null` | Named shorthand for `side` + `align` (`'topLeft'`, `'rightBottom'`, ...). |
| `sideOffset` | input | `number` | `8` | Gap in px between the trigger and the card, measured to the arrow's tip while the arrow is shown. Default `8`. |
| `alignOffset` | input | `number` | `0` | Extra px offset along the alignment axis. Default `0`. |
| `arrow` | input | `boolean` | `false` | Draw an arrow pointing at the trigger. Default `false`. |
| `autoAdjustOverflow` | input | `boolean` | `true` | Flip to the opposite side, and shift along the trigger, when the card would overflow the viewport. Default `true`. |
| `openDelay` | input | `number` | `ANDES_HOVER_CARD_DEFAULT_OPEN_DELAY` | Delay in ms before the card opens after the pointer or focus arrives. Default `600`. |
| `closeDelay` | input | `number` | `ANDES_HOVER_CARD_DEFAULT_CLOSE_DELAY` | Delay in ms before the card closes after the pointer and focus have left. Default `300`. |
| `disabled` | input | `boolean` | `false` | The card never opens, and closes at once if it is open. |
| `open` | two-way | `boolean` | `false` | Whether the card is open. Two-way bindable (`[(open)]`); setting it opens or closes the card from code (never while `disabled`). |
| `width` | input | `string \| number \| null` | `null` | Card width: px as a number, or any CSS length. Default `16rem`. |
| `cardClass` | input | `string \| readonly string[] \| null` | `null` | Extra classes on the card surface, a scoping hook for its CSS custom properties. |
| `content` | input | `TemplateRef<unknown> \| null \| undefined` | `null` | The content as a template, as an alternative to a projected `<ng-template andesHoverCardContent>`, which takes precedence. |

Content slots: `default`

### `AndesHoverCardContent`

Selector: `ng-template[andesHoverCardContent]`

Marks an `<ng-template>` as the content of a hover card:

```html
<andes-hover-card>
  <a andesHoverCardTrigger href="/u/ana">@ana</a>
  <ng-template andesHoverCardContent>
    <strong>Ana Torres</strong>
    <p>Finance lead</p>
  </ng-template>
</andes-hover-card>
```

The template is rendered only while the card is open, inside the card's own surface (which
carries the id the trigger's `aria-describedby` points at), so the surface, its arrow and its
hover bridge always come from one place.

### `AndesHoverCardTrigger`

Selector: `[andesHoverCardTrigger]`

Marks an element as a hover card's trigger: the thing the pointer rests on or keyboard focus
reaches to preview something.

It registers the element as the card's positioning anchor and, while the card is open, adds
the card's id to the element's `aria-describedby` - a hover card is a preview of what the
trigger already is, so it is announced as a description (the same relationship a tooltip
has), not as a dialog the trigger opens. The id is added as a token, so a description the
trigger already has survives.

Keyboard: focus (the kind that shows a ring) opens the card after `openDelay`; `Escape`
closes it; `Alt+ArrowDown` opens it at once and moves focus to its first interactive element
(`Tab` keeps its normal meaning and moves on, past the card). A custom-element trigger
delegates focus and the description to its first focusable descendant.

## Types

```ts
type AndesHoverCardPlacement =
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
```

## Also exported

- `ANDES_HOVER_CARD_DEFAULT_CLOSE_DELAY`: Default delay, in ms, between the pointer or focus leaving and the card closing. It is also the time the pointer has to cross the gap between the trigger and the card.
- `ANDES_HOVER_CARD_DEFAULT_OPEN_DELAY`: Default delay, in ms, between the pointer or focus arriving and the card opening.
- `ANDES_HOVER_CARD_PLACEMENTS`: Every placement name.

## Tokens it reads

`--andes-color-border`, `--andes-color-focus-ring`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-font-family`, `--andes-hover-card-arrow-offset`, `--andes-hover-card-background`, `--andes-hover-card-border-color`, `--andes-hover-card-bridge`, `--andes-hover-card-drift`, `--andes-hover-card-foreground`, `--andes-hover-card-max-width`, `--andes-hover-card-padding`, `--andes-hover-card-radius`, `--andes-hover-card-shadow`, `--andes-hover-card-width`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-motion-ease-in`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-2`, `--andes-px-4`, `--andes-px-5`, `--andes-px-8`, `--andes-px-9`, `--andes-radius-lg`, `--andes-shadow-md`, `--andes-size-4`, `--andes-size-64`, `--andes-size-96`, `--andes-space-4`, `--andes-text-font-size`, `--andes-text-line-height`
