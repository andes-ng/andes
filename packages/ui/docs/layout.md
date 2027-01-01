# layout

## Use it for

The frame of a screen: a header, content and footer, with an optional collapsible side column (`andes-layout`), or an
application shell with a navigation sidebar that collapses to icons, slides away or becomes an overlay on a phone
(`andes-sidebar-provider`).

## Not for

- Columns of content that reflow by breakpoint: CSS grid or flex.
- A panel that appears over the page for one task: `andes-sheet` or `andes-drawer`.
- A short list of actions behind a button: `andes-dropdown-menu`.

## Import

```ts
import { AndesLayout, AndesLayoutContent, AndesLayoutFooter, AndesLayoutHeader, AndesLayoutSider, AndesSidebar, AndesSidebarContent, AndesSidebarFooter, AndesSidebarGroup, AndesSidebarGroupLabel, AndesSidebarHeader, AndesSidebarInset, AndesSidebarMenu, AndesSidebarMenuBadge, AndesSidebarMenuButton, AndesSidebarMenuItem, AndesSidebarMenuSub, AndesSidebarProvider, AndesSidebarSeparator, AndesSidebarTrigger } from '@andes-ng/ui';
```

## Example

```html
<andes-sidebar-provider>
  <andes-sidebar collapsible="icon" label="Main navigation">
    <andes-sidebar-content>
      <andes-sidebar-group>
        <andes-sidebar-group-label>Platform</andes-sidebar-group-label>
        <andes-sidebar-menu>
          <andes-sidebar-menu-item>
            <andes-sidebar-menu-button
              href="/orders"
              tooltip="Orders"
              [active]="true"
              ><span>Orders</span></andes-sidebar-menu-button
            >
          </andes-sidebar-menu-item>
        </andes-sidebar-menu>
      </andes-sidebar-group>
    </andes-sidebar-content>
  </andes-sidebar>
  <andes-sidebar-inset
    ><andes-sidebar-trigger /> Page content</andes-sidebar-inset
  >
</andes-sidebar-provider>
```

## API

### `AndesLayout`

Selector: `andes-layout`

The page frame: a column of `andes-layout-header`, `andes-layout-content` and
`andes-layout-footer`, or a row when it holds an `andes-layout-sider` (detected from its
content, or forced with `hasSider`). Layouts nest, so a sider can sit beside a layout that has
its own header, content and footer.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `hasSider` | input | `boolean` | `false` | Lays children out in a row even if the sider is wrapped and cannot be detected. |

Content slots: `default`

### `AndesLayoutContent`

Selector: `andes-layout-content`

The main region of an `andes-layout`: takes the remaining space and may shrink below its content.

Content slots: `default`

### `AndesLayoutFooter`

Selector: `andes-layout-footer`

The bottom bar of an `andes-layout`; `position` works as on the header, anchored to the bottom.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `position` | input | `AndesLayoutPosition` | `'static'` | — |

Content slots: `default`

### `AndesLayoutHeader`

Selector: `andes-layout-header`

The top bar of an `andes-layout`. `position="sticky"` keeps it at the top while the page
scrolls; `fixed` pins it to the viewport and keeps its space in the flow, so content never
slides underneath. A fixed bar spans the viewport - give it room for a fixed sider with
`--andes-layout-fixed-offset-start`.

Height comes from `--andes-layout-header-height` (default 3.5rem).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `position` | input | `AndesLayoutPosition` | `'static'` | — |

Content slots: `default`

### `AndesLayoutSider`

Selector: `andes-layout-sider`

A side column of an `andes-layout`, collapsible to a narrow rail (`collapsedWidth`) or to
nothing (`collapsedWidth="0"`, which adds a tab at the edge to bring it back).

- `collapsed` is a two-way model; `collapsible` shows the built-in toggle at the bottom, and a
  custom one can be passed as `trigger` (a template; `null` hides the built-in one).
- `breakpoint` collapses it automatically below that width and reports it through
  `breakpointChange`. A manual toggle still works afterwards.
