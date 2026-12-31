## Use it for

A region of fixed height or width that scrolls with slim themed scrollbars: a chat or a log
(`stickToBottom`), a list that loads more (`reachedEnd`), a side navigation that keeps its
place (`restoreKey`) or a horizontal strip.

## Not for

- Ordinary page scrolling, or when native scrollbars are enough: CSS `overflow`.
- Thousands of rows that need virtual rendering: `andes-list` with `virtualScroll`.

## Inputs and outputs for behavior

- `stickToBottom`: starts at the bottom and follows new content until the reader scrolls up.
- `showScrollButton="top" | "bottom"`: a floating button, offered while the reader is away
  from that end. Name it with `scrollButtonLabel`. Vertical axis only.
- `restoreKey`: returns to the saved position, kept in session storage. Use a key that is
  unique in the application.
- `(reachedStart)` and `(reachedEnd)`: once per arrival, on the vertical axis (the horizontal
  one when `orientation="horizontal"`). They stay silent while the content does not overflow,
  so a first page has to be taller than the area.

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
