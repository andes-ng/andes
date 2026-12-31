# breadcrumb

## Use it for

Showing where the current page sits in a hierarchy, with links back to each ancestor. Long trails can collapse into a menu.

## Not for

- Progress through the stages of a task: `andes-steps`.
- Switching between sibling views: `andes-tabs`.
- Moving through pages of results: `andes-pagination`.

## Import

```ts
import { AndesBreadcrumb, AndesBreadcrumbEllipsis, AndesBreadcrumbItem, AndesBreadcrumbLink, AndesBreadcrumbList, AndesBreadcrumbPage, AndesBreadcrumbSeparator } from '@andes-ng/ui';
```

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

## API

### `AndesBreadcrumb`

Selector: `andes-breadcrumb`

Root of a breadcrumb trail. Renders a `<nav>` landmark, defaulting `aria-label` to
`"breadcrumb"` per the ARIA Authoring Practices convention; override it for localization
(e.g. `aria-label="Ruta de navegación"`).

Two ways to fill it:

- **Projected parts** - author the `<ol andesBreadcrumbList>` yourself (full control, e.g.
  `routerLink` on each `<a andesBreadcrumbLink>`).
- **`[items]`** - data-driven API: pass an array of crumbs (`title`, `icon`, `href`/`path`/
  `target`, `disabled`, `menu`, `dropdownProps`, `onClick`, `className`) and separator entries,
  and the root renders the list, marks the last crumb as the current page, and collapses long
  trails into an ellipsis dropdown when `maxItems` is set. Projected content is ignored while
  `items` is set.

`classNames` and `styles` add classes and inline styles to the trail's parts (`root`, `list`,
`item`, `link`, `separator`, `ellipsis`, `menu`), in either mode.

@example Projected parts
<andes-breadcrumb>
  <ol andesBreadcrumbList>
    <li andesBreadcrumbItem><a andesBreadcrumbLink href="/">Home</a></li>
    <li andesBreadcrumbSeparator></li>
    <li andesBreadcrumbItem><span andesBreadcrumbPage>Settings</span></li>
  </ol>
</andes-breadcrumb>

@example Items, with router links via `itemRender`
<andes-breadcrumb [items]="crumbs" [params]="{ id: 42 }" [itemRender]="crumb" />
<ng-template #crumb let-item let-title="title" let-paths="paths" let-last="last">
  @if (last) { <span andesBreadcrumbPage>{{ title }}</span> }
  @else { <a andesBreadcrumbLink [routerLink]="['/'].concat(paths)">{{ title }}</a> }