- `side="end"` moves its border and edge tab to the other edge; `reverseArrow` flips the
  toggle's arrow to match.
- `position`: `sticky` keeps it in view while the page scrolls, `fixed` pins it to the viewport
  while a placeholder keeps its width in the flow.

What the sider shows while collapsed is up to its content: the host carries `data-collapsed`.
The width animates for 200ms and is instant under `prefers-reduced-motion`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `collapsed` | two-way | `boolean` | `false` | — |
| `collapsible` | input | `boolean` | `false` | Shows the built-in toggle at the bottom of the sider. |
| `width` | input | `string \| number` | `240` | Pixels for a number, any CSS length for a string. |
| `collapsedWidth` | input | `string \| number` | `64` | — |
| `breakpoint` | input | `AndesLayoutBreakpoint \| undefined` | `undefined` | Collapses automatically while the viewport is narrower than this breakpoint. |
| `reverseArrow` | input | `boolean` | `false` | — |
| `theme` | input | `AndesLayoutSiderTheme` | `'light'` | — |
| `side` | input | `AndesLayoutSiderSide` | `'start'` | Which edge of the layout the sider sits on: decides its border and where the edge tab goes. |
| `position` | input | `AndesLayoutPosition` | `'static'` | — |
| `trigger` | input | `TemplateRef<unknown> \| null \| undefined` | `undefined` | Replaces the built-in toggle's arrow; `null` removes the built-in toggle entirely. |
| `label` | input | `string` | `'Sidebar'` | Accessible name of the sider's region. |
| `collapseLabel` | input | `string` | `'Collapse sidebar'` | Accessible name of the toggle while the sider is expanded and collapsed. |
| `expandLabel` | input | `string` | `'Expand sidebar'` | — |
| `breakpointChange` | output | `boolean` | — | Emits `true` when the viewport drops below `breakpoint`, `false` when it climbs back. |

Content slots: `default`

### `AndesSidebar`

Selector: `andes-sidebar`

The sidebar of an app shell, inside an `andes-sidebar-provider`.

- `side`: `start` or `end`. `variant`: a flush `sidebar`, a `floating` card, or `inset` (the
  page content becomes a rounded card beside it).
- `collapsible`: `icon` shrinks to an icon rail, `offcanvas` slides out of view, `none` never
  collapses. Both desktop transitions are 200ms, and a placeholder in the flow animates in step
  with the panel so the page never jumps.
- Below the provider's `mobileBreakpoint` it becomes a modal overlay with a scrim: focus moves
  in, Tab stays inside, Escape or a click on the scrim closes it and focus goes back.

Put `andes-sidebar-header`, `-content` and `-footer` inside; build the navigation from
`andes-sidebar-group`, `andes-sidebar-menu` and `andes-sidebar-menu-button`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `side` | input | `AndesSidebarSide` | `'start'` | — |
| `variant` | input | `AndesSidebarVariant` | `'sidebar'` | — |
| `collapsible` | input | `AndesSidebarCollapsible` | `'offcanvas'` | — |
| `label` | input | `string` | `'Sidebar'` | Accessible name of the sidebar region (and of the dialog on mobile). |

Content slots: `default`

### `AndesSidebarContent`

Selector: `andes-sidebar-content`

The scrolling middle of a sidebar.

Content slots: `default`

### `AndesSidebarFooter`

Selector: `andes-sidebar-footer`

Bottom region of a sidebar: the account menu, a help link. Stays visible while the content scrolls.

Content slots: `default`

### `AndesSidebarGroup`

Selector: `andes-sidebar-group`

A section of the sidebar; named by its `andes-sidebar-group-label` when it has one.

Content slots: `default`

### `AndesSidebarGroupLabel`

Selector: `andes-sidebar-group-label`

The heading of a group; it fades out while the sidebar is collapsed to icons.

Content slots: `default`

### `AndesSidebarHeader`

Selector: `andes-sidebar-header`

