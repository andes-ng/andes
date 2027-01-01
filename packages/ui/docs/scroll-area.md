# scroll-area

## Use it for

A region of fixed height or width that scrolls with slim themed scrollbars: a chat or a log
(`stickToBottom`), a list that loads more (`reachedEnd`), a side navigation that keeps its
place (`restoreKey`) or a horizontal strip.

## Not for

- Ordinary page scrolling, or when native scrollbars are enough: CSS `overflow`.
- Thousands of rows that need virtual rendering: a virtualized list.

## Import

```ts
import { AndesScrollArea } from '@andes-ng/ui';
```

## Example

```html
<andes-scroll-area
  aria-label="Conversation"
  stickToBottom
  showScrollButton="bottom"
  restoreKey="sections"
  style="height: 16rem"
  (reachedStart)="loadOlder()"
>
  @for (message of messages(); track message.id) {
  <p>{{ message.text }}</p>
  }
</andes-scroll-area>
```

## API

### `AndesScrollArea`

Selector: `andes-scroll-area`

A scrollable region with slim, themed overlay scrollbars.

The content scrolls in a real native scroll container, so wheel, touch, keyboard and
`scrollTo` behave exactly as in the browser (and the container is focusable, so arrow keys
work). The native scrollbars are hidden and replaced by thin bars drawn on top of the content,
which take no layout space, so showing or hiding them never reflows the content.

The bars are pointer aids and are hidden from assistive technology; the thumb can be dragged
(pointer capture) and a press on the track pages towards it. Bars follow the content through
a `ResizeObserver` and mirror in right-to-left layouts.

On the vertical axis it can also follow new content (`stickToBottom`), float a jump button
(`showScrollButton`) and keep its position between visits (`restoreKey`); `reachedStart` and
`reachedEnd` report arrivals at the ends.

`type` decides when they show: `auto` while the content overflows, `always` regardless,
`scroll` while scrolling or hovered, `hover` while the pointer is over the area (`hideDelay`
ms after leaving or after scrolling stops). Give the host a height (or `max-height`) so there
is something to scroll.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | input | `AndesScrollAreaType` | `'auto'` | When the scrollbars show; see the class description. |
| `orientation` | input | `AndesScrollAreaOrientation` | `'vertical'` | Which axes scroll. |
| `hideDelay` | input | `number` | `600` | Milliseconds before `scroll` and `hover` bars hide again. |
| `minThumbSize` | input | `number` | `24` | Smallest thumb length in px, so a long document still leaves something to grab. |
| `stickToBottom` | input | `boolean` | `false` | Start at the bottom and follow new content, as a chat or a log does. A reader who scrolls up is left alone until they return to the bottom. |
| `showScrollButton` | input | `AndesScrollAreaButton \| undefined` | `undefined` | Float a button that jumps to the top or the bottom, offered only while the reader is away from that end. It works on the vertical axis. |
| `scrollButtonLabel` | input | `string \| undefined` | `undefined` | Accessible name of that button; `Scroll to top` or `Scroll to bottom` by default. |
| `restoreKey` | input | `string \| undefined` | `undefined` | Keep the position between visits: an area that comes back with the same key returns to where the reader was. It lasts as long as the browser tab (session storage). |
| `edgeShadow` | input | `boolean` | `false` | Fade a soft shadow in at each edge the content can still scroll towards. |
| `focusable` | input | `boolean` | `true` | Make the scroller a tab stop so keyboard users can scroll it. |
| `aria-label` | input | `string \| undefined` | `undefined` | Accessible name; also gives the scroller `role="region"`. |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `scrollbarClass` | input | `string \| string[]` | `''` | CSS class(es) added to both scrollbars (tracks). |
| `thumbClass` | input | `string \| string[]` | `''` | CSS class(es) added to both thumbs. |
| `viewportClass` | input | `string \| string[]` | `''` | CSS class(es) added to the native scroll container. |
| `contentClass` | input | `string \| string[]` | `''` | CSS class(es) added to the wrapper around the projected content. |
| `scrolled` | output | `AndesScrollPosition` | — | Emits on every scroll with the new position. |
| `reachedEnd` | output | `void` | — | The reader arrived at the end: the bottom, or the inline end when only the horizontal axis scrolls. Load the next page here. It emits once per arrival, never for content that does not overflow. |
| `reachedStart` | output | `void` | — | Like `reachedEnd`, for the top (or the inline start): load older content here. |

Content slots: `default`

## Types

```ts
type AndesScrollAreaButton = 'top' | 'bottom';

type AndesScrollAreaOrientation = 'vertical' | 'horizontal' | 'both';

type AndesScrollAreaType = 'auto' | 'always' | 'scroll' | 'hover';

interface AndesScrollPosition {
  top: number;
  left: number;
  scrollHeight: number;
  scrollWidth: number;
  clientHeight: number;
  clientWidth: number;
  atTop: boolean;
  atBottom: boolean;
  atStart: boolean;
  atEnd: boolean;
}
```

## Tokens it reads

`--andes-color-background`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-font-family`, `--andes-motion-duration-mid`, `--andes-motion-ease-out`, `--andes-px-2`, `--andes-radius-full`, `--andes-scroll-area-corner-bg`, `--andes-scroll-area-focus-ring`, `--andes-scroll-area-size`, `--andes-scroll-area-thumb-color`, `--andes-scroll-area-thumb-hover-color`, `--andes-size-0-5`, `--andes-size-1`, `--andes-size-2-5`, `--andes-size-3`, `--andes-z-index-lifted`, `--andes-z-index-raised`
