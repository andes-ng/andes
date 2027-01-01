## Use it for

A row of controls that act on the same thing, such as the formatting of a text or the rows of a table: one tab stop, arrow keys between the controls, and a "More" panel for what does not fit. Pin the controls that must stay in the row.

## Not for

- A few related buttons that always fit: `andes-button-group`.
- Exclusive or independent options of one setting: `andes-toggle-group`.
- Moving between views of the same content: `andes-tabs`.

## Example

```html
<andes-toolbar aria-label="Table tools">
  <ng-container andesToolbarGroup>
    <ng-template andesToolbarItem pinned>
      <andes-button size="sm">Add row</andes-button>
    </ng-template>
    <ng-template andesToolbarItem>
      <andes-button variant="ghost" size="sm">Header row</andes-button>
    </ng-template>
  </ng-container>
</andes-toolbar>
```
