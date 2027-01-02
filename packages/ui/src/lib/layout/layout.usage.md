## Use it for

The frame of a screen: a header, content and footer, with an optional collapsible side column (`andes-layout`), or an
application shell with a navigation sidebar that collapses to icons, slides away or becomes an overlay on a phone
(`andes-sidebar-provider`).

## Not for

- Columns of content that reflow by breakpoint: CSS grid or flex.
- A panel that appears over the page for one task: `andes-sheet` or `andes-drawer`.
- A short list of actions behind a button: `andes-dropdown-menu`.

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

## Options

- Page frame: `andes-layout` with `andes-layout-header`, `andes-layout-content` and `andes-layout-footer`; add an
  `andes-layout-sider` for a side column (`collapsible`, `[(collapsed)]`, `collapsedWidth`, `breakpoint`, `side`,
  `theme`, `position`). Header and footer take `position="sticky"` or `"fixed"`.
- Sidebar: `side`, `variant` (`sidebar`, `floating`, `inset`) and `collapsible` (`icon`, `offcanvas`, `none`). The
  provider holds `[(open)]`, `[(openMobile)]`, `storageKey`, `shortcut` and `mobileBreakpoint`.
- Submenu: `[(expanded)]` on a menu button folds the `andes-sidebar-menu-sub` of its item.
- Routing: `andes-sidebar-menu-button` renders a plain link. With a router, handle `(click)`, call `preventDefault()`
  unless a modifier key is held, and navigate from code.
