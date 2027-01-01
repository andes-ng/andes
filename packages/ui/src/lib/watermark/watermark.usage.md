## Use it for

Repeating a faint text or image over content, or stamping it once (`layout="single"`), to mark it as a draft or confidential, or to show who is viewing it. It deters copying and does not protect the data.

`content` may hold `{name}` placeholders filled from `vars`; pass dates already formatted. The mark is printed and exported to PDF; `[print]="false"` prints the content without it. Under a dark theme set `font.color`, or the default mark is too pale for paper. `tampered` fires after the mark was removed, hidden or restyled and has been put back.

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
