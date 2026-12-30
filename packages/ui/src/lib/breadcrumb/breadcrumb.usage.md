## Use it for

Showing where the current page sits in a hierarchy, with links back to each ancestor. Long trails can collapse into a menu.

## Not for

- Progress through the stages of a task: `andes-steps`.
- Switching between sibling views: `andes-tabs`.
- Moving through pages of results: `andes-pagination`.

## Example

```html
<andes-breadcrumb>
  <ol andesBreadcrumbList>
    <li andesBreadcrumbItem><a andesBreadcrumbLink href="/">Home</a></li>
    <li andesBreadcrumbSeparator></li>
    <li andesBreadcrumbItem>
      <a andesBreadcrumbLink href="/projects">Projects</a>
    </li>
    <li andesBreadcrumbSeparator></li>
    <li andesBreadcrumbItem><span andesBreadcrumbPage>Settings</span></li>
  </ol>
</andes-breadcrumb>
```
