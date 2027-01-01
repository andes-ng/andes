# card

## Use it for

A bounded surface that groups the content and actions of one subject, with an optional header, tabs and loading state.

- The whole card as one destination or action: `href`, or `clickable` with `(cardClick)`. Its own buttons and links keep working on their own.
- Choosing a plan or an option: `selectable` with `selected`.
- A group of settings the reader can close: `collapsible` with `collapsed`. The toggle lives in `andes-card-header`, so a collapsible card needs one. The height animates where the browser supports `interpolate-size`, and snaps elsewhere.

Give an actionable card an `andes-card-title` or an `actionLabel` so its link or button has a name. Text under it can't be selected with the pointer, and `selectable` is ignored when `href` is set.

## Not for

- Uniform rows of a collection: `andes-table`.
- Content that floats over the page next to its trigger: `andes-popover`.

## Import

```ts
import { AndesCard, AndesCardAction, AndesCardActions, AndesCardContent, AndesCardDescription, AndesCardFooter, AndesCardGrid, AndesCardHeader, AndesCardMeta, AndesCardTitle } from '@andes-ng/ui';
```

## Example

```html
<andes-card>
  <andes-card-header>
    <andes-card-title>Monthly close</andes-card-title>
    <andes-card-description>Pending tasks for March.</andes-card-description>
  </andes-card-header>
  <andes-card-content>
    <p>Three reconciliations are still open.</p>
  </andes-card-content>
  <andes-card-footer>
    <andes-button (click)="review()">Review</andes-button>
  </andes-card-footer>
</andes-card>
```

## API

### `AndesCard`

Selector: `andes-card`

Root container of a compound Card. Presentational by default; `href`, `clickable` or
`selectable` turn the whole surface into one link or button.

That link or button is an empty layer stretched over the card rather than a wrapper around
it, so the card's own buttons and links are never nested inside another interactive element:
they sit above the layer and keep working on their own. It is named by the card's title, or
by `actionLabel`.

Compose it with `AndesCardHeader`, `AndesCardContent`, `AndesCardActions` and
`AndesCardFooter` as direct children, in any combination - none are required. A cover image
is not a dedicated sub-component (it has no behavior of its own): place an `<img>` as
the first child, before `<andes-card-header>`, and the card's own `overflow: hidden` + border
radius will clip it to match the card's corners.

The card-level state that sub-parts react to (`type`, `loading`, the header tab strip) lives
here and is read by the parts through DI rather than re-declared on each part, so a consumer
sets it once, on the card itself.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `variant` | input | `AndesCardVariant` | `'outlined'` | — |
| `size` | input | `AndesCardSize` | `'default'` | — |
| `hoverable` | input | `boolean` | `false` | — |
| `type` | input | `AndesCardType` | `'default'` | — |
| `loading` | input | `boolean` | `false` | Swaps `AndesCardContent`'s projected body for a skeleton placeholder while data loads. The header, cover and actions stay visible - only the body is unknown yet. |
| `href` | input | `string \| undefined` | `undefined` | Makes the whole card a link to this address. |
| `target` | input | `string \| undefined` | `undefined` | Where the `href` link opens. |
| `rel` | input | `string \| undefined` | `undefined` | The `rel` of the `href` link (for example `noopener noreferrer`). |
| `clickable` | input | `boolean` | `false` | Makes the whole card a button that emits `cardClick`. Ignored when `href` is set. |
| `selectable` | input | `boolean` | `false` | Makes the whole card a toggle button, for plan or option pickers. Ignored when `href` is set. |
| `selected` | two-way | `boolean` | `false` | Whether a `selectable` card is chosen. A picker of one binds `[selected]` and sets its own value on `(selectedChange)`; a press on the chosen card emits `false`. |
| `collapsible` | input | `boolean` | `false` | Adds a toggle to `andes-card-header` that closes the body, footer and actions bar. |
| `collapsed` | two-way | `boolean` | `false` | Whether a `collapsible` card is closed. |
| `collapseLabel` | input | `string` | `'Toggle content'` | Names the collapse toggle; its state is announced from `aria-expanded`. |
| `actionLabel` | input | `string \| undefined` | `undefined` | Names the card's link or button when it has no `andes-card-title`, or overrides the title. |
| `cardClick` | output | `void` | — | The card's own link or button was activated. A native `(click)` on the host would also fire from the controls inside the card. |
| `tabList` | input | `readonly AndesCardTab[]` | `[]` | Tabs rendered at the bottom of `AndesCardHeader`. Empty (the default) renders no strip. |
| `activeTabKey` | two-way | `string \| undefined` | `undefined` | Two-way active tab key. Left unbound, the card manages it itself starting from the first enabled tab, so a static `activeTabKey="..."` doubles as an initial default; and `(activeTabKeyChange)` fires only on user selection, so it works as a tab-change handler. |
| `tabBarExtraContent` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Content rendered at the trailing end of the tab strip. |
| `tabLabelTemplate` | input | `TemplateRef<AndesCardTabLabelContext> \| undefined` | `undefined` | Replaces each tab's plain-text `label` with richer content (an icon, a count badge...). The template renders inside the tab button, so it should hold phrasing content only - no interactive elements. Left unset, tabs show their `label` text. |

Content slots: `default`

### `AndesCardAction`

Selector: `andes-card-action`

