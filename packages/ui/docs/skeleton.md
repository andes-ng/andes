# skeleton

## Use it for

Holding the shape of content while it loads, so the layout does not jump when it arrives.

## Not for

- Data that loaded and turned out to be empty: `andes-empty`.
- Waiting on an action the person just triggered: `andes-button` with `loading` or `clickAction`.

## Import

```ts
import { AndesSkeleton, AndesSkeletonAvatar, AndesSkeletonButton, AndesSkeletonImage, AndesSkeletonInput, AndesSkeletonNode, AndesSkeletonText } from '@andes-ng/ui';
```

## Example

```html
<andes-skeleton [loading]="loading()" active avatar [paragraph]="{ rows: 2 }">
  <p>{{ profile().bio }}</p>
</andes-skeleton>
```

## Parts

Read the page of each part you write.

| Part | Selector |
| --- | --- |
| [`AndesSkeleton`](skeleton/AndesSkeleton.md) | `andes-skeleton` |
| [`AndesSkeletonAvatar`](skeleton/AndesSkeletonAvatar.md) | `andes-skeleton-avatar` |
| [`AndesSkeletonButton`](skeleton/AndesSkeletonButton.md) | `andes-skeleton-button` |
| [`AndesSkeletonImage`](skeleton/AndesSkeletonImage.md) | `andes-skeleton-image` |
| [`AndesSkeletonInput`](skeleton/AndesSkeletonInput.md) | `andes-skeleton-input` |
| [`AndesSkeletonNode`](skeleton/AndesSkeletonNode.md) | `andes-skeleton-node` |
| [`AndesSkeletonText`](skeleton/AndesSkeletonText.md) | `andes-skeleton-text` |

## Tokens it reads

`--andes-color-card`, `--andes-color-foreground`, `--andes-color-muted`, `--andes-control-height-lg`, `--andes-control-height-md`, `--andes-control-height-sm`, `--andes-em-1`, `--andes-font-family`, `--andes-motion-duration-100ms`, `--andes-motion-duration-1400ms`, `--andes-motion-duration-2000ms`, `--andes-motion-duration-slow`, `--andes-px-1`, `--andes-px-100`, `--andes-radius-full`, `--andes-radius-md`, `--andes-radius-sm`, `--andes-size-12`, `--andes-size-24`, `--andes-size-4`, `--andes-size-6`, `--andes-size-7`, `--andes-size-8`, `--andes-skeleton-color`, `--andes-skeleton-delay`, `--andes-skeleton-highlight-color`, `--andes-skeleton-index`, `--andes-skeleton-size`, `--andes-skeleton-stagger`, `--andes-space-3`, `--andes-space-4`
