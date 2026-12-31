# carousel: AndesCarousel

### `AndesCarousel`

Selector: `andes-carousel`

A set of slides shown one (or several) at a time, with optional autoplay, dots, arrows,
drag and swipe, keyboard and looping. Follows the carousel pattern for assistive tech: a
labelled region, slides announced as "slide, n of m", a pause control while it plays and
a live region that stays quiet while it rotates.

```html
<andes-carousel autoplay arrows="hover" aria-label="Featured products" [(active)]="stop">
  <andes-carousel-slide>One</andes-carousel-slide>
  <andes-carousel-slide>Two</andes-carousel-slide>
</andes-carousel>
```

**Stops.** `active`, `selectedIndex`, the dots and `goTo()` all speak in *stops*: one per
slide by default, one per page with `slidesToScroll`, and without the ones that would
leave blank space at the ends of a carousel that does not loop (`containScroll`).

**Autoplay.** Every source that can hold it (pointer over it, keyboard focus inside, a
drag, a hidden tab, the carousel scrolled out of view, the user's pause button, reduced
motion) lets go on its own and the timer then restarts from a full delay. Focus that came
from a pointer press does not hold it; keyboard focus does. See `autoplayState`.

**Looping** (`infinite`) with a scrolling effect needs at least `slidesPerView + 2` slides
to be seamless; with fewer, `next()` / `prev()` rewind across the carousel instead. The
slides are repositioned rather than cloned, so assistive technology sees each slide once.

**Browsing a strip.** For a row of cards or tiles that the reader scrolls at their own pace
(native scrolling, optional snapping, fading edges, buttons that appear when there is more
to see) use `andes-carousel-scroller` instead.

**Vertical** carousels need a height: give the host one, or set `slideHeight`.

CSS custom properties (set on the host or an ancestor): `--andes-carousel-duration`,
`--andes-carousel-easing`, `--andes-carousel-release-duration` (coast of `dragFree`),
`--andes-carousel-gap`, `--andes-carousel-peek`, `--andes-carousel-aspect`, and the dots'
`--andes-carousel-dot-color`, `-dot-active-color`, `-dot-hover-color`, `-dot-size`,
`-dot-length`, `-dot-active-length`, `-dot-gap`, `-dot-background`, `-dot-offset`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `effect` | input | `AndesCarouselEffect` | `'scroll'` | How slides change. `fade` always shows one slide and ignores `gap` and `orientation`. Read the effect in use (the `fade` shorthand wins) from `activeEffect()`. |
| `fade` | input | `boolean` | `false` | Shorthand for `effect="fade"`: cross-fade stacked slides in place. |
| `orientation` | input | `AndesCarouselOrientation` | `'horizontal'` | Axis the slides move along. A vertical carousel needs a height (see `slideHeight`). |
| `vertical` | input | `boolean` | `false` | Shorthand for `orientation="vertical"`. |
| `slidesPerView` | input | `AndesCarouselSlidesPerView` | `1` | How many slides show at once; may be fractional to peek at the next one. Also takes a map of the carousel's own minimum width (px) to a count: `{ 0: 1, 600: 2, 960: 3 }`. |
| `slidesToScroll` | input | `number \| "auto"` | `1` | Slides a step moves by: a number, or `'auto'` for as many as are in view. |
| `gap` | input | `string \| number` | `0` | Space between slides: px number or any CSS length. |
| `align` | input | `AndesCarouselAlign` | `'start'` | Which part of the view the selected slide lines up with. |
| `containScroll` | input | `boolean` | `true` | Without looping, keep the slides flush with the ends: stops that would leave blank space are dropped. Turn off to let the first and last slide reach the `align` point. |
| `infinite` | input | `boolean` | `true` | Wrap past the ends. |
| `startIndex` | input | `number` | `0` | Stop shown first, when `active` is not bound to something else. |
| `peek` | input | `string \| number \| null` | `null` | How much of the neighbouring slides shows at the edges: px number or any CSS length. |
| `aspectRatio` | input | `string \| number \| null` | `null` | Keep the viewport at this shape (`16 / 9`, `'4/3'`); slides stretch to fill it. |
| `slideHeight` | input | `string \| number \| null` | `null` | Height of one slide, so a vertical carousel sizes itself (px number or CSS length). |
| `adaptiveHeight` | input | `boolean` | `false` | Let the viewport follow the height of the slides in view (horizontal only). |
| `preload` | input | `number` | `1` | Slides kept rendered on each side of the visible ones (see `andesCarouselLazy`). |
| `speed` | input | `number \| null` | `null` | Length of a change in ms (default 550; or set `--andes-carousel-duration`). |
| `easing` | input | `AndesCarouselEasing \| null` | `null` | Timing curve: a preset name or any CSS easing (or set `--andes-carousel-easing`). |
| `waitForAnimate` | input | `boolean` | `false` | Ignore the arrows, dots, keys and wheel while a change is still moving. |
| `reducedMotion` | input | `AndesCarouselReducedMotion` | `'system'` | `system` honours `prefers-reduced-motion`; `allow` keeps motion regardless. |
| `autoplay` | input | `AutoplayInput` | `false` | Advance on a timer; `true`, or an options object (see `AndesCarouselAutoplayOptions`). |
| `autoplaySpeed` | input | `number` | `3000` | Delay between automatic changes, in ms. |
| `pauseOnHover` | input | `boolean` | `true` | Hold autoplay while the pointer is over the carousel. |
| `pauseOnFocus` | input | `boolean` | `true` | Hold autoplay while keyboard focus is inside the carousel. |
| `stopOnInteraction` | input | `boolean` | `false` | The first interaction (drag, arrows, dots, keys) stops autoplay until `play()`. |
| `autoplayControl` | input | `boolean` | `true` | Show the play / pause button that moving content needs. |
| `draggable` | input | `boolean` | `true` | Change slides by dragging or swiping with a mouse, finger or pen. |
| `dragFree` | input | `boolean` | `false` | Let a drag coast to rest anywhere instead of snapping to a stop. |
| `dragThreshold` | input | `number` | `6` | Movement along the axis, in px, before a press becomes a drag. |
| `skipSnaps` | input | `boolean` | `false` | Let a fast flick pass several stops (by default a drag moves at most one). |
| `wheel` | input | `boolean` | `false` | Change slides with the mouse wheel or a trackpad swipe along the axis. |
| `keyboard` | input | `boolean` | `true` | Arrow keys, Home and End change slides while focus is inside. |
| `dots` | input | `boolean \| AndesCarouselDotsOptions` | `true` | Show the dots; an object adds a `className` to their container. |
| `dotStyle` | input | `AndesCarouselDotStyle` | `'dot'` | `dot` is a circle, `line` a flat bar, `pill` a short bar with a longer active one. |
| `dotSize` | input | `number \| null` | `null` | Thickness of the dot in px (diameter for `dot`); defaults to the style's own. |
| `dotPlacement` | input | `AndesCarouselDotPlacement \| null` | `null` | Edge the dots sit on; default `bottom` (`end` when vertical). |
| `dotPosition` | input | `AndesCarouselDotPosition` | `'inside'` | Over the slides (`inside`) or in their own space (`outside`). |
| `dotTemplate` | input | `TemplateRef<AndesCarouselDotContext> \| null` | `null` | Content of each dot button, in place of the default marker. |
| `dotProgress` | input | `boolean` | `false` | Fill the active dot over `autoplaySpeed` to show when the next change comes. |
| `arrows` | input | `AndesCarouselArrows` | `false` | Previous / next buttons: `true`, `'always'` or `'hover'`. |
| `arrowPlacement` | input | `AndesCarouselArrowPlacement` | `'inside'` | Over the slides (`inside`) or beside them (`outside`). |
| `arrowSize` | input | `AndesCarouselArrowSize` | `'md'` | — |
| `arrowTemplate` | input | `TemplateRef<AndesCarouselArrowContext> \| null` | `null` | Content of each arrow button, in place of the chevron. |
| `hideArrowsOnTouch` | input | `boolean` | `false` | Hide the arrows on touch screens, where swiping does the job. |
| `aria-label` | input | `string \| null` | `null` | Accessible name of the region. |
| `aria-labelledby` | input | `string \| null` | `null` | — |
| `labels` | input | `AndesCarouselLabels \| null` | `null` | Localised strings; unset fields keep their English default. |
| `active` | two-way | `number` | `0` | Selected stop (`[(active)]`): the index of the slide, or page, the carousel is on. |
| `slideChange` | output | `AndesCarouselChange` | — | A change is about to happen; reports the stops involved. |
| `slideChanged` | output | `number` | — | The carousel has finished moving to a new stop; reports it. |
| `dragStarted` | output | `number` | — | A drag began; reports the stop it started from. |
| `dragEnded` | output | `AndesCarouselChange` | — | A drag ended; reports the stop it started from and the one it settles on. |
| `settled` | output | `number` | — | The carousel stopped moving for any reason (a change, or a drag that snapped back). |
| `ready` | output | `void` | — | The slides have been laid out for the first time. |

