## Use it for

A floating panel anchored to its trigger, holding extra details or a few controls that open on demand.

## Not for

- A short text that only describes a control: `andes-tooltip`.
- A list of actions: `andes-dropdown-menu`.
- A yes or no confirmation: `andes-popconfirm`.
- A task that needs the person's whole attention: `andes-dialog`.

## Example

```html
<andes-popover>
  <andes-button variant="outline" andesPopoverTrigger>Details</andes-button>
  <andes-popover-content>
    <div andesPopoverHeader>
      <h3 andesPopoverTitle>Dimensions</h3>
      <p andesPopoverDescription>Width and height of the layer.</p>
    </div>
    <button type="button" andesPopoverClose>Done</button>
  </andes-popover-content>
</andes-popover>
```
