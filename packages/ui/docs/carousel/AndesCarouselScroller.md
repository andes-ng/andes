# carousel: AndesCarouselScroller

### `AndesCarouselScroller`

Selector: `andes-carousel-scroller`

A row of items that scrolls along its own axis when they overflow, using the browser's
native scrolling and, optionally, scroll snapping. Where `andes-carousel` shows one stage
of slides at a time, this is for a strip of cards, tiles or people that the reader browses
at their own pace.

```html
<andes-carousel-scroller aria-label="Browse features" [gap]="16" [itemWidth]="240">
  <andes-carousel-scroller-item>One</andes-carousel-scroller-item>
  <andes-carousel-scroller-item>Two</andes-carousel-scroller-item>
</andes-carousel-scroller>
```

**Accessible name.** Give the scroller an `aria-label` (or `aria-labelledby`): it is a
labelled carousel region, and a development warning tells you when the name is missing.

**Keyboard.** The scroll container is a tab stop only while the items overflow; arrow
keys then move it (one item at a time with `snap`, otherwise as the browser pans),
Home and End go to the first and last item. While everything fits it leaves the tab
order. The previous and next buttons exist only while the content can move that way,
and focus moves to the scroll container if the button that was pressed goes away.

**Paging.** With `paging` set, a drag with a finger or pen, a horizontal swipe on a
trackpad and Shift plus the wheel move one item (`item`) or one view of items (`view`)
per gesture. A mouse wheel and the scrollbar keep the native behaviour, snapping included.

**Motion.** Changes of position are instant under `prefers-reduced-motion` (see
`reducedMotion`). There is no automatic rotation.

Do not put a carousel inside another one: the nested scroll areas fight over the same
gestures and the nested announcements are hard to follow. Lay related groups out as
separate rows instead.

CSS custom properties (set on the host or an ancestor): `--andes-carousel-gap` (also the
`gap` input), `--andes-carousel-item-width` (also `itemWidth`), `--andes-carousel-fade-size`
(width of the fading edges, default 2rem).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `snap` | input | `boolean` | `true` | Line each item up with the start edge when scrolling comes to rest. |
| `paging` | input | `AndesCarouselScrollerPaging` | `'none'` | How a touch drag, a trackpad swipe and Shift plus the wheel move: `none` leaves the native scrolling alone, `item` moves one item per gesture, `view` one view of items. |
| `loop` | input | `boolean` | `false` | From the last item the next button goes back to the first, and the other way round, for small sets that would otherwise dead-end. The buttons then stay while there is overflow. |
| `fadeEdges` | input | `boolean` | `true` | Fade each edge that has more content behind it. |
| `arrows` | input | `boolean` | `true` | Previous and next buttons, shown only while the content can move that way. |
| `arrowSize` | input | `AndesCarouselArrowSize` | `'md'` | — |
| `gap` | input | `string \| number \| null` | `null` | Space between items: px number or any CSS length (default 1rem). |
| `itemWidth` | input | `string \| number \| null` | `null` | Width of every item: px number or any CSS length; without it items use their content. |
| `reducedMotion` | input | `AndesCarouselReducedMotion` | `'system'` | `system` honours `prefers-reduced-motion`; `allow` keeps smooth scrolling regardless. |
| `aria-label` | input | `string \| null` | `null` | Accessible name of the region. Required: describe what the items are. |
| `aria-labelledby` | input | `string \| null` | `null` | — |
| `labels` | input | `AndesCarouselLabels \| null` | `null` | Localised strings; unset fields keep their English default. |

Content slots: `default`

## Types

```ts
type AndesCarouselArrowSize = 'sm' | 'md' | 'lg';

interface AndesCarouselLabels {
  /** Name of the carousel region when no `aria-label` is given. */
  readonly carousel?: string;
  /** Name of the focusable slide viewport. */
  readonly slides?: string;
  /** Name of each slide: receives the 1-based position and the total. */
  readonly slide?: (position: number, total: number) => string;
  readonly previous?: string;
  readonly next?: string;
  /** Name of the dot that selects a slide. */
  readonly goTo?: (position: number, total: number) => string;
  /** Name of the group of dots. */
  readonly dots?: string;
  readonly pause?: string;
  readonly play?: string;
  /** Name of the group of thumbnails. */
  readonly thumbs?: string;
}

type AndesCarouselReducedMotion = 'system' | 'reduce' | 'allow';

type AndesCarouselScrollerPaging = 'none' | 'item' | 'view';
```
