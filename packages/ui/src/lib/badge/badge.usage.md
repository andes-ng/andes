## Use it for

A small count, dot or status marker attached to another element or shown beside a label, such as unread items or a process state. `andes-badge-ribbon` marks a whole card or block with a corner label.

## Not for

- A label or category the person reads, removes or toggles: `andes-tag`.
- A message with an explanation: `andes-alert`.

## Example

```html
<andes-badge [count]="unread" [max]="99">
  <andes-button variant="outline">Inbox</andes-button>
</andes-badge>
<andes-badge status="success" text="Published" />
<andes-badge-ribbon text="New">
  <div>Quarterly report</div>
</andes-badge-ribbon>
```
