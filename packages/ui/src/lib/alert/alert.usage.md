## Use it for

A message that stays in the page to tell the person about a state or a problem, with a severity, optional actions and an optional close button. With `banner` it spans the top of a page or section.

## Not for

- Brief feedback after an action that goes away by itself: `AndesToastService` or `AndesMessageService`.
- A decision the person must take before going on: `andes-alert-dialog`.
- The validation error of one form field: `andes-form-field` with `andes-form-error`.
- A place with no content yet: `andes-empty`.

## Example

```html
<andes-alert
  severity="warning"
  title="Your trial ends soon"
  description="Add a payment method to keep your projects."
  closable
  (afterClose)="dismiss()"
/>
```
