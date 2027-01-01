## Use it for

One line of free text in a form: names, emails, addresses. The same family has `andes-input-password`, `andes-input-search`, `andes-input-otp` for one-time codes and `andes-input-group` to join controls.

## Not for

- Several lines of text: `andes-textarea`.
- A quantity or an amount of money: `andes-input-number`.
- A date or a time: `andes-date-picker`.
- Text with suggestions while typing: `andes-combobox`.

## Example

```html
<andes-input aria-label="Email" type="email" [(value)]="email" clearable />
<andes-input-password aria-label="Password" [(value)]="password" />
<andes-input-search
  aria-label="Search orders"
  enterButton
  (searched)="search($event)"
/>
<andes-input-otp aria-label="Verification code" (complete)="verify($event)" />
```