</ng-template>

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `aria-label` | input | `string` | `'breadcrumb'` | — |
| `items` | input | `readonly AndesBreadcrumbItemType[] \| undefined` | `undefined` | Data-driven crumbs. While set, the root renders the list itself and ignores projected content; leave it unset to author the parts by hand. |
| `params` | input | `Readonly<Record<string, string \| number \| null \| undefined>>` | `{}` | Values for `:param` placeholders in `items`' `path`s and `title`s. |
| `separator` | input | `AndesBreadcrumbSeparatorContent \| undefined` | `undefined` | The trail's separator: text (`'/'`, `'>'`) or a template (an icon). Defaults to a chevron; `''` renders none. Applies to `[items]` mode and to every empty `andesBreadcrumbSeparator` in projected mode. |
| `itemRender` | input | `TemplateRef<AndesBreadcrumbItemRenderContext> \| undefined` | `undefined` | Renders each `[items]` crumb's content instead of the default link/page - typically to use `routerLink`. Receives `AndesBreadcrumbItemRenderContext`. The template owns the whole crumb, so it also decides how the `last` one looks (use `andesBreadcrumbPage` for `aria-current`) and handles its own clicks. |
| `classNames` | input | `Partial<Record<AndesBreadcrumbPart, string>> \| null` | `null` | Classes for the parts: `root` (this element), `list`, `item`, `link`, `separator`, `ellipsis` and the dropdown's `menu`, as `{ link: 'my-link', separator: 'my-sep' }`. They add to a part's own classes and to an item's `className`. |
| `styles` | input | `Partial<Record<AndesBreadcrumbPart, Record<string, string \| number>>> \| null` | `null` | Inline styles for the same parts, as `{ link: { fontWeight: 600 } }`. |
| `dropdownIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Replaces the caret of crumbs that have a `menu`. |
| `maxItems` | input | `number \| undefined` | `undefined` | Collapses the middle of the trail into an ellipsis dropdown when there are more than this many crumbs. Unset (the default) never collapses. |
| `itemsBeforeCollapse` | input | `number` | `1` | Crumbs kept before the ellipsis when collapsed. Default `1`. |
| `itemsAfterCollapse` | input | `number` | `1` | Crumbs kept after the ellipsis when collapsed. Default `1`. |
| `ellipsisLabel` | input | `string` | `'More'` | Accessible name of the collapse ellipsis. Defaults to `'More'`. |
| `menuLabel` | input | `string` | `'Show menu'` | Accessible name of the caret-only button next to a crumb that has both a link and a `menu`, read out after the crumb's title (`'Components: Show menu'`). Defaults to `'Show menu'`. |
| `itemClick` | output | `AndesBreadcrumbItemClickEvent` | — | Emits when a default-rendered `[items]` crumb is clicked - including from the collapse ellipsis' dropdown. Fires after the item's own `onClick`. |
| `menuClick` | output | `AndesBreadcrumbMenuClickEvent` | — | Emits when an entry of a crumb's `menu` is activated. Fires after the entry's `onClick`. |
| `menuOpenChange` | output | `AndesBreadcrumbMenuOpenChangeEvent` | — | Emits when a crumb's `menu` opens or closes. Fires after the item's `dropdownProps.onOpenChange`. |

Content slots: `default`

### `AndesBreadcrumbEllipsis`

Selector: `andes-breadcrumb-ellipsis`

A collapsed-state indicator for long trails, meant to sit inside an `andesBreadcrumbItem`
(`<li andesBreadcrumbItem><andes-breadcrumb-ellipsis /></li>`) - visually a "more" icon with
`sr-only` text. `AndesBreadcrumb`'s `maxItems` renders one automatically in `[items]` mode.

It has two modes, and which one applies is decided entirely by whether `items` is non-empty, so
the interactive mode is purely additive:

- **Static (default, `items` empty).** A decorative glyph: `role="presentation"` /
  `aria-hidden="true"` on the host make the whole thing invisible to assistive tech (so the
  `sr-only` text is not exposed either). This is still the right mode when the consumer wants
  to wrap the ellipsis in their OWN `[andesDropdownMenuTrigger]` and author the menu
  themselves.
- **Interactive (`items` non-empty).** The glyph becomes the trigger of an `AndesDropdownMenu`
  listing the hidden crumbs. The decorative `role`/`aria-hidden` are dropped (a focusable
  control inside an `aria-hidden` subtree is exactly the "hidden but focusable" error axe flags),
  and the `sr-only` text becomes the trigger's accessible name.

@example Interactive - the ellipsis owns the menu
<li andesBreadcrumbItem>
  <andes-breadcrumb-ellipsis [items]="hiddenCrumbs" (itemSelected)="go($event)" />
</li>

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `items` | input | `readonly AndesBreadcrumbMenuItem[]` | `[]` | The crumbs collapsed behind this "...". Empty (the default) keeps the static, non-interactive glyph; anything else turns it into a dropdown menu trigger. |
| `label` | input | `string` | `'More'` | Accessible name of the trigger, and the `sr-only` text of the static glyph. Defaults to `'More'`; override it for localization, the same way `AndesBreadcrumb`'s own `aria-label` is overridden. |
| `itemSelected` | output | `AndesBreadcrumbMenuItem` | — | Emits the hidden crumb that was activated, by click, Enter or Space. |

Content slots: `default`

### `AndesBreadcrumbItem`

Selector: `li[andesBreadcrumbItem]`

An `<li>` wrapping one crumb - a link, the current page, a separator, or an ellipsis.

### `AndesBreadcrumbLink`

Selector: `a[andesBreadcrumbLink]`

The clickable `<a>` for a non-current crumb. A plain styling attribute, deliberately not a
polymorphic primitive - apply it directly to a router's own anchor (e.g. `routerLink`) the same
way `andesButtonPrimitive` attaches to a plain `<a>`.

### `AndesBreadcrumbList`

Selector: `ol[andesBreadcrumbList]`

The `<ol>` that lays out crumbs in a row and wraps them on overflow.

### `AndesBreadcrumbPage`

Selector: `span[andesBreadcrumbPage]`

A non-interactive `<span>` representing the current/last crumb. Carries `role="link"`,
`aria-disabled="true"` and `aria-current="page"` so it visually matches the rest of the trail
while assistive tech still gets an explicit "this is where you are" signal - an accessibility
detail that is easy to miss.

### `AndesBreadcrumbSeparator`

Selector: `li[andesBreadcrumbSeparator]`

An `<li role="presentation" aria-hidden="true">` divider between items.

What it renders, in order of precedence:
1. Its own static children (an icon, `/`, `>`, ...) - never touched.
2. Its own `[andesBreadcrumbSeparator]` value - a string or a `TemplateRef` - which is how a
   single position overrides the trail's separator.
3. The enclosing `AndesBreadcrumb`'s `separator` input (an empty string renders nothing).
4. A default chevron, lucide's `chevron-right`.

A plain `@Directive` has no template of its own to project into, so 2-4 are inserted
imperatively via `Renderer2` - the same technique `AndesButton` already uses for its ripple -
and only when the host was still empty after the first render, so an author-provided separator
is never touched. It re-renders when the input or the root's `separator` changes.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `andesBreadcrumbSeparator` | input | `AndesBreadcrumbSeparatorContent \| undefined` | `undefined` | This separator's own content, overriding the root's `separator`. The bare attribute (`<li andesBreadcrumbSeparator>`) binds `''`, which means "inherit". |

## Types

```ts
type AndesBreadcrumbDropdownAlign = 'start' | 'center' | 'end';

