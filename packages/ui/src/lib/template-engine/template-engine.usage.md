## Use it for

Rendering templates with variables for notifications and documents, in the browser, a worker or a server, without
evaluating code.

## Not for

- Writing a template by hand in the interface: `andes-rich-text-editor`.
- Text with a value in a component's template: Angular interpolation.

## Example

```ts
import { andesRenderTemplate } from '@andes-ng/ui';

andesRenderTemplate('<p>Hi {{ user.name }}</p>', { user: { name: 'Ana' } });
```

The syntax, the formatters and the safety rules are in the module's `README.md`.
