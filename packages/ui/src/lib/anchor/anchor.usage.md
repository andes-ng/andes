## Use it for

A table of contents for the sections of one long page: it highlights the section being read and scrolls to a section on click. The links come from `items`, from projected `andes-anchor-link` elements or from the headings of the content (`headingsFrom`).

## Not for

- Switching between views where only one shows: `andes-tabs`.
- The path to the current page: `andes-breadcrumb`.
- Navigation between pages of an application: `andes-dropdown-menu` or the application's own navigation.

## Example

```html
<andes-anchor
  label="On this page"
  [headingsFrom]="article"
  [offsetTop]="64"
  [compactBelow]="768"
  showProgress
  collapseNested
/>
<article #article>
  <h2>Summary</h2>
  <h2>Order lines</h2>
  <h3>Taxes</h3>
</article>
```
