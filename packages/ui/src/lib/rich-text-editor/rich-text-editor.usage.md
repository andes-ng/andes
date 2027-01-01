## Use it for

Writing text that keeps its formatting: comments, messages of a channel, emails and documents with variables,
templates, images and tables.

## Not for

- Plain text of several lines: `andes-textarea`.
- A single line of text: `andes-input`.

## Example

```html
<andes-rich-text-editor aria-label="Description" [(value)]="description" />
```

## Documents

`mode="document"` edits a page. `showOutline` lists its headings beside it and takes the reader to one; it is off by
default. `watermark` stamps the application's own text over the preview. It shows on screen only: `print()` writes the
document without it.

```html
<andes-rich-text-editor
  aria-label="Contract"
  mode="document"
  showOutline
  [watermark]="notice"
  [preview]="reviewing"
  [(value)]="contract"
/>
```

## Previews of a message

The preview of a channel or of an email sits beside the text, which stays editable, on a line the reader can move; on a
narrow editor they stack.

## Objects and shortcuts

Images, tables, variables and other objects offer their actions in a floating bar and in a context menu (right click or
Shift+F10). On a narrow window the forms of those objects open in a drawer. The tooltips of the toolbar show the
shortcuts as key caps.
