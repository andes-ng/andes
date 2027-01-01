## Use it for

A searchable list of actions or destinations driven from the keyboard. `andes-command-dialog` opens it as a palette with a hotkey.

## Not for

- Picking a value for a form field: `andes-combobox` or `andes-select`.
- A short list of actions on a button: `andes-dropdown-menu`.

## Example

```html
<andes-command
  [items]="commands"
  label="Commands"
  placeholder="Search a command"
  (itemSelected)="run($event.item)"
/>

<andes-command-dialog
  [(open)]="paletteOpen"
  [items]="commands"
  hotkey="mod+k"
  recentKey="app.commands"
  showHints
/>
```
