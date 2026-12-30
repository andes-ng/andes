## Use it for

Holding the shape of content while it loads, so the layout does not jump when it arrives.

## Not for

- Data that loaded and turned out to be empty: `andes-empty`.
- Waiting on an action the person just triggered: `andes-button` with `loading` or `clickAction`.

## Example

```html
<andes-skeleton [loading]="loading()" active avatar [paragraph]="{ rows: 2 }">
  <p>{{ profile().bio }}</p>
</andes-skeleton>
```
