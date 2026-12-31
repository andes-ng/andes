## Use it for

Showing a link or other text as a code that a camera can scan, with loading, expired or scanned states when the code is time bound.

## Not for

- A link followed on the same device: an HTML `<a href>`.
- Displaying an existing picture: `andes-image`.

## Example

```html
<andes-qr-code
  [value]="paymentUrl"
  [status]="status"
  (refresh)="renewCode()"
  aria-label="Payment code"
/>
```
