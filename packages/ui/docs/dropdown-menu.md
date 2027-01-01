# dropdown-menu

## Use it for

A list of actions or view options that opens from a button, with groups, submenus and checkable items. `andes-dropdown-button` pairs a main action with a menu of related ones.

## Not for

- Picking a value in a form: `andes-select`.
- One or two actions that should stay visible: `andes-button`.

## Import

```ts
import { AndesDropdownButton, AndesDropdownMenu, AndesDropdownMenuCheckboxItem, AndesDropdownMenuContent, AndesDropdownMenuGroup, AndesDropdownMenuItem, AndesDropdownMenuLabel, AndesDropdownMenuRadioGroup, AndesDropdownMenuRadioItem, AndesDropdownMenuSeparator, AndesDropdownMenuShortcut, AndesDropdownMenuSub, AndesDropdownMenuSubContent, AndesDropdownMenuSubTrigger, AndesDropdownMenuTrigger } from '@andes-ng/ui';
```

## Example

```html
<andes-dropdown-menu>
  <andes-button andesDropdownMenuTrigger variant="outline"
    >Actions</andes-button
  >
  <andes-dropdown-menu-content>
    <andes-dropdown-menu-item (activated)="edit()"
      >Edit</andes-dropdown-menu-item
    >
    <andes-dropdown-menu-separator />
    <andes-dropdown-menu-item variant="destructive" (activated)="remove()">
      Delete
    </andes-dropdown-menu-item>
  </andes-dropdown-menu-content>
</andes-dropdown-menu>
```

## Parts

Read the page of each part you write.

| Part | Selector |
| --- | --- |
| [`AndesDropdownButton`](dropdown-menu/AndesDropdownButton.md) | `andes-dropdown-button` |
| [`AndesDropdownMenu`](dropdown-menu/AndesDropdownMenu.md) | `andes-dropdown-menu` |
| [`AndesDropdownMenuCheckboxItem`](dropdown-menu/AndesDropdownMenuCheckboxItem.md) | `andes-dropdown-menu-checkbox-item` |
| [`AndesDropdownMenuContent`](dropdown-menu/AndesDropdownMenuContent.md) | `andes-dropdown-menu-content` |
| [`AndesDropdownMenuGroup`](dropdown-menu/AndesDropdownMenuGroup.md) | `andes-dropdown-menu-group` |
| [`AndesDropdownMenuItem`](dropdown-menu/AndesDropdownMenuItem.md) | `andes-dropdown-menu-item` |
| [`AndesDropdownMenuLabel`](dropdown-menu/AndesDropdownMenuLabel.md) | `andes-dropdown-menu-label` |
| [`AndesDropdownMenuRadioGroup`](dropdown-menu/AndesDropdownMenuRadioGroup.md) | `andes-dropdown-menu-radio-group` |
| [`AndesDropdownMenuRadioItem`](dropdown-menu/AndesDropdownMenuRadioItem.md) | `andes-dropdown-menu-radio-item` |
| [`AndesDropdownMenuSeparator`](dropdown-menu/AndesDropdownMenuSeparator.md) | `andes-dropdown-menu-separator` |
| [`AndesDropdownMenuShortcut`](dropdown-menu/AndesDropdownMenuShortcut.md) | `andes-dropdown-menu-shortcut` |
| [`AndesDropdownMenuSub`](dropdown-menu/AndesDropdownMenuSub.md) | `andes-dropdown-menu-sub` |
| [`AndesDropdownMenuSubContent`](dropdown-menu/AndesDropdownMenuSubContent.md) | `andes-dropdown-menu-sub-content` |
| [`AndesDropdownMenuSubTrigger`](dropdown-menu/AndesDropdownMenuSubTrigger.md) | `andes-dropdown-menu-sub-trigger` |
| [`AndesDropdownMenuTrigger`](dropdown-menu/AndesDropdownMenuTrigger.md) | `[andesDropdownMenuTrigger]` |

## Also exported

- `AndesDropdownMenuLevel`: The one thing every level of the menu tree - the root panel, and each submenu's panel - has in common: it can have at most one open child submenu, and it contributes its key to its descendants' `keyPath`.
  - `childOpened(child: AndesDropdownMenuSubmenuRef): void`: Records `child` as this level's open submenu, closing any other one first.
  - `childClosed(child: AndesDropdownMenuSubmenuRef): void`: Clears `child` as this level's open submenu, if it still is.
  - `keyPath(): readonly string[]`: Keys from this level up to the root, innermost first.
- `AndesDropdownMenuRoot`: The contract every sub-part (trigger, items, submenus, panels) relies on, provided by `AndesDropdownMenu` (and `AndesDropdownButton`, which is one).
  - `isKeySelected(key: string): boolean`: Whether `key` is currently selected.
  - `activateItem(activation: AndesDropdownMenuActivation): void`: Called by every activatable item. Emits the click/select events and closes if asked.
  - `submenuTriggerClicked(click: AndesDropdownMenuSubmenuClickEvent): void`: Called by a submenu trigger row on click.
  - `hide(source: AndesDropdownMenuOpenChangeSource): void`: Closes the menu (and every open submenu).
  - `pointerEntered(): void`: The pointer entered the trigger or any of the menu's panels.
  - `pointerLeft(): void`: The pointer left the trigger or one of the menu's panels.
  - `radioGroupValue(name: string): Signal<unknown>`: Current value of the named radio group.
  - `setRadioGroupValue(name: string, value: unknown): void`: Selects `value` within the named radio group.
- `isAndesDropdownMenuSubmenu(def: AndesDropdownMenuItemDef): def is AndesDropdownMenuSubmenuOption`: Narrows an `items` entry to a submenu: explicit `type: 'submenu'`, or implied by `children`.

## Tokens it reads

`--andes-color-border`, `--andes-color-danger`, `--andes-color-danger-foreground`, `--andes-color-danger-ghost`, `--andes-color-danger-text`, `--andes-color-foreground`, `--andes-color-muted-foreground`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-primary`, `--andes-color-primary-text`, `--andes-dropdown-menu-arrow-offset`, `--andes-dropdown-menu-divider`, `--andes-dropdown-menu-enter-from`, `--andes-dropdown-menu-hover`, `--andes-dropdown-menu-max-height`, `--andes-dropdown-menu-min-width`, `--andes-dropdown-menu-shadow`, `--andes-duration-fast`, `--andes-ease-in`, `--andes-em-1`, `--andes-font-family`, `--andes-font-size-sm`, `--andes-font-size-xl`, `--andes-font-size-xs`, `--andes-line-height-sm`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-11-5`, `--andes-px-16`, `--andes-px-20`, `--andes-px-4`, `--andes-px-4-5`, `--andes-px-8`, `--andes-px-9`, `--andes-radius-lg`, `--andes-radius-sm`, `--andes-shadow-popup`, `--andes-shadow-popup-strong`, `--andes-size-1-25`, `--andes-size-4`, `--andes-size-8`, `--andes-size-80`, `--andes-size-96`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-text-font-size`, `--andes-text-line-height`, `--andes-z-index-lifted`
