# skeleton: AndesSkeletonButton

### `AndesSkeletonButton`

Selector: `andes-skeleton-button`

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `size` | input | `AndesSkeletonSize` | `'md'` | — |
| `shape` | input | `AndesSkeletonButtonShape` | `'default'` | `square` is as wide as it is high (the 24/32/40px control scale), like an icon-only button. The placeholder stands in for AndesButton, whose square keeps its height as its width, so it is not drawn as wide as the `default` shape (twice as wide as high). |
| `block` | input | `boolean` | `false` | Stretches the placeholder to its parent's width, like a full-width button. |
| `width` | input | `string \| number \| undefined` | `undefined` | A custom width (numbers are pixels) for a placeholder that stands in for a control wider or narrower than the default. Ignored while `block` is set - the full-width stretch wins. |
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

type AndesSkeletonButtonShape =
  'default' | 'round' | 'circle' | 'square';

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
