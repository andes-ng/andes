# accordion

## Use it for

Stacked sections the person expands and collapses in place, one or several open at a time: FAQs, grouped settings, long detail pages.

## Not for

- Switching between peer views where one is always shown: `andes-tabs`.
- A sequence of stages to complete in order: `andes-steps`.
- A nested hierarchy of nodes: `andes-tree`.

## Import

```ts
import { AndesAccordion, AndesAccordionContent, AndesAccordionItem, AndesAccordionLazy, AndesAccordionTrigger } from '@andes-ng/ui';
```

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

## API

### `AndesAccordion`

Selector: `andes-accordion`

Root of the accordion compound component. Provides
`AndesAccordionState`, shared via DI by every projected `AndesAccordionItem` - see
accordion-state.ts for why this pattern (rather than `@ContentChildren`) is used.

Panels come from projected `andes-accordion-item`s, from the `items` input, or both (items
first). Open state is the `activeKey` model: bind `[(activeKey)]` for two-way, `[activeKey]`
for an initial value, or listen to `(activeKeyChange)`, which fires only on user
interaction.

Keyboard: every trigger is a native `<button>` in the natural tab order (Enter/Space toggle).
Arrow-key focus movement between triggers is the WAI-ARIA APG's *optional* accordion
keyboard support and is opt-in via `arrowNavigation` - current guidance dropped it, so it
stays off by default. Even when on, it never manages
`tabindex` (no roving focus): Tab still visits every trigger.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | input | `AndesAccordionType` | `'single'` | Whether one (`'single'`) or several (`'multiple'`) panels can be open at once. |
| `disabled` | input | `boolean` | `false` | — |
| `activeKey` | two-way | `string[]` | `[]` | Values of the open items. In `single` mode only the first key is honored. |
| `bordered` | input | `boolean` | `false` | Outlined block with tinted headers. Off by default, which keeps the divider-only look. |
| `ghost` | input | `boolean` | `false` | Transparent and borderless, with no dividers. Wins over `bordered`. |
| `size` | input | `AndesAccordionSize` | `'md'` | — |
| `collapsible` | input | `AndesAccordionCollapsible \| undefined` | `undefined` | Which part of each header toggles its panel; items can override it. Unset = whole row. |
| `expandIcon` | input | `TemplateRef<AndesAccordionExpandIconContext> \| undefined` | `undefined` | Custom expand icon. Receives `AndesAccordionExpandIconContext` (`$implicit` = isActive); it is not rotated automatically - use `isActive` to style it. |
| `expandIconPosition` | input | `AndesAccordionExpandIconPosition` | `'end'` | — |
| `destroyOnHidden` | input | `boolean` | `false` | Removes a lazy (`ng-template[andesAccordionLazy]` / `items`) panel body whenever its panel closes, instead of keeping it (and its state) after the first open. |
| `items` | input | `readonly AndesAccordionItemConfig[]` | `[]` | Panels declared as data rather than projected - rendered before any projected items. |
| `arrowNavigation` | input | `boolean` | `false` | ArrowDown/ArrowUp move focus to the next/previous trigger (wrapping), Home/End to the first/last - the APG's optional accordion keys. |
| `headingLevel` | input | `AndesAccordionHeadingLevel` | `3` | Level of the heading wrapping every trigger (`2`-`6`, default `3`) - pick the one that fits the page's outline, per the WAI-ARIA APG accordion pattern. Items can override it. |

Content slots: `default`

### `AndesAccordionContent`

Selector: `andes-accordion-content`

The collapsible panel for one accordion item. Exposed as a `region` landmark, labelled by its
own trigger (`aria-labelledby`) and cross-linked back from the trigger via `aria-controls` -
this wiring is not applied automatically, so it is implemented explicitly
here rather than assumed (see accordion-collapse.md, section 4).

Stays mounted in the DOM at all times and is purely visually collapsed via CSS (see
accordion-content.css) rather than toggling `hidden`/`display: none` - `inert` is applied
instead while closed, so its content is skipped by Tab and hidden from assistive tech without
losing the animated collapse/expand transition.

Two kinds of body content, freely combined:
- projected content (`<ng-content>`) is always rendered and always keeps its state;
- an `<ng-template andesAccordionLazy>` is rendered on first open and then kept (the
  default), up front with the item's `forceRender`, or removed again after every close with
  the root's `destroyOnHidden` - once the collapse animation has finished, so the panel
  doesn't visibly empty out while it's still closing.

Content slots: `default`

### `AndesAccordionItem`

Selector: `andes-accordion-item`

