# 1. Drawer and Sheet

Context: more examples and missing features for Drawer and Sheet. All work stays on `feature/drawer-sheet-components`.
Depends on (must be on main first): none. Andes parts to reuse: button, input, textarea, skeleton (on main).

## Features

- [x] `AndesSwipeDismissPrimitive` in `@andes-ng/primitives`: drag along one edge, dismiss by distance or flick speed, spring back otherwise
- [x] Drawer `swipeToDismiss` (boolean or null; null follows `closeOnOutsideClick`) with a drag handle
- [x] Drawer `snapPoints` (fractions of the viewport height) and two-way `activeSnapPoint`
- [x] Drawer and Sheet `beforeClose`: a sync or async guard, for unsaved changes

## Story sections

- [x] Daily goal with minus and plus buttons
- [x] Action list
- [x] Mobile filters
- [x] Snap points
- [ ] Sheet: order detail, edit with validation and unsaved-changes guard and cart are done; filters is missing

## Motion

- [x] Panel follows the pointer 1:1, settles by velocity; no motion under reduced motion

## Definition of done

- [ ] Bring the branch up to date with main (owner approves the merge commit)
- [ ] Spec first for every new behavior
- [x] Stories grouped by topic, one file per section
- [x] Only Andes parts and lucide icons; `architecture` green
- [ ] Motion reviewed, including reduced motion
- [x] Usage page, public API snapshot, component docs, version plan
- [x] Accessibility audit of the stories and check in the browser

## Next step

Bring the branch up to date with main; Sheet still lacks a filters example.
