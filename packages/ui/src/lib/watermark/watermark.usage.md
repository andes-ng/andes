## Use it for

A faint text or image over content that marks a page as draft or confidential, or shows who is viewing it.

## Not for

- A status label on a record: `andes-tag` or `andes-badge`.
- A warning the person must read: `andes-alert`.
- A fixed corner ribbon on a card: `andes-badge-ribbon`.

## Placement, printing and protection

It repeats over the content, or is stamped once with `layout="single"`. It deters copying and does not protect the data. It prints unless `[print]="false"`.

## Example

```html
<andes-watermark
  [content]="['Confidential', '{user}']"
  [vars]="{ user: userName }"
  (tampered)="recordTampering()"
>
  <section>Payroll summary</section>
</andes-watermark>
```
