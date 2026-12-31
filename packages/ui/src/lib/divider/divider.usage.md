## Use it for

A thin line that separates blocks, or inline items when vertical. A horizontal one can carry a short text. `andes-separator` is the same component.

## Not for

- Only adding space between elements: the screen's own layout decides the gap.
- Switching between views under titles: `andes-tabs`.

## Example

```html
<p>Invoices are issued monthly.</p>
<andes-divider align="start">Billing</andes-divider>
<p>Late payments accrue fees.</p>

<span>Edit</span>
<andes-divider orientation="vertical" />
<span>Delete</span>
```
