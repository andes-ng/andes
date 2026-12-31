# carousel: AndesCarouselScrollerItem

### `AndesCarouselScrollerItem`

Selector: `andes-carousel-scroller-item`

One item of an `andes-carousel-scroller`. Announced as "slide, 2 of 5" and, with `snap`
on, lined up with the start edge of the scroller when it comes to rest.

Items are always in the accessibility tree and in the tab order: unlike a slide of the
stage carousel, nothing is hidden, because every item is reachable by scrolling.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | input | `string \| null` | `null` | Extra description appended to the item's name ("2 of 5: Autumn"). |

Content slots: `default`
