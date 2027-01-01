# dropdown-menu: AndesDropdownMenu

### `AndesDropdownMenu`

Selector: `andes-dropdown-menu`

A menu of actions, triggered by a button, positioned relative to it and navigated
with the arrow keys.

Built on the shared `@andes-ng/primitives` overlay (portal, positioning, focus-return)
and listbox (roving-tabindex arrow-key navigation, typeahead) primitives rather than
reimplementing either: this component wires the two together and provides the styled
anatomy (`AndesDropdownMenuContent`, `AndesDropdownMenuItem`, submenus, etc.).

`providers` (not `viewProviders`) is what makes the overlay and navigation resolvable
by every sub-part, even though they are authored as *content children* of
`<andes-dropdown-menu>` rather than inside its own template.

Content is either projected:

```html
<andes-dropdown-menu (itemClick)="run($event.key)">
  <button type="button" andesDropdownMenuTrigger>Options</button>
  <andes-dropdown-menu-content>
    <andes-dropdown-menu-item key="edit">Edit</andes-dropdown-menu-item>
    <andes-dropdown-menu-sub>
      <andes-dropdown-menu-sub-trigger>Share</andes-dropdown-menu-sub-trigger>
      <andes-dropdown-menu-sub-content>…</andes-dropdown-menu-sub-content>
    </andes-dropdown-menu-sub>
  </andes-dropdown-menu-content>
</andes-dropdown-menu>
```

or described by the `items` array, in which case nothing but the trigger is projected.

`popupTemplate` wraps the menu in extra content of your own - a footer action, a
search field - inside one shared popup surface:

