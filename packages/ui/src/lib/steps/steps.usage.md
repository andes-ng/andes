## Use it for

Showing progress through an ordered flow such as a wizard, onboarding or order tracking.

## Not for

- Sections that can be read in any order: `andes-tabs` or `andes-accordion`.
- Pages of a long list: `andes-pagination`.
- A location in a hierarchy: `andes-breadcrumb`.

## Example

```html
<andes-steps [(current)]="step" clickable>
  <andes-step title="Account" description="Create your login" />
  <andes-step title="Billing" />
  <andes-step title="Review" />
</andes-steps>
```