interface AndesBreadcrumbDropdownProps {
  /** Side of the crumb the panel opens on. Default `'bottom'`. */
  readonly side?: AndesBreadcrumbDropdownSide;
  /** Alignment along that side. Default `'start'`. */
  readonly align?: AndesBreadcrumbDropdownAlign;
  /** Keeps the caret but stops the menu from opening (the trigger is a disabled button). */
  readonly disabled?: boolean;
  /** Extra class(es) for the floating panel, which renders at the end of `<body>`. */
  readonly panelClass?: string;
  /** Called with `true` when the menu opens and `false` when it closes. */
  readonly onOpenChange?: (open: boolean) => void;
}

type AndesBreadcrumbDropdownSide = 'top' | 'bottom' | 'left' | 'right';

interface AndesBreadcrumbItemClickEvent {
  readonly item: AndesBreadcrumbRouteItem;
  /** Index of the item in `items`. */
  readonly index: number;
  readonly event: MouseEvent;
}

interface AndesBreadcrumbItemRenderContext {
  /** The crumb being rendered. */
  readonly $implicit: AndesBreadcrumbRouteItem;
  readonly item: AndesBreadcrumbRouteItem;
  /** `title` with `:param` placeholders already replaced. */
  readonly title: string;
  /** The root's `params`. */
  readonly params: AndesBreadcrumbParams;
  /** The root's whole `items` array. */
  readonly items: readonly AndesBreadcrumbItemType[];
  /**
   * Interpolated path segments of this crumb and every one before it that has a `path` - join
   * them for a `routerLink` (`'/' + paths.join('/')`, or pass the array with a leading `'/'`).
   */
  readonly paths: readonly string[];
  /** The resolved link target (`path`-derived or `href`), if any. */
  readonly href: string | undefined;
  /** Whether this is the last crumb, i.e. the current page. */
  readonly last: boolean;
  /**
   * Whether the crumb has a `menu`. Its rendered content then sits INSIDE the dropdown's trigger
   * `<button>`, so render text rather than a link there.
   */
  readonly hasMenu: boolean;
}

type AndesBreadcrumbItemType =
  AndesBreadcrumbRouteItem | AndesBreadcrumbSeparatorItem;

interface AndesBreadcrumbMenuClickEvent {
  /** The crumb whose menu the entry belongs to. */
  readonly item: AndesBreadcrumbRouteItem;
  readonly menuItem: AndesBreadcrumbMenuItem;
  readonly event: MouseEvent;
}

interface AndesBreadcrumbMenuDivider {
  readonly type: 'divider';
  readonly key?: string | number;
}

type AndesBreadcrumbMenuEntry =
  | AndesBreadcrumbMenuItem
  | AndesBreadcrumbMenuDivider
  | AndesBreadcrumbMenuGroup;

interface AndesBreadcrumbMenuGroup {
  readonly type: 'group';
  readonly key?: string | number;
  /** Heading rendered above the group's entries. */
  readonly label: string;
  readonly children: readonly AndesBreadcrumbMenuItem[];
}

interface AndesBreadcrumbMenuItem {
  readonly type?: 'item';
  /** Stable identity for `@for` tracking, also handy to tell entries apart in `(menuClick)`. */
  readonly key?: string | number;
  /** Visible text of the entry, also used for typeahead. */
  readonly label: string;
  /**
   * Target of the hyperlink. When set, the entry renders an `<a>` so it keeps real link semantics
   * (middle-click, "copy link address", browser status bar); when omitted, the entry is text-only
   * and navigation is left to `onClick` / the outputs.
   */
  readonly href?: string;
  /**
   * Browsing context of an `href` entry (e.g. `'_blank'`). A `'_blank'` entry also gets
   * `rel="noopener noreferrer"`, so the opened page cannot reach back into this one.
   */
  readonly target?: string;
  /** A leading icon. Decorative: the `label` stays the entry's accessible name. */
  readonly icon?: TemplateRef<unknown>;
  /** Styles the entry as a destructive action (danger color). */
  readonly danger?: boolean;
  /** Whether the entry is present but not selectable. */
  readonly disabled?: boolean;
  /**
   * Called when the entry is activated by click, Enter or Space. Always receives a real
   * `MouseEvent` (keyboard activation is forwarded as a click on the entry), so
   * `event.preventDefault()` cancels an `href` entry's native navigation - e.g. to hand it to a
   * router instead.
   */
  readonly onClick?: (event: MouseEvent) => void;
}