```html
<andes-dropdown-menu [items]="items" [popupTemplate]="popup">…</andes-dropdown-menu>
<ng-template #popup let-menu let-close="close">
  <ng-container *ngTemplateOutlet="menu" />
  <footer><button type="button" (click)="create(); close()">New…</button></footer>
</ng-template>
```

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `open` | two-way | `boolean` | `false` | Whether the menu is open. Two-way bindable (`[(open)]`); a one-way `[open]` binding still lets the menu close itself, the usual `model()` contract. |
| `trigger` | input | `AndesDropdownMenuTriggerAction \| readonly AndesDropdownMenuTriggerAction[]` | `'click'` | What opens the menu - one action or several. Default `'click'`, so existing menus keep their current behavior. |
| `placement` | input | `AndesDropdownMenuPlacement` | `'bottomLeft'` | Where the panel opens relative to the trigger. Default `'bottomLeft'`. |
| `arrow` | input | `AndesDropdownMenuArrow` | `false` | Render an arrow pointing at the trigger; `{ pointAtCenter: true }` also shifts the panel so it does. |
| `autoAdjustOverflow` | input | `boolean` | `true` | Flip/shift the panel to keep it on screen. Default `true`. |
| `disabled` | input | `boolean` | `false` | Disables the trigger: nothing opens the menu, and an open menu closes. |
| `autoFocus` | input | `boolean \| undefined` | `undefined` | Whether opening moves focus to the first item. Unset (the default) focuses on click/context-menu opens and leaves focus alone on hover opens. Keyboard opens (ArrowDown/ArrowUp on the trigger) always focus. |
| `openDelay` | input | `number` | `150` | Hover-open delay in ms, for `trigger="hover"`. Default `150`. |
| `closeDelay` | input | `number` | `100` | Hover-close grace period in ms, for `trigger="hover"`. Default `100`. |
| `popupTemplate` | input | `TemplateRef<AndesDropdownMenuPopupContext> \| undefined` | `undefined` | Wraps the menu in custom popup content. The template's `$implicit` (also `menu`) is the menu panel to render with `ngTemplateOutlet`; `close` closes the popup. The wrapper takes over the panel's surface (background, border, shadow), so the menu sits flush inside it. Tab moves between the menu and the extra controls, and only closes the popup when it leaves it. |
| `panelClass` | input | `string \| readonly string[] \| undefined` | `undefined` | Extra class(es) on the overlay pane that holds the panel, for styling a single menu from the outside (e.g. `.wide .andes-dropdown-menu__content { … }`). |
| `closeOnSelect` | input | `boolean \| undefined` | `undefined` | Whether activating a plain item closes the menu. Unset (the default) closes it, except in a `selectable` + `multiple` menu. An item's own `closeOnSelect` wins. Checkbox and radio items never close the menu. |
| `items` | input | `readonly AndesDropdownMenuItemDef[] \| null` | `null` | Data-driven menu content. When set, projected content is ignored. |
| `selectable` | input | `boolean` | `false` | Whether items with a `key` are selectable. Default `false`. |
| `multiple` | input | `boolean` | `false` | Allow more than one selected key. Default `false`. |
| `selectedKeys` | two-way | `readonly string[]` | `[]` | Selected keys. Two-way bindable. |
| `expandIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Replaces every submenu trigger's chevron. Its context's `$implicit` is the submenu's open state. |
| `triggerSubMenuAction` | input | `"hover" \| "click"` | `'hover'` | How submenus open. Default `'hover'` (keyboard and click always work too). |
| `subMenuOpenDelay` | input | `number` | `100` | Hover-intent delay before a submenu opens, in ms. Default `100`. |
| `subMenuCloseDelay` | input | `number` | `100` | Grace period before a submenu closes when the pointer moves to a sibling, in ms. Default `100`. |
| `sideOffset` | input | `number` | `SIDE_OFFSET` | Gap in px between the trigger and the menu. Default `4`. A trigger that sits inside a padded toolbar can raise it so the menu clears the toolbar and not only the button. Ignored while the `arrow` is on, which has its own gap. |
| `openStateChange` | output | `AndesDropdownMenuOpenChange` | — | Emits every open-state change the user caused, with its source. |
| `itemClick` | output | `AndesDropdownMenuClickEvent` | — | Emits when an item with a `key` is activated. |
| `itemSelect` | output | `AndesDropdownMenuSelectEvent` | — | Emits when `selectable` is on and a key becomes selected. |
| `itemDeselect` | output | `AndesDropdownMenuSelectEvent` | — | Emits when `selectable` and `multiple` are on and a key is deselected. |
| `submenuTriggerClick` | output | `AndesDropdownMenuSubmenuClickEvent` | — | Emits when a submenu's trigger row is clicked (it still opens/toggles its submenu). |

Content slots: `[andesDropdownMenuTrigger]`, `default`

## Types

```ts
type AndesDropdownMenuArrow =
  boolean | { readonly pointAtCenter: boolean };

interface AndesDropdownMenuClickEvent {
  /** The activated item's `key`. */
  readonly key: string;
  /** The item's key followed by each ancestor submenu's key, innermost first. */
  readonly keyPath: readonly string[];
  /** The click or keydown that activated the item. */
  readonly event: Event;
  /** The matching entry of the `items` array, or `null` for a projected item. */
  readonly item: AndesDropdownMenuItemOption | null;
}

interface AndesDropdownMenuDividerOption {
  readonly type: 'divider';
  readonly key?: string;
  readonly dashed?: boolean;
}

interface AndesDropdownMenuGroupOption {
  readonly type: 'group';
  readonly key?: string;
  readonly label?: AndesDropdownMenuLabelValue;
  readonly children: readonly AndesDropdownMenuItemDef[];
}

type AndesDropdownMenuItemDef =
  | AndesDropdownMenuItemOption
  | AndesDropdownMenuSubmenuOption
  | AndesDropdownMenuGroupOption
  | AndesDropdownMenuDividerOption;

