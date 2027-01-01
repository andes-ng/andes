## Use it for

An even gap between a few things that sit in a row or a column, such as the actions of a toolbar or the links of a footer, with an optional separator between them. `andes-space-compact` joins neighbouring controls into one: a field and its button, a currency and an amount, a small pager.

## Not for

- A group made only of buttons, with one size, a shared disabled state or arrow-key movement: `andes-button-group`.
- Text or actions that belong inside one field: the addons of `andes-input`.
- A line that separates sections of a page: `andes-divider`.

## Example

```html
<andes-space size="md" wrap>
  <andes-button>Approve</andes-button>
  <andes-button variant="outline">Send back</andes-button>
</andes-space>

<andes-space-compact block aria-label="Website">
  <andes-space-addon>https://</andes-space-addon>
  <andes-input aria-label="Domain" />
  <andes-button variant="outline">Check</andes-button>
</andes-space-compact>
```

## Options

- `size`: `sm` (default), `md`, `lg`, a number of pixels, any CSS length, or a `[horizontal, vertical]` pair.
- `direction`: `horizontal` (default) or `vertical`. `align`: `start`, `end`, `center` (default in a row), `baseline` or `stretch` (default in a column). `wrap` lets a row continue on the next line.
- `split`: text or a template drawn between the children marked with `andesSpaceItem`.
- `andes-space-compact`: `direction`, and `block` to fill the width; `data-grow` on a child makes it take the remaining room. Name the group with `aria-label`, and each control on its own.
