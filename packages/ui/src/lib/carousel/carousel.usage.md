## Use it for

Showing slides one view at a time with arrows, dots, swipe or autoplay. `andes-carousel-scroller` is a horizontal row of cards the person scrolls through.

## Not for

- Content every person needs to see at once: use CSS grid or flex.
- Switching between named views: `andes-tabs`.
- Moving through pages of records: `andes-pagination`.

## Example

```html
<andes-carousel aria-label="Release notes" arrows="always" dots>
  <andes-carousel-slide label="Reports">
    <p>Exports now run in the background.</p>
  </andes-carousel-slide>
  <andes-carousel-slide label="Search">
    <p>Filter by owner and date in one box.</p>
  </andes-carousel-slide>
</andes-carousel>
```
