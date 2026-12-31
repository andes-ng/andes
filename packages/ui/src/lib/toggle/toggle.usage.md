## Use it for

A button that stays pressed, alone (bold, pin) or grouped in `andes-toggle-group` for one or several choices in a toolbar.

## Not for

- A setting that is on or off: `andes-switch`.
- An action with no pressed state: `andes-button`.
- A form choice that is checked: `andes-checkbox`.

## Example

```html
<andes-toggle-group
  type="multiple"
  aria-label="Text format"
  [(value)]="formats"
>
  <andes-toggle value="bold">Bold</andes-toggle>
  <andes-toggle value="italic">Italic</andes-toggle>
</andes-toggle-group>
```
