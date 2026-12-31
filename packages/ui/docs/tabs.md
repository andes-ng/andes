# tabs

## Use it for

Splitting related content into panels on the same screen, showing one at a time.

## Not for

- Picking a value or mode with no panel of its own: `andes-segmented`.
- Stages that are completed in order: `andes-steps`.
- Several sections open at once: `andes-accordion`.
- Links to other pages: HTML `<nav>` with `<a href>`.

## Import

```ts
import { AndesTabs, AndesTabsContent, AndesTabsContentLazy, AndesTabsList, AndesTabsTrigger } from '@andes-ng/ui';
```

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

## API

### `AndesTabs`

Selector: `andes-tabs`

Root of a compound Tabs widget implementing the WAI-ARIA APG "Tabs" pattern:

```html
<andes-tabs [(value)]="activeTab">
  <andes-tabs-list>
    <andes-tabs-trigger value="account">Account</andes-tabs-trigger>
    <andes-tabs-trigger value="password" disabled>Password</andes-tabs-trigger>
  </andes-tabs-list>
  <andes-tabs-content value="account">Account settings…</andes-tabs-content>
  <andes-tabs-content value="password">Password settings…</andes-tabs-content>
</andes-tabs>
```

…or, data-driven, `<andes-tabs [items]="tabs" />` (see {@link AndesTabsItem}).

`AndesTabs` owns the selected `value` and provides the shared {@link AndesListNavigation}
that `AndesTabsList`/`AndesTabsTrigger` use for roving-tabindex keyboard navigation;
`AndesTabsContent` reads `activeValue` to decide whether it is the shown panel. It also
renders the tab bar's chrome around the projected `<andes-tabs-list>`: the divider, the
`line`-type ink bar, scroll arrows once the tabs overflow, the `editable-card` add button
and the `tabBarExtraContent` slots - all *outside* the `role="tablist"` element, which
keeps nothing but tabs in it.