interface AndesBreadcrumbMenuOpenChangeEvent {
  /** The crumb whose menu opened or closed. */
  readonly item: AndesBreadcrumbRouteItem;
  readonly open: boolean;
}

type AndesBreadcrumbParams = Readonly<
  Record<string, string | number | null | undefined>
>;

type AndesBreadcrumbPart =
  'root' | 'list' | 'item' | 'link' | 'separator' | 'ellipsis' | 'menu';

interface AndesBreadcrumbRouteItem {
  readonly type?: 'item';
  /**
   * Visible content: text, whose `:param` placeholders are replaced from the root's `params`, or
   * a template for markup (a badge, a bold word...), which receives
   * {@link AndesBreadcrumbItemRenderContext} with an empty `title`. The collapse dropdown and
   * the name of a menu button need plain text, so give a template crumb an `ariaLabel` too.
   */
  readonly title?: string | TemplateRef<AndesBreadcrumbItemRenderContext>;
  /**
   * A leading icon (a template, e.g. an `ng-icon`), rendered before `title` inside the crumb's
   * link, page or text. Decorative - pair an icon-only crumb with `ariaLabel`.
   */
  readonly icon?: TemplateRef<unknown>;
  /**
   * Accessible name of an icon-only crumb (no `title`), rendered as visually hidden text so it is
   * read out wherever the crumb is. Also the label of a crumb whose `title` is a template in the
   * collapse ellipsis' dropdown and in the name of its menu button. Ignored when `title` is text.
   */
  readonly ariaLabel?: string;
  /** Target of the crumb's link. Ignored when `path` is set. */
  readonly href?: string;
  /**
   * Browsing context of the crumb's link (e.g. `'_blank'`). A `'_blank'` link also gets
   * `rel="noopener noreferrer"`, so the opened page cannot reach back into this one.
   */
  readonly target?: string;
  /**
   * Shows the crumb as plain, dimmed text that cannot be activated (no link, no hover). With a
   * `menu` it keeps the caret but the menu cannot open. The last crumb is the current page and
   * is never shown as disabled.
   */
  readonly disabled?: boolean;
  /**
   * A path segment joined onto the segments of every previous item that has one, so
   * `[{path: 'users'}, {path: ':id'}]` links to `/users` and `/users/42`. `:param` placeholders are
   * replaced from `params`. Takes precedence over `href`.
   */
  readonly path?: string;
  /**
   * Turns the crumb into a dropdown trigger (label + caret) listing `menu.items` - entries,
   * dividers and labelled groups. A crumb that also has a link (`href` / `path`) and is not the
   * last one keeps the link and gets a separate caret button that opens the menu.
   */
  readonly menu?: { readonly items: readonly AndesBreadcrumbMenuEntry[] };
  /** Placement, panel class, disabled state and open/close callback of the crumb's `menu`. */
  readonly dropdownProps?: AndesBreadcrumbDropdownProps;
  /** Called when the crumb (or its entry in the collapsed ellipsis menu) is clicked. */
  readonly onClick?: (event: MouseEvent) => void;
  /** Extra class(es) for the crumb's `<li>`. */
  readonly className?: string;
  /** Stable identity for `@for` tracking. Defaults to the item's index. */
  readonly key?: string | number;
}

type AndesBreadcrumbSeparatorContent = string | TemplateRef<unknown>;

interface AndesBreadcrumbSeparatorItem {
  readonly type: 'separator';
  /** Defaults to the root's `separator` (or the chevron). */
  readonly separator?: AndesBreadcrumbSeparatorContent;
}
```

## Tokens it reads

`--andes-color-accent`, `--andes-color-accent-hover`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-muted-foreground`, `--andes-font-family`, `--andes-font-weight-medium`, `--andes-motion-duration-slow`, `--andes-motion-ease-in-out`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-sm`, `--andes-size-3-5`, `--andes-size-4`, `--andes-size-6`, `--andes-space-1`, `--andes-space-2`, `--andes-text-font-size`, `--andes-text-line-height`
