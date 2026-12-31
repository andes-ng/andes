## Use it for

Showing text written in Markdown by a person or a model as styled, accessible content, including text that arrives chunk by chunk.

## Not for

- Text the person is editing: `andes-textarea`.
- Raw HTML: the source is shown as written, never run as markup.
- Plain copy written in a template: the elements and components themselves.

## Example

```html
<andes-markdown [source]="answer()" [streaming]="loading()" />
```