Top region of a sidebar: a logo, a workspace switcher. Stays visible while the content scrolls.

Content slots: `default`

### `AndesSidebarInset`

Selector: `andes-sidebar-inset`

The page next to a sidebar. With `variant="inset"` it becomes a rounded card on the sidebar's
background; otherwise it is a plain flexible column. Add `role="main"` (or wrap your content
in `<main>`) so assistive technology can jump to it.

Content slots: `default`

### `AndesSidebarMenu`

Selector: `andes-sidebar-menu`

A list of menu items (`andes-sidebar-menu-item`).

Content slots: `default`

### `AndesSidebarMenuBadge`

Selector: `andes-sidebar-menu-badge`

A count or tag at the end of a menu button; hidden while the sidebar is collapsed to icons.

Content slots: `default`

### `AndesSidebarMenuButton`

Selector: `andes-sidebar-menu-button`

An entry of a sidebar menu: a `<button>`, or an `<a>` when `href` is set. Project an icon and a
label; the label is clipped while the sidebar is collapsed to icons, where `tooltip` shows it on
hover and keyboard focus (its text should match the label).

`active` highlights the current page and sets `aria-current="page"` on links. On a narrow
viewport, following a link closes the sidebar overlay.

`[(expanded)]` makes a button fold the `andes-sidebar-menu-sub` of its item; pressed on the
icon rail it opens the sidebar so the entries can be reached.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `href` | input | `string \| undefined` | `undefined` | — |
| `target` | input | `string \| undefined` | `undefined` | — |
| `active` | input | `boolean` | `false` | — |
| `disabled` | input | `boolean` | `false` | — |
| `size` | input | `AndesSidebarMenuButtonSize` | `'md'` | — |
| `variant` | input | `AndesSidebarMenuButtonVariant` | `'default'` | — |
| `expanded` | two-way | `boolean \| undefined` | `undefined` | Folds the item's submenu (buttons only); leave unset for a plain button. |
| `tooltip` | input | `string \| undefined` | `undefined` | Text shown beside the icon rail while collapsed. |
| `aria-label` | input | `string \| undefined` | `undefined` | — |

Content slots: `default`

### `AndesSidebarMenuItem`

Selector: `andes-sidebar-menu-item`

One entry of a menu: holds a menu button and, optionally, a nested `andes-sidebar-menu-sub`.

Content slots: `default`

### `AndesSidebarMenuSub`

Selector: `andes-sidebar-menu-sub`

A nested menu under an item; hidden while the sidebar is collapsed to icons, and while the
item's menu button says it is not `expanded`.

Content slots: `default`

### `AndesSidebarProvider`

Selector: `andes-sidebar-provider`

The state holder and layout root of an app shell: put an `andes-sidebar` and an
`andes-sidebar-inset` (the page) side by side inside it.

- `open` is the two-way desktop state; `storageKey` persists it in `localStorage`.
- `Mod+B` (Ctrl or Cmd) toggles the sidebar; change the key with `shortcut`, or set it to an
  empty string to turn it off. It is left alone while typing in a text field.
- Below `mobileBreakpoint` the sidebar becomes an overlay controlled by `openMobile`.
- `contained` keeps everything inside the provider's own box instead of the viewport - for a
  demo or an embedded preview. Give it a height.

It also carries the stylesheet of the whole sidebar family (`andes-sidebar-*`), which are
only meant to be used inside it.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `open` | two-way | `boolean` | `true` | Desktop open state; false collapses the sidebar the way its `collapsible` says. |
| `openMobile` | two-way | `boolean` | `false` | Open state of the mobile overlay. |
| `storageKey` | input | `string \| undefined` | `undefined` | `localStorage` key that remembers `open` across visits; leave unset to not persist. |
| `shortcut` | input | `string \| null` | `'b'` | Key that toggles the sidebar together with Ctrl/Cmd. Empty or null disables it. |
| `mobileBreakpoint` | input | `number` | `768` | Below this viewport width (pixels) the sidebar is an overlay. |
| `contained` | input | `boolean` | `false` | — |
| `width` | input | `string \| number \| undefined` | `undefined` | — |
| `widthIcon` | input | `string \| number \| undefined` | `undefined` | — |
| `widthMobile` | input | `string \| number \| undefined` | `undefined` | — |

