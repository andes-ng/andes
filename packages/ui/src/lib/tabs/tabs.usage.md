## Use it for

Splitting related content into panels on the same screen, showing one at a time.

## Not for

- Picking a value or mode with no panel of its own: `andes-segmented`.
- Stages that are completed in order: `andes-steps`.
- Several sections open at once: `andes-accordion`.
- Links to other pages: HTML `<nav>` with `<a href>`.

## Example

```html
<andes-tabs [(value)]="section">
  <andes-tabs-list>
    <andes-tabs-trigger value="profile">Profile</andes-tabs-trigger>
    <andes-tabs-trigger value="billing">Billing</andes-tabs-trigger>
  </andes-tabs-list>
  <andes-tabs-content value="profile">Profile settings</andes-tabs-content>
  <andes-tabs-content value="billing">Billing settings</andes-tabs-content>
</andes-tabs>
```
