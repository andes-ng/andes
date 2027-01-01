# carousel: AndesCarouselThumbs

### `AndesCarouselThumbs`

Selector: `andes-carousel-thumbs`

A strip of thumbnails that stays in step with a carousel showing one slide at a time:
the current slide's thumbnail is marked and scrolled into view, and pressing one goes to
that slide. `items` are image URLs, or anything at all with a `thumbTemplate`.

```html
<andes-carousel #main aria-label="Gallery"> ... </andes-carousel>
<andes-carousel-thumbs [carousel]="main" [items]="photoUrls" />
```

To keep a second *carousel* in step with the first instead, bind both to one model:
`[(active)]="stop"` on each.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `carousel` | input | `AndesCarousel` | `required` | The carousel to follow and drive. |
| `items` | input | `readonly unknown[]` | `[]` | One entry per slide: an image URL, or any value for `thumbTemplate`. |
| `thumbTemplate` | input | `TemplateRef<AndesCarouselThumbContext> \| null` | `null` | Content of each thumbnail, in place of an image. |
| `orientation` | input | `"vertical" \| "horizontal"` | `'horizontal'` | Lay the strip out in a row or in a column. |
| `labels` | input | `AndesCarouselLabels \| null` | `null` | — |

## Types

```ts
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

interface AndesCarouselThumbContext {
  readonly $implicit: unknown;
  readonly index: number;
  readonly active: boolean;
}
```
