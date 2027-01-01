---
ui: minor
---

`AndesCommand` and `AndesCommandDialog` run an item when its `shortcut` is pressed (`itemShortcuts` turns that off), list recent items (`recentKey`, `maxRecent`, `recentHeading`), show key hints (`showHints`, `hintLabels`), report the search once typing pauses (`searchSettled`, `searchDebounce`) and show a failed search (`errorText`). Shortcut keys, the spinner and the back button are now drawn with `AndesKbd`, `AndesSpinner` and `AndesButton`, the dialog enters faster, the search box takes focus when the dialog opens on a nested page, and the separator line is hidden from assistive technology.
