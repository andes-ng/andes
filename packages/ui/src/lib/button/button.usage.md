## Use it for

An action the person triggers: save, delete, open a dialog. With `href` it is a link that looks like a button.

## Not for

- Choosing one option among a few: `andes-segmented` or `andes-radio-group`.
- Turning a setting on or off: `andes-switch`.

## Example

```html
<andes-button variant="primary" [clickAction]="save">Save</andes-button>
<andes-button variant="outline" (click)="cancel()">Cancel</andes-button>
```
