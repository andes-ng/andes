## Use it for

Stacked sections the person expands and collapses in place, one or several open at a time: FAQs, grouped settings, long detail pages.

## Not for

- Switching between peer views where one is always shown: `andes-tabs`.
- A sequence of stages to complete in order: `andes-steps`.
- A nested hierarchy of nodes: `andes-tree`.

## Example

```html
<andes-accordion type="single" [(activeKey)]="open">
  <andes-accordion-item value="shipping">
    <andes-accordion-trigger>Shipping</andes-accordion-trigger>
    <andes-accordion-content
      >Orders leave within two days.</andes-accordion-content
    >
  </andes-accordion-item>
  <andes-accordion-item value="returns">
    <andes-accordion-trigger>Returns</andes-accordion-trigger>
    <andes-accordion-content
      >Return any item within 30 days.</andes-accordion-content
    >
  </andes-accordion-item>
</andes-accordion>
```
