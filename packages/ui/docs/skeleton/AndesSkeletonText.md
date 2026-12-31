# skeleton: AndesSkeletonText

### `AndesSkeletonText`

Selector: `andes-skeleton-text`

Lines of text: the paragraph of `andes-skeleton` on its own, for the places where a full
skeleton is too much - a card body, a table cell, a comment. Like every element placeholder it
is decorative; the page's loading status belongs to whatever wraps it.

Each line is 16px high, 16px apart (the paragraph rhythm of `andes-skeleton`). A block of 3 lines or more
ends on a shorter line, like the composite's paragraph.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `lines` | input | `number` | `1` | How many lines. |
| `width` | input | `string \| number \| (string \| number)[] \| undefined` | `undefined` | Line widths (numbers are pixels): an array sets each line in order, a single value sets only the LAST line. |
| `round` | input | `boolean` | `false` | Fully rounded lines. |
| `stagger` | input | `number` | `0` | Starts each line's animation a little after the one above it, so the lines ripple from the top down. A number is the milliseconds between two lines, a bare attribute is 100. |
| `active` | input | `boolean` | `false` | Shimmer animation (ignored under `prefers-reduced-motion: reduce`). |
| `animation` | input | `AndesSkeletonAnimation \| undefined` | `undefined` | Picks the animation by name; `active` is the shorthand for `'shimmer'`. |
| `direction` | input | `AndesSkeletonDirection` | `'horizontal'` | The axis the shimmer travels along: `horizontal` (the default) sweeps in reading direction, `vertical` sweeps from top to bottom. Only the shimmer has a direction. |
| `reverse` | input | `boolean` | `false` | Runs the shimmer the other way: against the reading direction, or from bottom to top. |
| `index` | input | `number` | `0` | Position in a group of placeholders. The animation starts `index` steps after the first one (a step is 100ms, or `--andes-skeleton-stagger`), so a column of placeholders ripples from the top down instead of moving in lockstep. |
| `radius` | input | `AndesSkeletonRadius \| undefined` | `undefined` | Rounds the corners to a step of the radius scale, over the placeholder's own corner. |
| `classNames` | input | `AndesSkeletonElementClassNames \| undefined` | `undefined` | Extra classes for the `root` and `content` parts, as an object or a function of the inputs. |
| `styles` | input | `AndesSkeletonElementStyles \| undefined` | `undefined` | Inline styles for the `root` and `content` parts, as an object or a function of the inputs. |

## Types

```ts
type AndesSkeletonAnimation = 'shimmer' | 'pulse' | 'none';

type AndesSkeletonDirection = 'horizontal' | 'vertical';

type AndesSkeletonElementClassNames = AndesSkeletonSemanticValue<
  Partial<Record<AndesSkeletonElementSlot, string>>,
  AndesSkeletonElementProps
>;

interface AndesSkeletonElementProps {
  active: boolean;
  animation: AndesSkeletonAnimation;
  direction: AndesSkeletonDirection;
  reverse: boolean;
  index: number;
  radius?: AndesSkeletonRadius;
  size?: AndesSkeletonSize | number;
  shape?: string;
  block?: boolean;
  /** `andes-skeleton-text` only. */
  lines?: number;
  round?: boolean;
  /** `andes-skeleton-text` only: milliseconds between two lines, 0 when not staggered. */
  stagger?: number;
}

type AndesSkeletonElementSlot = 'root' | 'content';

type AndesSkeletonElementStyles = AndesSkeletonSemanticValue<
  Partial<Record<AndesSkeletonElementSlot, AndesSkeletonStyle>>,
  AndesSkeletonElementProps
>;

type AndesSkeletonRadius = 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full';

interface AndesSkeletonSemanticInfo<P> {
  props: P;
}

type AndesSkeletonSemanticValue<T, P> =
  T | ((info: AndesSkeletonSemanticInfo<P>) => T);

type AndesSkeletonSize = 'sm' | 'md' | 'lg';

type AndesSkeletonStyle = Record<
  string,
  string | number | null | undefined
>;
```
