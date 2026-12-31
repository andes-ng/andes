## Use it for

Showing how far a task or a quantity has advanced, as a bar, circle or dashboard.

## Not for

- Work inside a control that is waiting: the control's own `loading` input.
- A placeholder for content that is loading: `andes-skeleton`.
- Named stages of a process: `andes-steps`.
- A value the person adjusts: `andes-slider`.

## Example

```html
<andes-progress [percent]="60" aria-label="Upload" />
<andes-progress
  type="circle"
  [percent]="100"
  status="success"
  aria-label="Import"
/>
```
