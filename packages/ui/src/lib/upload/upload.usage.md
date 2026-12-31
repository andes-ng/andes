## Use it for

Letting a person pick or drop files and send them, with the file list, progress and preview.

## Not for

- Displaying a picture that already exists: `andes-image`.
- Typing or pasting text: `andes-textarea`.

## Example

```html
<andes-upload-dragger
  action="/api/files"
  multiple
  accept=".pdf,image/*"
  dropHint="PDF or images"
  aria-label="Supporting documents"
  [(fileList)]="files"
/>
```
