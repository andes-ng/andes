# carousel

## Use it for

Showing slides one view at a time with arrows, dots, swipe or autoplay. `andes-carousel-scroller` is a horizontal row of cards the person scrolls through.

## Not for

- Content every person needs to see at once: use CSS grid or flex.
- Switching between named views: `andes-tabs`.
- Moving through pages of records: `andes-pagination`.

## Import

```ts
import { AndesCarousel, AndesCarouselLazy, AndesCarouselScroller, AndesCarouselScrollerItem, AndesCarouselSlide, AndesCarouselThumbs } from '@andes-ng/ui';
```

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

## Parts

Read the page of each part you write.

| Part | Selector |
| --- | --- |
| [`AndesCarousel`](carousel/AndesCarousel.md) | `andes-carousel` |
| [`AndesCarouselLazy`](carousel/AndesCarouselLazy.md) | `ng-template[andesCarouselLazy]` |
| [`AndesCarouselScroller`](carousel/AndesCarouselScroller.md) | `andes-carousel-scroller` |
| [`AndesCarouselScrollerItem`](carousel/AndesCarouselScrollerItem.md) | `andes-carousel-scroller-item` |
| [`AndesCarouselSlide`](carousel/AndesCarouselSlide.md) | `andes-carousel-slide` |
| [`AndesCarouselThumbs`](carousel/AndesCarouselThumbs.md) | `andes-carousel-thumbs` |

## Also exported

- `ANDES_CAROUSEL_LABELS`: English defaults for {@link AndesCarouselLabels}.

## Tokens it reads

`--andes-carousel-aspect`, `--andes-carousel-background-fallback`, `--andes-carousel-border-fallback`, `--andes-carousel-count`, `--andes-carousel-dir`, `--andes-carousel-dot-active-color`, `--andes-carousel-dot-active-length`, `--andes-carousel-dot-background`, `--andes-carousel-dot-color`, `--andes-carousel-dot-gap`, `--andes-carousel-dot-hover-color`, `--andes-carousel-dot-length`, `--andes-carousel-dot-offset`, `--andes-carousel-dot-size`, `--andes-carousel-duration`, `--andes-carousel-easing`, `--andes-carousel-fade-end`, `--andes-carousel-fade-size`, `--andes-carousel-fade-start`, `--andes-carousel-focus-ring-fallback`, `--andes-carousel-foreground-fallback`, `--andes-carousel-gap`, `--andes-carousel-height`, `--andes-carousel-index`, `--andes-carousel-item-width`, `--andes-carousel-mask-opaque`, `--andes-carousel-muted-fallback`, `--andes-carousel-overlay-fallback`, `--andes-carousel-peek`, `--andes-carousel-per-view`, `--andes-carousel-position`, `--andes-carousel-primary-fallback`, `--andes-carousel-primary-foreground-fallback`, `--andes-carousel-progress-duration`, `--andes-carousel-release-duration`, `--andes-carousel-shift`, `--andes-carousel-speed`, `--andes-carousel-thumb-gap`, `--andes-carousel-thumb-width`, `--andes-carousel-window-start`, `--andes-color-background`, `--andes-color-border`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-muted`, `--andes-color-overlay`, `--andes-color-primary`, `--andes-color-primary-foreground`, `--andes-control-height-lg`, `--andes-control-height-md`, `--andes-control-height-sm`, `--andes-em-1`, `--andes-font-family`, `--andes-font-size-xs`, `--andes-motion-duration-250ms`, `--andes-motion-duration-3000ms`, `--andes-motion-duration-550ms`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-motion-duration-slower`, `--andes-motion-ease-standard`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-full`, `--andes-radius-md`, `--andes-size-0-75`, `--andes-size-1-5`, `--andes-size-18`, `--andes-size-3-5`, `--andes-size-4-5`, `--andes-size-5-5`, `--andes-size-8`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-swatch-0f172a`, `--andes-swatch-15-23-42-45`, `--andes-swatch-2563eb`, `--andes-swatch-black`, `--andes-swatch-e2e8f0`, `--andes-swatch-f1f5f9`, `--andes-swatch-white`, `--andes-text-font-size`, `--andes-text-line-height`, `--andes-z-index-lifted`, `--andes-z-index-raised`
