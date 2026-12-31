## Use it for

A short label that categorizes or states the status of an item, optionally removable or checkable.

## Not for

- A count or dot attached to another element: `andes-badge`.
- Triggering an action: `andes-button`.
- A message that explains something: `andes-alert`.

## Example

```html
<andes-tag color="success">Approved</andes-tag>
<andes-tag closable (closed)="removeFilter()">Region: North</andes-tag>
```
