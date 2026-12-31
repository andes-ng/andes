# skeleton: AndesSkeleton

### `AndesSkeleton`

Selector: `andes-skeleton`

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `loading` | input | `boolean` | `true` | Shows the placeholder while true; renders the projected content once false. |
| `delay` | input | `number` | `0` | Milliseconds `loading` must last before the placeholder appears; until then the projected content shows as it is. A load that finishes sooner never flashes a placeholder. |
| `minDuration` | input | `number` | `0` | Milliseconds the placeholder stays once it has appeared, even if `loading` ends sooner, so a load that finishes just after the placeholder showed does not blink. |
| `keepContent` | input | `boolean` | `false` | Keeps the projected content in the page, invisible, while the placeholder shows, so the placeholder takes at least the content's room and nothing jumps when it arrives. The content then fades in over the placeholder instead of replacing it. Without it the content is not in the page while loading. |
| `active` | input | `boolean` | `false` | Shimmer animation (ignored under `prefers-reduced-motion: reduce`). |
| `animation` | input | `AndesSkeletonAnimation \| undefined` | `undefined` | Picks the animation by name - `shimmer`, `pulse` or `none` - and wins over `active`, which is the shorthand for `'shimmer'`. Ignored under `prefers-reduced-motion: reduce`. |
| `direction` | input | `AndesSkeletonDirection` | `'horizontal'` | The axis the shimmer travels along: `horizontal` (the default) sweeps in reading direction, left to right and right to left under RTL; `vertical` sweeps from top to bottom in every direction of text. Only the shimmer has a direction. |
| `reverse` | input | `boolean` | `false` | Runs the shimmer the other way: against the reading direction, or from bottom to top. |
| `stagger` | input | `number` | `0` | Starts each bar's animation a little after the one above it, so the shimmer or pulse ripples down the placeholder instead of moving in lockstep. A number is the milliseconds between two bars, a bare attribute is 100; `--andes-skeleton-stagger` tunes the step for a whole subtree. |
| `radius` | input | `AndesSkeletonRadius \| undefined` | `undefined` | Rounds the corners of the title and paragraph bars (and of the single bar of block mode) to a step of the radius scale; it wins over `round`. |
| `avatar` | input | `boolean \| AndesSkeletonAvatarConfig` | `false` | — |
| `title` | input | `boolean \| AndesSkeletonTitleConfig` | `true` | — |
| `paragraph` | input | `boolean \| AndesSkeletonParagraphConfig` | `true` | — |
| `round` | input | `boolean` | `false` | Fully rounded title and paragraph bars. |
| `loadingLabel` | input | `string` | `'Loading…'` | Visually hidden status text announced while the placeholder shows. |
| `loadedLabel` | input | `string` | `''` | Visually hidden status text announced when the placeholder gives way to the content (for example `Profile loaded`). Empty by default: nothing is announced when loading ends. With a label, the status element stays in the page for good, which is what makes screen readers announce the change reliably. |
| `classNames` | input | `AndesSkeletonClassNames \| undefined` | `undefined` | Extra classes for the `root`, `header`, `section`, `avatar`, `title` and `paragraph` parts, as an object or as a function of the current inputs. |
| `styles` | input | `AndesSkeletonStyles \| undefined` | `undefined` | Inline styles for the same parts as `classNames`, as an object or as a function of the current inputs. Numbers are pixels. |
| `shape` | input | `AndesSkeletonShape \| undefined` | `undefined` | — |
| `width` | input | `string \| number \| undefined` | `undefined` | — |
| `height` | input | `string \| number \| undefined` | `undefined` | — |
| `animated` | input | `boolean` | `true` | — |
| `index` | input | `number` | `0` | Block mode only: the bar's place in a group of bars. Its pulse starts `index` steps (100ms, or `--andes-skeleton-stagger`) after the first one, so a column of bars ripples down. |

Content slots: `default`

## Types

```ts
type AndesSkeletonAnimation = 'shimmer' | 'pulse' | 'none';

interface AndesSkeletonAvatarConfig {
  /** A named step of the shared scale (`lg`, 40px, by default) or a number of pixels. */
  size?: AndesSkeletonSize | number;
  shape?: AndesSkeletonAvatarShape;
  /** Shimmers (or, with `false`, stills) the avatar on its own, apart from the other bars. */
  active?: boolean;
}

type AndesSkeletonAvatarShape = 'circle' | 'square';

type AndesSkeletonClassNames = AndesSkeletonSemanticValue<
  Partial<Record<AndesSkeletonSlot, string>>,
  AndesSkeletonProps
>;

type AndesSkeletonDirection = 'horizontal' | 'vertical';

interface AndesSkeletonParagraphConfig {
  rows?: number;
  /**
   * An array sets each row's width in order; a single value sets only the LAST row's width,
   * so the paragraph ends on a shorter line. Numbers are pixels.
   */
  width?: number | string | (number | string)[];
}

interface AndesSkeletonProps {
  loading: boolean;
  active: boolean;
  animation: AndesSkeletonAnimation;
  direction: AndesSkeletonDirection;
  reverse: boolean;
  /** Milliseconds between one bar's animation and the next, 0 when the bars move together. */
  stagger: number;
  radius: AndesSkeletonRadius | undefined;
  round: boolean;
  avatar: boolean | AndesSkeletonAvatarConfig;
  title: boolean | AndesSkeletonTitleConfig;
  paragraph: boolean | AndesSkeletonParagraphConfig;
}

type AndesSkeletonRadius = 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full';

interface AndesSkeletonSemanticInfo<P> {
  props: P;
}

type AndesSkeletonSemanticValue<T, P> =
  T | ((info: AndesSkeletonSemanticInfo<P>) => T);

type AndesSkeletonShape = 'text' | 'circular' | 'rectangular';

type AndesSkeletonSize = 'sm' | 'md' | 'lg';

type AndesSkeletonSlot =
  'root' | 'header' | 'section' | 'avatar' | 'title' | 'paragraph';

type AndesSkeletonStyle = Record<
  string,
  string | number | null | undefined
>;

type AndesSkeletonStyles = AndesSkeletonSemanticValue<
  Partial<Record<AndesSkeletonSlot, AndesSkeletonStyle>>,
  AndesSkeletonProps
>;

interface AndesSkeletonTitleConfig {
  /** Numbers are pixels. */
  width?: number | string;
}
```
