## Use it for

A vertical collection of similar rows, with optional avatar, actions, selection, grid layout or virtual scrolling (`endReached` asks for more rows).

## Not for

- Records compared by the same columns: `andes-table`.
- A hierarchy: `andes-tree`.
- Buttons or links inside a selectable or clickable row: the row is one control. Put actions in a list without selection.

## Example

```html
<andes-list bordered label="Team">
  @for (person of people; track person.id) {
  <andes-list-item [value]="person.id">
    <andes-list-item-meta [title]="person.name" [description]="person.role" />
    <andes-list-item-actions>
      <andes-button variant="outline" (click)="edit(person)">Edit</andes-button>
    </andes-list-item-actions>
  </andes-list-item>
  }
</andes-list>
```
