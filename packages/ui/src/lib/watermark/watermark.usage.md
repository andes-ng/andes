## Use it for

A faint text or image repeated over content, or stamped once (`layout="single"`), to mark a draft or confidential page or show who is viewing it. It deters copying and does not protect the data. It prints unless `[print]="false"`.

## Not for

- A status label on a record: `andes-tag` or `andes-badge`.
- A warning the person must read: `andes-alert`.
- A fixed corner ribbon on a card: `andes-badge-ribbon`.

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
