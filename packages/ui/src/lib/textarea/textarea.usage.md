## Use it for

Free text that can run over several lines, such as a comment or a description, with optional character count and automatic height.

## Not for

- A single line value: `andes-input`.
- Text where people are tagged with a trigger character: `andes-mentions`.

## Example

```html
<andes-textarea
  aria-label="Comment"
  [(value)]="comment"
  [maxLength]="200"
  showCount
/>
```
