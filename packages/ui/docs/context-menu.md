# context-menu

## Use it for

Actions on a specific area or row, opened by right click, long press or the keyboard.

## Not for

- Actions opened from a visible button: `andes-dropdown-menu`.
- The only way to reach an action, since the menu stays hidden until asked for: also offer a visible `andes-button` or `andes-dropdown-menu`.

## Import

```ts
import { AndesContextMenu, AndesContextMenuTrigger } from '@andes-ng/ui';
```

## Example

```html
<andes-context-menu (itemClick)="run($event.key)">
  <div andesContextMenuTrigger tabindex="0">Right-click the document</div>

  <andes-dropdown-menu-item key="rename" shortcut="F2"
    >Rename</andes-dropdown-menu-item
  >
  <andes-dropdown-menu-separator />
  <andes-dropdown-menu-item
    key="delete"
    variant="destructive"
    confirmLabel="Press again to delete"
    >Delete</andes-dropdown-menu-item
  >
</andes-context-menu>
```

## API

### `AndesContextMenu`

Selector: `andes-context-menu`

A menu that opens where the user asks for it - at the pointer on a right-click, under
a held finger on touch, at the focused element from the keyboard - instead of hanging
off a button.

It is the menu half of the pair; the other half is the area that opens it,
`[andesContextMenuTrigger]`. The menu's items are the dropdown menu's own parts
(`andes-dropdown-menu-item`, `-checkbox-item`, `-radio-item`, `-sub`, `-separator`,
`-label`, `-shortcut`, `-group`), projected straight into the component - it supplies
the panel itself - or described by the `items` array.

```html
<andes-context-menu (itemClick)="run($event.key, $event.context)">
  <div andesContextMenuTrigger class="canvas">Right-click anywhere here</div>

  <andes-dropdown-menu-item key="paste">Paste</andes-dropdown-menu-item>
  <andes-dropdown-menu-separator />
  <andes-dropdown-menu-item key="delete" variant="destructive">Delete</andes-dropdown-menu-item>
</andes-context-menu>
```

The area does not have to be inside the menu: bind it to the menu instead, which lets
one menu serve many areas (the rows of a table, say).

```html
<andes-context-menu #rowMenu="andesContextMenu" [items]="rowActions" />
@for (row of rows; track row.id) {
  <tr [andesContextMenuTrigger]="rowMenu" [andesContextMenuContext]="row">…</tr>
}
```

Opening: the native menu is suppressed only inside an area, and only while neither the
menu nor the area is `disabled`. The panel's top-left corner sits on the pointer; when
it would not fit, it flips to the other side of the point and is pushed back into the
viewport. Focus moves to the first item (`autoFocus`), Escape, Tab, a click outside, a
page scroll or a window resize close it, and focus goes back to where it was.

