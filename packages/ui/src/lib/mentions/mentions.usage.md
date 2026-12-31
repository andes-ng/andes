## Use it for

Longer text where typing a trigger character such as `@` suggests people or topics to insert: comments and messages.

## Not for

- A field whose whole value is one of the suggestions: `andes-combobox`.
- Multiline text with no suggestions: `andes-textarea`.

## Example

```html
<andes-mentions
  aria-label="Comment"
  [(value)]="comment"
  [options]="teammates"
  placeholder="Type @ to mention someone"
/>
```
