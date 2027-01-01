## Use it for

One region that the person shows or hides with its own trigger, such as advanced filters, the lines of an order or a long
text with Show more.

## Not for

- Several titled sections stacked together with headers and keyboard movement between them: `andes-accordion`.
- A floating panel next to its trigger: `andes-popover`.

## Example

```html
<andes-collapsible>
  <andes-button variant="outline" andesCollapsibleTrigger
    >Advanced options</andes-button
  >
  <andes-collapsible-content>
    <p>Rounding and exchange rate settings.</p>
  </andes-collapsible-content>
</andes-collapsible>
```

## Options

- Preview: `collapsedHeight="4.5rem"` on `andes-collapsible-content` keeps that much visible while collapsed. Add your own
  trigger labeled Show more; focus that reaches the preview expands it.
- One at a time: give each `andes-collapsible` the same `group` name. Do not nest two collapsibles of one group.
- Chevron: the trigger carries `data-state="open"` or `"closed"`; rotate the icon from it and turn that transition off
  under `prefers-reduced-motion`.
- Motion: `--andes-collapsible-duration` and `--andes-collapsible-easing`.
