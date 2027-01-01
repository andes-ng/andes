---
ui: minor
---

Add `andes-toolbar`: a row of controls with one tab stop and arrow key, Home, End and Escape handling, written as `andesToolbarItem` templates in `andesToolbarGroup`s. What does not fit goes behind a "More" button, `pinned` controls never leave the row, and `layout` can wrap or scroll instead. The rich text editor's formatting bar and object bar are built on it, with a `toolbarPinned` input.