interface AndesDropdownMenuItemOption {
  readonly type?: 'item';
  readonly key: string;
  readonly label: AndesDropdownMenuLabelValue;
  /** Leading icon. A template, since the library ships no icon set of its own. */
  readonly icon?: TemplateRef<unknown>;
  /** Trailing content - a shortcut hint, a badge. */
  readonly extra?: AndesDropdownMenuLabelValue;
  /** A combination or sequence (`'Mod+D'`, `'F2'`) that runs the item while it is on screen. */
  readonly shortcut?: string;
  /** Makes the item ask twice, showing this label before the press that activates it. */
  readonly confirmLabel?: string;
  readonly danger?: boolean;
  readonly disabled?: boolean;
  /** Extra class(es) on the item's row, for styling a single entry from the outside. */
  readonly class?: string;
  /** Typeahead text, for a `TemplateRef` label. Defaults to the rendered text. */
  readonly title?: string;
  /** Turns the item into a link: activating it follows `href` like a native anchor. */
  readonly href?: string;
  /** Browsing context for `href`, e.g. `'_blank'`. */
  readonly target?: string;
  /** Link relationship for `href`. Defaults to `'noopener noreferrer'` with `target="_blank"`. */
  readonly rel?: string;
  /**
   * Whether activating the item closes the menu. Overrides the root's `closeOnSelect`
   * for this one item.
   */
  readonly closeOnSelect?: boolean;
}

type AndesDropdownMenuLabelValue = string | TemplateRef<unknown>;

interface AndesDropdownMenuOpenChange {
  readonly open: boolean;
  readonly source: AndesDropdownMenuOpenChangeSource;
}

type AndesDropdownMenuOpenChangeSource =
  | 'trigger'
  | 'hover'
  | 'context-menu'
  | 'keyboard'
  | 'item'
  | 'escape-key'
  | 'outside-click'
  | 'tab-out'
  | 'programmatic';

type AndesDropdownMenuPlacement =
  | 'top'
  | 'topLeft'
  | 'topRight'
  | 'bottom'
  | 'bottomLeft'
  | 'bottomRight'
  | 'left'
  | 'leftTop'
  | 'leftBottom'
  | 'right'
  | 'rightTop'
  | 'rightBottom';

interface AndesDropdownMenuPopupContext {
  /** The menu panel - the same one the dropdown renders without a `popupTemplate`. */
  readonly $implicit: TemplateRef<unknown>;
  /** Alias of `$implicit`, for `let-menu="menu"`. */
  readonly menu: TemplateRef<unknown>;
  /** Closes the popup, returning focus to the trigger when it was inside. */
  readonly close: () => void;
}

interface AndesDropdownMenuSelectEvent extends AndesDropdownMenuClickEvent {
  /** The selection after this change. */
  readonly selectedKeys: readonly string[];
}

interface AndesDropdownMenuSubmenuClickEvent {
  /** The submenu's `key`, or `undefined` for an unkeyed projected submenu. */
  readonly key: string | undefined;
  /** The submenu's key followed by each ancestor submenu's key, innermost first. */
  readonly keyPath: readonly string[];
  /** The click that hit the trigger row. */
  readonly event: MouseEvent;
}

interface AndesDropdownMenuSubmenuOption {
  readonly type?: 'submenu';
  readonly key: string;
  readonly label: AndesDropdownMenuLabelValue;
  readonly icon?: TemplateRef<unknown>;
  readonly disabled?: boolean;
  /** Extra class(es) on the submenu's trigger row. */
  readonly class?: string;
  readonly title?: string;
  /** Extra class(es) for the submenu's panel. */
  readonly popupClass?: string;
  /**
   * `[x, y]` pixel offset of the submenu's panel from its default spot beside the
   * trigger row: `x` pushes it further from the row, `y` moves it down.
   */
  readonly popupOffset?: readonly [number, number];
  readonly children: readonly AndesDropdownMenuItemDef[];
}

type AndesDropdownMenuTriggerAction = 'click' | 'hover' | 'contextMenu';
```