Places content (e.g. a button, badge or menu trigger) in the header's top-right corner. Must
be used as a child of `AndesCardHeader` - its own styling assumes that grid context.

Content slots: `default`

### `AndesCardActions`

Selector: `andes-card-actions`

A row of equal-width cells along the card's bottom edge, separated by vertical dividers. Each
direct child becomes one cell, so place one control (typically a ghost `AndesButton`) per action.
Separate from `AndesCardFooter`, which is a free-form padded row rather than a divided action
bar.

Content slots: `default`

### `AndesCardContent`

Selector: `andes-card-content`

Main body area for the card's primary content. It also plays three card-driven roles: it is
the region the parent card's `loading` skeleton replaces, the tab panel its header tabs
control, and the edge-to-edge container for `AndesCardGrid` cells.

Content slots: `default`

### `AndesCardDescription`

Selector: `andes-card-description`

Supporting/secondary text beneath the title. Declared ahead of `AndesCardHeader`, whose
`contentChild` query names it (see `AndesCardPanel` for why the order matters under JIT).

Content slots: `default`

### `AndesCardFooter`

Selector: `andes-card-footer`

Bottom section, typically for actions or secondary content.

Content slots: `default`

### `AndesCardGrid`

Selector: `andes-card-grid`

One cell of a divided grid laid out edge to edge inside `AndesCardContent`. Cells default to
three per row; set `--andes-card-grid-columns` on the card or content (or a `width` on an
individual cell) to change that.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `hoverable` | input | `boolean` | `true` | Defaults to `true` - grid cells lift on hover unless opted out. |

Content slots: `default`

### `AndesCardHeader`

Selector: `andes-card-header`

Groups the title, description and an optional header-corner action. Internally a two-column
grid so `AndesCardAction` can sit in the top-right regardless of where it appears in the
projected content, without extra markup juggling.

When the parent card has a `tabList`, the tab strip renders here, spanning both columns beneath
the title, inside the card head. AndesTabs isn't available to this package yet, so this is a
minimal internal strip implementing the WAI-ARIA tabs pattern (roving tabindex, arrow/Home/End
keys, automatic activation).

Content slots: `default`

### `AndesCardMeta`

Selector: `andes-card-meta`

An avatar beside a title + description block, typically placed in `AndesCardContent` under a
cover image. Title and description reuse `AndesCardTitle` / `AndesCardDescription` (so the title
keeps its real heading element) and the avatar is any element marked `slot="avatar"` - the same
`slot` attribute convention AndesButton uses for its icons. There is no Avatar component in this
package yet, so any image/icon/initials works.

Content slots: `[slot=avatar]`, `default`

### `AndesCardTitle`

Selector: `andes-card-title`

The card's primary heading. Renders a real `h2`-`h6` element (default `h3`) rather than a
styled `div`, so cards compose correctly into a page's heading outline without leaving the
heading level to the consumer, which is an easy accessibility gap to inherit by accident.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `level` | input | `AndesCardTitleLevel` | `3` | `numberAttribute` guards against the bare-attribute case: `<andes-card-title level="2">` (no square brackets) passes Angular the literal string `"2"`, and without this transform the strict `===` comparisons in the `@switch` above never match, silently falling through to `@default`. `numberAttribute` coerces to a real number and falls back to `3` (the default level) for anything that isn't a valid number (`NaN`, empty, non-numeric garbage). Out-of-range *numeric* input (e.g. `level="9"` or `level="0"`) is then clamped to the nearest valid bound (`2` or `6`) rather than left to fall through to `@default`'s `h3` - a value outside the documented `2`-`6` range is a request for "as high/low as this card goes", not a request for the arbitrary default. |

Content slots: `default`

## Types

```ts
type AndesCardSize = 'default' | 'sm';

interface AndesCardTab {
  /** Identifies the tab in `activeTabKey`; must be unique within the list. */
  readonly key: string;
  readonly label: string;
  readonly disabled?: boolean;
}

interface AndesCardTabLabelContext {
  readonly $implicit: AndesCardTab;
  readonly selected: boolean;
}

type AndesCardTitleLevel = 2 | 3 | 4 | 5 | 6;

type AndesCardType = 'default' | 'inner';

type AndesCardVariant = 'outlined' | 'borderless';
```

## Tokens it reads

`--andes-card-grid-columns`, `--andes-card-head-min-height`, `--andes-card-head-padding-block`, `--andes-card-spacing`, `--andes-card-tabs-fade-direction`, `--andes-card-tabs-fade-size`, `--andes-card-title-font-size`, `--andes-card-title-line-height`, `--andes-color-border`, `--andes-color-card`, `--andes-color-card-foreground`, `--andes-color-focus-ring`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-overlay`, `--andes-color-primary`, `--andes-color-primary-text`, `--andes-font-family`, `--andes-font-size-md`, `--andes-font-size-sm`, `--andes-font-weight-medium`, `--andes-motion-duration-mid`, `--andes-motion-duration-slow`, `--andes-motion-ease-in-out`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-16`, `--andes-px-2`, `--andes-px-4`, `--andes-radius-lg`, `--andes-radius-sm`, `--andes-size-14`, `--andes-size-5-5`, `--andes-size-6`, `--andes-size-8`, `--andes-size-9-5`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-tabs-card-background`, `--andes-tabs-card-selected-background`, `--andes-text-font-size`, `--andes-text-line-height`, `--andes-z-index-raised`, `--andes-z-index-raised-high`
