# collapsible

## Use it for

One region that the person shows or hides with its own trigger, such as advanced filters, the lines of an order or a long
text with Show more.

## Not for

- Several titled sections stacked together with headers and keyboard movement between them: `andes-accordion`.
- A floating panel next to its trigger: `andes-popover`.

## Import

```ts
import { AndesCollapsible, AndesCollapsibleContent, AndesCollapsibleLazy, AndesCollapsibleTrigger } from '@andes-ng/ui';
```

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

## API

### `AndesCollapsible`

Selector: `andes-collapsible`

A region that expands and collapses. The root owns the `open` state; any number of
`andesCollapsibleTrigger`s toggle it and one `<andes-collapsible-content>` shows it.

```html
<andes-collapsible [(open)]="open">
  <button andesCollapsibleTrigger>Details</button>
  <andes-collapsible-content>...</andes-collapsible-content>
</andes-collapsible>
```

Works uncontrolled too: `open` is a `model()`, so without a binding it keeps its own state,
and `[open]="true"` seeds it expanded.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `open` | two-way | `boolean` | `false` | Whether the content is expanded. Two-way bindable: `[(open)]`; `(openChange)` fires when a trigger or a method changes it. |
| `disabled` | input | `boolean` | `false` | Blocks the triggers and `toggle()`. The `open` model can still be set programmatically. |
| `group` | input | `string \| undefined` | — | Collapsibles that share a name hold at most one open: opening one closes the others, which emit `openChange`. The name is application wide; a disabled member is left as it is. |

Content slots: `default`

### `AndesCollapsibleContent`

Selector: `andes-collapsible-content`

The part of a collapsible that expands and collapses.

The height animates with a grid-row transition (`0fr` to `1fr`), so the real content height
is used and nothing jumps, whatever the content is. While closed the content is `inert`
and `visibility: hidden` (after the collapse finishes), so it leaves the tab order and the
accessibility tree but keeps its state. Overflow is only clipped while animating, so focus
rings and shadows of the content are not cut once it is open. The measured height is also
published as `--andes-collapsible-content-height` for custom animations.

With `collapsedHeight` the collapsed region keeps a preview of that height instead: it stays
readable (so not `inert`, unless disabled), and focus reaching it expands the region, so
nothing is ever focused while clipped away. The height then animates between the preview and
the measured content.

Two kinds of body, freely combined: projected content is always created and keeps its state;
an `<ng-template andesCollapsibleLazy>` is created on first open (`forceMount` creates it up
front, `unmountOnClose` destroys it after each close animation).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `forceMount` | input | `boolean` | `false` | Keep the lazy template created at all times, including before the first open. |
| `unmountOnClose` | input | `boolean` | `false` | Destroy the lazy template once each collapse animation has finished. |
| `collapsedHeight` | input | `string \| undefined` | — | A CSS length, such as `4.5rem`: how much of the content stays visible while collapsed. |

Content slots: `default`

### `AndesCollapsibleLazy`

Selector: `ng-template[andesCollapsibleLazy]`

Marks an `<ng-template>` inside `<andes-collapsible-content>` as its lazy body - rendered on
first open (or up front with `forceMount`), and removed again after every close with
`unmountOnClose`. Projected `<ng-content>` cannot be lazy: the parent creates it whether or
not the region ever opens.

```html
<andes-collapsible-content>
  <ng-template andesCollapsibleLazy><heavy-report /></ng-template>
</andes-collapsible-content>
```

### `AndesCollapsibleTrigger`

Selector: `andes-collapsible-trigger, [andesCollapsibleTrigger]`

Toggles the surrounding `<andes-collapsible>`. Use it on whatever element suits the design:

- `<button andesCollapsibleTrigger>` - a native button, which already brings focus and
  Enter/Space handling;
- `<andes-collapsible-trigger>` or any other element (`<div andesCollapsibleTrigger>`,
  `<h3 andesCollapsibleTrigger>`) - given `role="button"`, a tab stop and Enter/Space
  handling.

- `<andes-button andesCollapsibleTrigger>` - the button it renders is the control: it takes
  the ARIA state and the root's `disabled`, and the wrapper gets no role of its own.

Wires `aria-expanded`, `aria-controls` and `data-state`, so an icon inside can rotate with
`[data-state='open'] .icon { transform: rotate(180deg) }`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `disabled` | input | `boolean` | `false` | Disables only this trigger; the root's own `disabled` disables every trigger. |

## Also exported

- `ANDES_COLLAPSIBLE`

## Tokens it reads

`--andes-collapsible-collapsed-height`, `--andes-collapsible-content-height`, `--andes-collapsible-duration`, `--andes-collapsible-easing`, `--andes-color-focus-ring`, `--andes-font-family`, `--andes-motion-duration-slow`, `--andes-motion-ease-in-out`, `--andes-px-2`, `--andes-radius-sm`
