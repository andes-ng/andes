## Use it for

Wrapping one form control with its label, help text, required mark and validation messages. The `[andesForm]` directive sets the layout and submit behavior shared by all the fields of a form.

## Not for

- A message about the whole page or the result of a submit: `andes-alert`.
- Only arranging controls that need no label or validation: use CSS grid or flex.

## Example

```html
<andes-form-field label="Email" help="We only use it for receipts." required>
  <andes-input type="email" [(value)]="email" />
</andes-form-field>
<andes-form-field label="Plan">
  <andes-select [options]="plans" [(value)]="plan" />
  <andes-form-description>You can change it later.</andes-form-description>
</andes-form-field>
```