`providers` (not `viewProviders`) is what lets the projected items resolve the menu,
the overlay and the list navigation, even though they are authored as content of
`<andes-context-menu>` rather than inside its template.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `open` | two-way | `boolean` | `false` | Whether the menu is open. Two-way bindable (`[(open)]`); a one-way `[open]` binding still lets the menu close itself, the usual `model()` contract. Opening it this way has no pointer, so the menu appears at the last point it was opened at, or at the top left of the first area bound to it. |
| `disabled` | input | `boolean` | `false` | Turns the menu off: nothing opens it, an open menu closes, and the native menu comes back. |
| `autoFocus` | input | `boolean` | `true` | Whether opening moves focus to the first item. Default `true`; with `false` the arrow keys still start from the first/last item, but focus stays where it was. |
| `longPressDelay` | input | `number` | `500` | How long a touch or pen press must be held to open the menu, in ms. Default `500`; `0` turns long-press off. |
| `closeOnScroll` | input | `boolean` | `true` | Close on page scroll and window resize. Default `true`; the menu is pinned to a viewport point. |
| `panelClass` | input | `string \| readonly string[] \| undefined` | `undefined` | Extra class(es) on the overlay pane that holds the panel, for styling a single menu from the outside (e.g. `.wide .andes-dropdown-menu__content { … }`). |
| `closeOnSelect` | input | `boolean \| undefined` | `undefined` | Whether activating a plain item closes the menu. Unset (the default) closes it, except in a `selectable` + `multiple` menu. An item's own `closeOnSelect` wins. Checkbox and radio items never close the menu. |
| `items` | input | `AndesContextMenuItemsResolver \| readonly AndesDropdownMenuItemDef[] \| null` | `null` | Data-driven menu content. When set, projected content is ignored. A function is called on every opening with the area's context and may return a promise, which shows a loading row until it settles. |
| `loadingLabel` | input | `string` | `'Loading'` | Text of the row shown while `items` resolve. |
| `loadErrorLabel` | input | `string` | `'Could not load the actions'` | Text of the row shown when `items` fail to resolve; the error goes to `ErrorHandler`. |
| `selectable` | input | `boolean` | `false` | Whether items with a `key` are selectable. Default `false`. |
| `multiple` | input | `boolean` | `false` | Allow more than one selected key. Default `false`. |
| `selectedKeys` | two-way | `readonly string[]` | `[]` | Selected keys. Two-way bindable. |
| `expandIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Replaces every submenu trigger's chevron. Its context's `$implicit` is the submenu's open state. |
| `triggerSubMenuAction` | input | `"hover" \| "click"` | `'hover'` | How submenus open. Default `'hover'` (keyboard and click always work too). |
| `subMenuOpenDelay` | input | `number` | `100` | Hover-intent delay before a submenu opens, in ms. Default `100`. |
| `subMenuCloseDelay` | input | `number` | `100` | Grace period before a submenu closes when the pointer moves to a sibling, in ms. Default `100`. |
| `openStateChange` | output | `AndesContextMenuOpenChange` | — | Emits every open-state change, with its source. |
| `itemClick` | output | `AndesContextMenuClickEvent` | — | Emits when an item with a `key` is activated. |
| `itemSelect` | output | `AndesContextMenuSelectEvent` | — | Emits when `selectable` is on and a key becomes selected. |
| `itemDeselect` | output | `AndesContextMenuSelectEvent` | — | Emits when `selectable` and `multiple` are on and a key is deselected. |
| `submenuTriggerClick` | output | `AndesDropdownMenuSubmenuClickEvent` | — | Emits when a submenu's trigger row is clicked (it still opens/toggles its submenu). |

Content slots: `[andesContextMenuTrigger]`, `default`

### `AndesContextMenuTrigger`

Selector: `[andesContextMenuTrigger]`

Marks an element as an area that opens a context menu.

It listens for the three ways to ask for one:

- the `contextmenu` event (right-click) - the menu opens at the pointer;
- a held touch or pen press (the menu's `longPressDelay`, 500ms) - under the finger;
- the context-menu key or Shift+F10 - at the top-left of the focused element.

Inside the area the native menu is suppressed, and only there: it comes back as soon
as the menu or the area is `disabled`. Areas nest - the innermost one wins.

Put it inside the menu to bind them implicitly, or bind it to a menu anywhere:

```html
<andes-context-menu #menu="andesContextMenu"> … </andes-context-menu>
<section [andesContextMenuTrigger]="menu" [andesContextMenuContext]="project">…</section>
```

The directive adds no role or tabindex: whether the area is focusable, and what
announces it, is up to the element it sits on. Give keyboard users a way in by making
it focusable (`tabindex="0"`, or an element that already is).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `andesContextMenuTrigger` | input | `"" \| AndesContextMenu \| null \| undefined` | `undefined` | The menu to open. Leave it empty (`andesContextMenuTrigger` as a plain attribute) when the area sits inside the `<andes-context-menu>` it opens. |
| `andesContextMenuContext` | input | `unknown` | `undefined` | Anything that tells the menu's handlers which area was used - a table row, a file. Reported as `context` in the menu's `(itemClick)`. |
| `andesContextMenuDisabled` | input | `boolean` | `false` | Turns this area off: the native menu comes back. |

## Types

```ts
interface AndesContextMenuClickEvent extends AndesDropdownMenuClickEvent {
  /**
   * The value bound to `andesContextMenuContext` on the area the menu was opened from
   * (a table row, a file, a canvas shape...), or `undefined`.
   */
  readonly context: unknown;
}

type AndesContextMenuItemsResolver = (
  context: unknown,
) =>
  | readonly AndesDropdownMenuItemDef[]
  | Promise<readonly AndesDropdownMenuItemDef[]>;

interface AndesContextMenuOpenChange {
  readonly open: boolean;
  readonly source: AndesContextMenuOpenChangeSource;
}

type AndesContextMenuOpenChangeSource =
  AndesDropdownMenuOpenChangeSource | 'long-press' | 'scroll';

interface AndesContextMenuSelectEvent extends AndesDropdownMenuSelectEvent {
  readonly context: unknown;
}
```

## Tokens it reads

`--andes-color-muted-foreground`, `--andes-motion-duration-cycle`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-motion-ease-out`
