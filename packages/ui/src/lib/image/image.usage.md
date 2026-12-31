## Use it for

Showing a content picture with loading and fallback states and a full-screen preview with zoom and rotation. `andes-image-group` lets the preview move between several pictures.

## Not for

- A picture that stands for a person or an entity: `andes-avatar`.
- A purely decorative picture: use a plain `img` or a CSS background.
- Rotating slides: `andes-carousel`.

## Example

```html
<andes-image-group>
  @for (photo of photos; track photo.id) {
  <andes-image
    [src]="photo.thumbnail"
    [previewSrc]="photo.full"
    [alt]="photo.title"
    [width]="160"
  />
  }
</andes-image-group>
```