Once the tabs overflow, a "more" button next to the scroll arrows opens a menu of the tabs
scrolled out of view (optionally with a search field, or a consumer template). With
`draggable`, tabs can be dragged to a new place - or moved with `Alt`+`Shift`+arrow key -
and `(reorder)` reports the move for the consumer to apply.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | two-way | `string \| undefined` | `undefined` | The active tab's value. Two-way bindable (`[(value)]`) for a controlled Tabs; when left unbound, `AndesTabs` manages it itself, defaulting to the first enabled tab. A one-way `[value]` sets the initially active tab. |
| `orientation` | input | `AndesTabsOrientation` | `'horizontal'` | Which arrow keys navigate between tabs. Default `'horizontal'`. Superseded by {@link tabPosition} when that is set: `left`/`right` always mean vertical. On its own, `'vertical'` is shorthand for `tabPosition="left"`. |
| `tabPosition` | input | `AndesTabsPosition \| undefined` | `undefined` | Which side of the panels the tab bar sits on. Default: `'left'` when {@link orientation} is `'vertical'`, otherwise `'top'`. |
| `activationMode` | input | `AndesTabsActivationMode` | `'automatic'` | Whether arrow-key focus also selects a tab (`'automatic'`) or only `Enter`/`Space` does (`'manual'`). Default `'automatic'`, per the WAI-ARIA APG's recommendation for simple tabs whose panels are cheap to show. |
| `type` | input | `AndesTabsType` | `'line'` | Visual style of the tab bar. Default `'line'`. |
| `size` | input | `AndesTabsSize` | `'md'` | Preset tab size. Default `'md'`. |
| `centered` | input | `boolean` | `false` | Centers the tabs within the bar. |
| `stretch` | input | `boolean` | `false` | Stretches the tabs across the whole bar, each taking an equal share of its length. |
| `collapseBelow` | input | `number \| null` | `480` | The width of the Tabs, in px, below which a `left`/`right` bar moves to the top, so a vertical bar does not squeeze its panels on a phone or in a narrow container. `null` keeps the bar where `tabPosition` puts it. Default `480`. |
| `classNames` | input | `AndesTabsSemantic<Partial<Record<AndesTabsSemanticPart, string \| readonly string[]>>> \| null \| undefined` | `undefined` | Extra classes per part (`root`, `bar`, `list`, `trigger`, `indicator`, `panels`, `content`, `extra`, `more`, `moreMenu`, `add`), as an object or a function of the Tabs' props. |
| `styles` | input | `AndesTabsSemantic<Partial<Record<AndesTabsSemanticPart, Readonly<Record<string, string \| number>>>>> \| null \| undefined` | `undefined` | Inline styles per part, as an object or a function of the Tabs' props. |
| `tabBarGutter` | input | `number \| undefined` | `undefined` | Gap between tabs, in px. Default: the type's own spacing. |
| `animated` | input | `boolean \| AndesTabsAnimated` | `{ inkBar: true, tabPane: false, }` | Whether switching tabs animates. `true`/`false` toggles both parts; the object form sets them individually. Default `{ inkBar: true, tabPane: false }`. Both honor `prefers-reduced-motion`. |
| `motion` | input | `AndesTabsMotion \| undefined` | `undefined` | Timing of the sliding ink bar and thumb (`{ duration, easing }`), written to the `--andes-tabs-duration` and `--andes-tabs-easing` custom properties, which can also be set from CSS instead. Reduced-motion users never get a slide. |
| `indicator` | input | `AndesTabsIndicator \| undefined` | `undefined` | Customizes the `line`-type ink bar's length and alignment. |
| `destroyOnHidden` | input | `boolean` | `false` | Destroy an inactive panel's lazy content (see `AndesTabsContentLazy`) instead of keeping it - and its state - alive once it has been shown. Default `false`. |
| `items` | input | `readonly AndesTabsItem[] \| undefined` | `undefined` | Data-driven tabs, rendered in place of projected `<andes-tabs-list>`/`<andes-tabs-content>`. |
| `tabBarExtraContent` | input | `TemplateRef<unknown> \| AndesTabsExtraContent \| undefined` | `undefined` | Extra content inside the tab bar: a template (placed at the end) or `{ left, right }`. Projecting an element with `andesTabsExtraLeft`/`andesTabsExtraRight` works too. |
| `hideAdd` | input | `boolean` | `false` | Hides the `editable-card` add button. |
| `addIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Custom icon for the `editable-card` add button. |
| `removeIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Custom icon for every `editable-card` remove button (a trigger's `closeIcon` wins). |
| `addLabel` | input | `string` | `'Add tab'` | Accessible name of the `editable-card` add button. |
| `tabBarStyle` | input | `string \| Record<string, string \| number> \| null \| undefined` | `undefined` | Inline styles for the tab bar (e.g. `{ position: 'sticky', top: 0 }` for a bar that stays visible while a long panel scrolls). |
| `tabBarClass` | input | `string \| readonly string[] \| undefined` | `undefined` | Extra classes for the tab bar. |
| `draggable` | input | `boolean` | `false` | Lets the user reorder tabs by dragging them, or with `Alt`+`Shift`+arrow key on a focused tab. Only emits `(reorder)`; the consumer moves the tab in its own list. |
| `more` | input | `boolean` | `true` | Shows the "more" button that lists the tabs scrolled out of view once the bar overflows. Default `true`. |
| `moreIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Custom icon for the "more" button. Default: a horizontal ellipsis. |
| `moreTrigger` | input | `AndesTabsMoreTrigger` | `'click'` | Whether the overflow menu opens on click or on hover (a click still opens it, and moves focus into it). Default `'click'`. |
| `moreLabel` | input | `string` | `'More tabs'` | Accessible name of the "more" button and its menu. |
| `moreSearch` | input | `boolean` | `false` | Adds a search field that filters the overflow menu. |
| `moreSearchPlaceholder` | input | `string` | `'Search tabs'` | Placeholder (and accessible name) of the overflow menu's search field. |
| `moreTemplate` | input | `TemplateRef<AndesTabsMoreContext> \| undefined` | `undefined` | Replaces the overflow menu's content with a template; see {@link AndesTabsMoreContext}. |
| `edit` | output | `AndesTabsEditEvent` | — | `editable-card` only: `{ action: 'add' }` from the add button, `{ action: 'remove', key }` from a tab's remove button or the `Delete` key on a focused closable tab. |
| `tabClick` | output | `AndesTabsClickEvent` | — | Fires when a tab is clicked, before it is selected. |
| `tabScroll` | output | `AndesTabsScrollEvent` | — | Fires whenever an overflowing tab bar scrolls (arrows, wheel, touch or focus). |
| `reorder` | output | `AndesTabsReorderEvent` | — | `draggable` only: a tab was dropped at a new index, or moved with the keyboard. |

Content slots: `[andesTabsExtraLeft]`, `andes-tabs-list`, `[andesTabsExtraRight]`, `default`

### `AndesTabsContent`

Selector: `andes-tabs-content`

The `role="tabpanel"` shown when its `value` matches the parent `AndesTabs`'s active tab.

Inactive panels stay mounted but carry the native `hidden` attribute rather than being
merely visually hidden with CSS - `hidden` removes them from the accessibility tree (and
from hit-testing/tab order) the same way fully unmounting them would, while preserving
their component state across tab switches. Content inside an `andesTabsContentLazy`
template additionally renders on first activation and can be destroyed when hidden.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | input | `string` | `required` | Matches the `AndesTabsTrigger` whose panel this is. |
| `destroyOnHidden` | input | `boolean \| undefined` | `undefined` | Overrides the parent Tabs' `destroyOnHidden` for this panel's lazy content. |
| `forceRender` | input | `boolean` | `false` | Render lazy content before the panel is first shown, instead of on first activation. |

Content slots: `default`

### `AndesTabsContentLazy`

Selector: `[andesTabsContentLazy]`

Marks an `<ng-template>` inside `<andes-tabs-content>` as that panel's *lazy* content:

```html
<andes-tabs-content value="report">
  <ng-template andesTabsContentLazy><app-expensive-report /></ng-template>
</andes-tabs-content>
```

Lazy content is created the first time its panel is shown - not up front - and is then
kept alive (state included) while the panel is hidden, unless `destroyOnHidden` asks for
it to be torn down instead. Plain projected content, by contrast, is created by the
consumer's own template before Tabs ever sees it, so it is always rendered and can only be
hidden, never destroyed.

### `AndesTabsList`

Selector: `andes-tabs-list`

The `role="tablist"` container for a set of `AndesTabsTrigger`s.

Hosts `AndesListNavigationKeys` directly on its own host element (via `hostDirectives`),
which is the element that owns real DOM focus in roving-tabindex mode - so this is where
`keydown` is captured and forwarded to the shared `AndesListNavigation`.

The parent `AndesTabs` projects this element into its tab bar (inside the scrollable nav,
next to the ink bar); the divider line, scroll arrows and add button all live in the bar
around it, so this element only ever contains tabs.

It is also the drop list of a `draggable` Tabs. The CDK drop list is always attached (a
host directive cannot be conditional) but stays disabled unless the parent Tabs is
`draggable`, so an ordinary tab bar never starts a drag.

Content slots: `default`

### `AndesTabsTrigger`

Selector: `andes-tabs-trigger`

One `role="tab"` trigger inside an `AndesTabsList`. Renders the real, focusable `<button>`
in its own template (the `andesListNavigationItem` primitive needs to sit on a genuinely
focusable element) and reacts to the shared `AndesListNavigation`'s active item to
implement "automatic activation": in that mode, arrow-key focus lands here and selection
follows it, with no click or `Enter`/`Space` required.

The button's `id` is left entirely to `andesListNavigationItem` (it assigns one whether or
not this component also tried to); `AndesTabsContent` reads it back via {@link elementId}
for `aria-labelledby` rather than this component minting a competing one.

In an `editable-card` Tabs a closable trigger also renders a remove button *next to* (never
inside) its tab button. That button is pointer-only - `tabindex="-1"` and `aria-hidden` -
because the WAI-ARIA APG's keyboard equivalent is the `Delete` key on the focused tab
(advertised through `aria-keyshortcuts`), and a second focusable control inside the
`tablist` would break its single-tab-stop roving model.

Each trigger is also a CDK drag item for a `draggable` Tabs (see `AndesTabsList`); the
drag stays disabled unless the parent Tabs is `draggable`, and always for a disabled tab.
`Alt`+`Shift`+arrow key is the keyboard alternative to dragging: it asks to move the
focused tab one step along the bar.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | input | `string` | `required` | Identifies which panel this trigger controls; matches an `AndesTabsContent`'s `value`. |
| `disabled` | input | `boolean` | `false` | Disables the trigger: skipped by keyboard navigation and by the default-tab fallback. |
| `icon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | An icon rendered before the label. Projecting an icon into the label works too. |
| `ariaLabel` | input | `string \| undefined` | `undefined` | The tab's accessible name, for a tab with an icon and no visible text. |
| `closable` | input | `boolean` | `true` | `editable-card` only: whether this tab shows its remove button. Default `true`. |
| `closeIcon` | input | `TemplateRef<unknown> \| null \| undefined` | `undefined` | `editable-card` only: a custom remove icon, overriding the Tabs-level `removeIcon`; `null` hides the remove button, like `[closable]="false"`. |

Content slots: `default`

## Types

```ts
type AndesTabsActivationMode = 'automatic' | 'manual';

interface AndesTabsAnimated {
  /** Whether the ink bar (and the thumb of the `pill` and `segmented` types) slides between
   * tabs. Default `true`. */
  inkBar?: boolean;
  /**
   * How a newly shown panel enters: `true` or `'fade'` fades in, `'slide'` also moves in from
   * the side the new tab sits on. Default `false`.
   */
  tabPane?: boolean | 'fade' | 'slide';
}

interface AndesTabsClickEvent {
  key: string;
  event: MouseEvent;
}

type AndesTabsEditEvent =
  | { action: 'add'; event: Event }
  | { action: 'remove'; key: string; event: Event };

interface AndesTabsExtraContent {
  left?: TemplateRef<unknown>;
  right?: TemplateRef<unknown>;
}

interface AndesTabsIndicator {
  /**
   * The ink bar's length in px, or a function of the active tab's own length (its width, or
   * its height for a vertical bar). Default: the full length of the tab.
   */
  size?: number | ((origin: number) => number);
  /** Where a shorter-than-the-tab ink bar sits along the tab. Default `'center'`. */
  align?: 'start' | 'center' | 'end';
  /** The ink bar's thickness in px. Default 2. */
  thickness?: number;
}

interface AndesTabsItem {
  /** Unique key; becomes the trigger/panel `value`. */
  key: string;
  /** The tab's label. */
  label: string | TemplateRef<unknown>;
  /** An icon rendered before the label. */
  icon?: TemplateRef<unknown>;
  /** The tab's accessible name, for a tab with an icon and no visible text. */
  ariaLabel?: string;
  /** The panel's content. Always rendered lazily - see `AndesTabsContentLazy`. */
  content?: string | TemplateRef<unknown>;
  disabled?: boolean;
  /** Whether an `editable-card` tab shows its remove button. Default `true`. */
  closable?: boolean;
  /** Custom remove icon; `null` hides the remove button. */
  closeIcon?: TemplateRef<unknown> | null;
  /** Overrides the Tabs-level `destroyOnHidden` for this panel. */
  destroyOnHidden?: boolean;
  /** Render the panel before it is first activated, instead of lazily on first activation. */
  forceRender?: boolean;
}

interface AndesTabsMoreContext {
  /** The tabs currently out of view. */
  $implicit: readonly AndesTabsMoreTab[];
  /** Selects a tab, closes the menu and focuses the tab. */
  select: (key: string) => void;
  /** Closes the menu. */
  close: () => void;
}

interface AndesTabsMoreTab {
  key: string;
  /** The tab's visible text. */
  label: string;
  icon: TemplateRef<unknown> | undefined;
  disabled: boolean;
  /** Whether the tab shows a remove button (`editable-card` only). */
  removable: boolean;
  selected: boolean;
}

type AndesTabsMoreTrigger = 'click' | 'hover';

interface AndesTabsMotion {
  /** Milliseconds (a number) or any CSS time such as `'0.3s'`. `0` snaps without sliding. */
  duration?: number | string;
  /** Any CSS easing function, e.g. `'ease-in-out'` or `'cubic-bezier(0.2, 0, 0, 1)'`. */
  easing?: string;
}

type AndesTabsOrientation = 'horizontal' | 'vertical';

type AndesTabsPosition = 'top' | 'bottom' | 'left' | 'right';

interface AndesTabsReorderEvent {
  key: string;
  previousIndex: number;
  currentIndex: number;
}

interface AndesTabsScrollEvent {
  direction: 'left' | 'right' | 'top' | 'bottom';
}

type AndesTabsSize = 'sm' | 'md' | 'lg';

type AndesTabsType =
  'line' | 'card' | 'editable-card' | 'pill' | 'segmented';
```

## Tokens it reads

`--andes-color-accent`, `--andes-color-accent-foreground`, `--andes-color-accent-hover`, `--andes-color-background`, `--andes-color-border`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-input`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-primary`, `--andes-color-primary-text`, `--andes-duration-fast`, `--andes-ease-in`, `--andes-em-1`, `--andes-font-family`, `--andes-font-size-sm`, `--andes-font-weight-medium`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-motion-duration-slow`, `--andes-motion-duration-slower`, `--andes-motion-ease-in-out`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-lg`, `--andes-radius-md`, `--andes-radius-sm`, `--andes-shadow-md`, `--andes-shadow-raised`, `--andes-shadow-sm`, `--andes-size-0-5`, `--andes-size-0-75`, `--andes-size-1`, `--andes-size-1-5`, `--andes-size-1-75`, `--andes-size-2`, `--andes-size-2-25`, `--andes-size-2-5`, `--andes-size-2-75`, `--andes-size-3`, `--andes-size-3-5`, `--andes-size-4`, `--andes-size-40`, `--andes-size-5`, `--andes-size-6`, `--andes-size-8`, `--andes-size-80`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-swatch-black`, `--andes-tabs-card-background`, `--andes-tabs-card-selected-background`, `--andes-tabs-duration`, `--andes-tabs-easing`, `--andes-tabs-fade-direction`, `--andes-tabs-fade-size`, `--andes-tabs-indicator-color`, `--andes-tabs-indicator-size`, `--andes-tabs-mask-opaque`, `--andes-tabs-shadow`, `--andes-tabs-shadow-md-fallback`, `--andes-tabs-thumb-bg`, `--andes-tabs-thumb-border`, `--andes-tabs-thumb-fg`, `--andes-tabs-thumb-shadow`, `--andes-tabs-track-bg`, `--andes-text-font-size`, `--andes-text-line-height`, `--andes-z-index-lifted`
