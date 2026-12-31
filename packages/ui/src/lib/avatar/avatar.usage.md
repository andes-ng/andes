## Use it for

Representing a person or an entity with a picture, falling back to initials or an icon. Avatars can carry a presence badge and be stacked in a group that collapses the extra ones.

## Not for

- A content picture, with or without a full-size preview: `andes-image`.
- A count or an unread dot on another element: `andes-badge`.

## Example

```html
<andes-avatar-group [max]="{ count: 3 }">
  @for (person of team; track person.id) {
  <andes-avatar>
    <andes-avatar-image [src]="person.photo" [alt]="person.name" />
    <andes-avatar-fallback>{{ person.initials }}</andes-avatar-fallback>
  </andes-avatar>
  }
</andes-avatar-group>
```