One header/panel pair. Provides its own `AndesAccordionItemState` (see accordion-item-state.ts)
so the `AndesAccordionTrigger` and `AndesAccordionContent` projected inside it - siblings, not
parent/child of each other - can share this item's `value`, effective `disabled` state and
cross-linking ids without a `@ContentChild` query.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | input | `string` | `required` | Unique identifier for this item within its accordion - what the root's `activeKey` tracks open/closed state by. |
| `disabled` | input | `boolean` | `false` | — |
| `collapsible` | input | `AndesAccordionCollapsible \| undefined` | `undefined` | Overrides the root's `collapsible` for this item only. |
| `showArrow` | input | `boolean` | `true` | Hides this item's expand icon. `collapsible="icon"` without an arrow would leave nothing to click, so that combination falls back to `header` and the panel stays operable. |
| `forceRender` | input | `boolean` | `false` | Renders a lazy (`ng-template[andesAccordionLazy]`) panel body up front, before the first open. Has no effect on eagerly projected content, which is always rendered. |
| `headingLevel` | input | `AndesAccordionHeadingLevel \| undefined` | `undefined` | Overrides the root's `headingLevel` for this item only. Unset (or empty) inherits it. |

Content slots: `default`

### `AndesAccordionLazy`

Selector: `ng-template[andesAccordionLazy]`

Marks an `<ng-template>` inside `<andes-accordion-content>` as the panel's lazy body - the
Angular way to render the body only on first open. Projected `<ng-content>`
can't be lazy: the parent instantiates it whether or not the panel ever opens, so
`forceRender` and the root's `destroyOnHidden` only apply to content declared this way.

```html
<andes-accordion-content>
  <ng-template andesAccordionLazy><expensive-report /></ng-template>
</andes-accordion-content>
```

### `AndesAccordionTrigger`

Selector: `andes-accordion-trigger`

The clickable header for one accordion item. Renders a native heading (`<h3>` unless the root or
item sets `headingLevel`) wrapping a native
`<button>` - a header element wrapping the trigger - so the trigger is a real, natively
focusable and activatable control (Enter/Space for free), and `aria-expanded`/`aria-controls`
are wired explicitly onto it rather than assumed.

Which part of the header is the button depends on the item's resolved `collapsible` mode:
the whole row by default (the button's `::after` is stretched over the row so its padding is
clickable too), just the text for `header`, or just the icon for `icon`. The `extra` slot
always sits outside both the heading and the button.

Not a roving-tabindex control: every trigger stays in the natural tab order. Arrow-key focus
movement between triggers is opt-in on the root (`arrowNavigation`) - see accordion.ts.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `extra` | input | `string \| TemplateRef<unknown> \| undefined` | `undefined` | Content rendered at the end of the header row (e.g. actions), outside the toggle button. Content projected with the `andesAccordionExtra` attribute lands in the same spot. |

Content slots: `default`, `[andesAccordionExtra]`

## Types

```ts
type AndesAccordionCollapsible = 'header' | 'icon' | 'disabled';

interface AndesAccordionExpandIconContext {
  $implicit: boolean;
  isActive: boolean;
  disabled: boolean;
  value: string;
}

type AndesAccordionExpandIconPosition = 'start' | 'end';

type AndesAccordionHeadingLevel = 2 | 3 | 4 | 5 | 6;

interface AndesAccordionItemConfig {
  key: string;
  label: string | TemplateRef<unknown>;
  /** Rendered lazily on first open, like a `ng-template[andesAccordionLazy]` body. */
  content?: string | TemplateRef<unknown>;
  extra?: string | TemplateRef<unknown>;
  disabled?: boolean;
  collapsible?: AndesAccordionCollapsible;
  showArrow?: boolean;
  forceRender?: boolean;
  headingLevel?: AndesAccordionHeadingLevel;
  /** Extra classes for the rendered `andes-accordion-item`, merged with its own - e.g. to turn
   *  each panel into a separate card. */
  class?: string;
  /** Inline styles for the rendered `andes-accordion-item` (a style string or a property map). */
  style?: string | Record<string, string | number>;
}

type AndesAccordionSize = 'sm' | 'md' | 'lg';

type AndesAccordionType = 'single' | 'multiple';
```

## Tokens it reads

`--andes-accordion-inset`, `--andes-accordion-pad-x`, `--andes-color-background`, `--andes-color-border`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-primary-text`, `--andes-font-family`, `--andes-font-size-md`, `--andes-font-weight-medium`, `--andes-line-height-md`, `--andes-motion-duration-fast`, `--andes-motion-duration-slow`, `--andes-motion-ease-in-out`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-lg`, `--andes-radius-sm`, `--andes-size-0-75`, `--andes-size-1-5`, `--andes-size-14`, `--andes-size-4`, `--andes-size-6`, `--andes-size-9-5`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-text-font-size`, `--andes-text-line-height`, `--andes-z-index-lifted`
