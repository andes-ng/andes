## Use it for

Headings, body copy, inline text and links with the library styles, with truncation, copying and in-place editing.

## Not for

- An action that looks like a button: `andes-button`.
- A short status or category label: `andes-tag` or `andes-badge`.
- A form field: `andes-input` or `andes-textarea` inside `andes-form-field`.

## Parts and behavior

Text with the library styles: headings (`andes-title`), body copy (`andes-paragraph`), inline fragments (`andes-text`) and links (`andes-link`), with truncation, copying and in-place editing. The components carry no spacing of their own: the screen spaces them, for example with a flex `gap`.

An `a[andesLinkAnchor]` inside `andes-link` is the anchor the link draws, so the application's router drives it; the address then belongs to that anchor, not to `href`, `target`, `rel`, `download` or `external` on the link.

With `editable`, `validate` checks a changed draft before it is saved and may return a promise; `openOnDoubleClick` adds a double click on the text to the other triggers.

A cut text with `ellipsis.tooltip` takes the focus, and its popup is an `andes-tooltip`: Escape closes it and the pointer can move onto it.

## Example

```html
<andes-title [level]="2">Invoices</andes-title>
<andes-paragraph [ellipsis]="{ rows: 2 }">{{ summary }}</andes-paragraph>
<andes-text type="secondary" size="sm" copyable>F001-000123</andes-text>
<andes-text editable [(text)]="name" (save)="rename($event)"
  >Q3 report</andes-text
>
<andes-link href="https://example.com/help" external>Help</andes-link>
<andes-link><a andesLinkAnchor routerLink="/invoices">Invoices</a></andes-link>
```
