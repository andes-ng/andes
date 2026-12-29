# dropdown-menu: AndesDropdownMenuSubContent

### `AndesDropdownMenuSubContent`

Selector: `andes-dropdown-menu-sub-content`

A submenu's popup panel. Styled exactly like the root panel, and like it only
rendered while open.

It provides its own `AndesListNavigation`, so the items inside it form their own
arrow-key/typeahead list, separate from the parent panel's - and it provides the
submenu as the `AndesDropdownMenuLevel` for them, so their `keyPath` includes the
submenu's key and a nested submenu inside it is tracked as the submenu's child.

Keys (the topmost open overlay gets them): ArrowUp/Down/Home/End/typeahead navigate,
ArrowLeft (ArrowRight in RTL) and Escape close just this submenu and return focus to
its trigger item, Tab closes the whole menu.

Content slots: `default`