Content slots: `default`

### `AndesSidebarSeparator`

Selector: `andes-sidebar-separator`

A thin rule between regions of a sidebar.

### `AndesSidebarTrigger`

Selector: `andes-sidebar-trigger`

The button that opens and closes the sidebar (the overlay on mobile, the desktop state
otherwise). Shows lucide's panel icon; project your own content to replace it.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | input | `string` | `'Toggle sidebar'` | — |

Content slots: `default`

## Types

```ts
type AndesLayoutBreakpoint = 'sm' | 'md' | 'lg' | 'xl' | 'xxl';

type AndesLayoutPosition = 'static' | 'sticky' | 'fixed';

type AndesLayoutSiderSide = 'start' | 'end';

type AndesLayoutSiderTheme = 'light' | 'dark';

type AndesSidebarCollapsible = 'icon' | 'offcanvas' | 'none';

type AndesSidebarMenuButtonSize = 'sm' | 'md' | 'lg';

type AndesSidebarMenuButtonVariant = 'default' | 'outline';

type AndesSidebarSide = 'start' | 'end';

type AndesSidebarVariant = 'sidebar' | 'floating' | 'inset';
```

## Tokens it reads

`--andes-color-accent`, `--andes-color-accent-foreground`, `--andes-color-background`, `--andes-color-border`, `--andes-color-card`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-muted-foreground`, `--andes-color-overlay`, `--andes-font-family`, `--andes-font-weight-medium`, `--andes-layout-background`, `--andes-layout-fixed-offset-start`, `--andes-layout-footer-background`, `--andes-layout-footer-border`, `--andes-layout-footer-foreground`, `--andes-layout-footer-height`, `--andes-layout-foreground`, `--andes-layout-header-background`, `--andes-layout-header-border`, `--andes-layout-header-height`, `--andes-layout-padding-x`, `--andes-layout-sider-background`, `--andes-layout-sider-current-width`, `--andes-layout-sider-dark-background`, `--andes-layout-sider-dark-foreground`, `--andes-layout-sider-focus-ring`, `--andes-layout-sider-foreground`, `--andes-layout-sider-line`, `--andes-layout-z-index`, `--andes-motion-duration-mid`, `--andes-motion-duration-slow`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-lg`, `--andes-radius-md`, `--andes-radius-sm`, `--andes-radius-xl`, `--andes-shadow-sm`, `--andes-sidebar-accent`, `--andes-sidebar-accent-foreground`, `--andes-sidebar-background`, `--andes-sidebar-border`, `--andes-sidebar-focus-ring`, `--andes-sidebar-foreground`, `--andes-sidebar-min-height`, `--andes-sidebar-page-foreground`, `--andes-sidebar-scrim`, `--andes-sidebar-surface`, `--andes-sidebar-trigger-hover`, `--andes-sidebar-width`, `--andes-sidebar-width-icon`, `--andes-sidebar-width-mobile`, `--andes-sidebar-z-index`, `--andes-size-1`, `--andes-size-1-75`, `--andes-size-10`, `--andes-size-12`, `--andes-size-14`, `--andes-size-2`, `--andes-size-2-5`, `--andes-size-3`, `--andes-size-3-5`, `--andes-size-4`, `--andes-size-5`, `--andes-size-60`, `--andes-size-64`, `--andes-size-7`, `--andes-size-8`, `--andes-space-2`, `--andes-space-3`, `--andes-swatch-0f172a`, `--andes-swatch-f1f5f9`, `--andes-swatch-white`, `--andes-text-font-size`, `--andes-text-line-height`, `--andes-z-index-lifted`, `--andes-z-index-modal`, `--andes-z-index-overlay`, `--andes-z-index-stack-front`
