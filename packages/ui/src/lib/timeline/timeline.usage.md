## Use it for

A record of things that happened, in order: an activity feed, an order history, an audit trail or the milestones of a
plan.

## Not for

- Progress through a flow that the person is completing now: `andes-steps`.
- Records to compare, sort or filter by several fields: `andes-table`.
- Sections the person opens one at a time: `andes-accordion`.

## Example

```html
<andes-timeline aria-label="Order history" pending="Waiting for the carrier">
  <andes-timeline-item color="success" heading="Order created"
    >By Lucia Paredes</andes-timeline-item
  >
  <andes-timeline-item label="4 Nov">Sent to the supplier</andes-timeline-item>
</andes-timeline>
```

## Options

- Layout: `mode` (`start`, `end`, `alternate`), `orientation="horizontal"`, `reverse`, `density="compact"` and
  `labelWidth` for a narrow label column.
- Markers: `color`, `icon` (a lucide name registered with `provideIcons`), `dot` (any template) and `connector`
  (`solid`, `dashed`, `dotted`). Add `dotLabel` when the marker is the only sign of a status.
- Groups by day: one `andes-timeline` per day, each under its own title.
- Buttons in an entry: put them in a wrapping row with a gap.
