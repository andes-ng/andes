## Use it for

Text with the library styles: headings (`andes-title`), body copy (`andes-paragraph`), inline fragments (`andes-text`) and links (`andes-link`), with truncation, copying and in-place editing. The components carry no spacing of their own: the screen spaces them, for example with a flex `gap`.

## Not for

- An action that looks like a button: `andes-button`.
- A short status or category label: `andes-tag` or `andes-badge`.
- A form field: `andes-input` or `andes-textarea` inside `andes-form-field`.

## Example

```html
<andes-title [level]="2">Invoices</andes-title>
<andes-paragraph [ellipsis]="{ rows: 2 }">{{ summary }}</andes-paragraph>
<andes-text type="secondary" size="sm" copyable>F001-000123</andes-text>
<andes-text editable [(text)]="name" (save)="rename($event)"
  >Q3 report</andes-text
>
<andes-link href="https://example.com/help" external>Help</andes-link>
```