Content slots: `default`

## Types

```ts
type AndesCarouselAlign = 'start' | 'center' | 'end';

interface AndesCarouselArrowContext {
  readonly $implicit: 'prev' | 'next';
  readonly direction: 'prev' | 'next';
  /** The arrow cannot move any further (start or end of a carousel that does not loop). */
  readonly disabled: boolean;
}

type AndesCarouselArrowPlacement = 'inside' | 'outside';

type AndesCarouselArrowSize = 'sm' | 'md' | 'lg';

type AndesCarouselArrows = boolean | 'hover' | 'always';

interface AndesCarouselChange {
  readonly from: number;
  readonly to: number;
}

interface AndesCarouselDotContext {
  readonly $implicit: number;
  /** 0-based stop this dot selects. */
  readonly index: number;
  readonly active: boolean;
  readonly count: number;
  /** Selects the stop; the wrapping button already does this on click. */
  readonly goTo: () => void;
}

type AndesCarouselDotPlacement = 'top' | 'bottom' | 'start' | 'end';

type AndesCarouselDotPosition = 'inside' | 'outside';

type AndesCarouselDotStyle = 'dot' | 'line' | 'pill';

interface AndesCarouselDotsOptions {
  readonly className?: string;
}

type AndesCarouselEasing =
  | 'smooth'
  | 'out'
  | 'ease'
  | 'ease-in-out'
  | 'linear'
  | 'spring'
  | (string & Record<never, never>);

type AndesCarouselEffect = 'scroll' | 'fade' | 'slide-fade';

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

type AndesCarouselOrientation = 'horizontal' | 'vertical';

type AndesCarouselReducedMotion = 'system' | 'reduce' | 'allow';

type AndesCarouselSlidesPerView =
  number | Readonly<Record<number, number>>;
```
