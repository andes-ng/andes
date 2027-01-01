# 2. Kbd

Context: more examples and missing features for Kbd. All work stays on `feature/kbd-pr`.
Depends on (must be on main first): none. Andes parts to reuse: button, dropdown-menu, tooltip (on main).

## Features

- [ ] `pressed` feedback: the cap sinks while its key is held (`listen` input, off by default)
- [ ] `andesShortcut` directive: runs an output when the combination is pressed, ignores typing in fields, disabled with its host
- [ ] Public `andesMatchShortcut` and sequence support, shared later by Command and Context menu

## Story sections

- [ ] Shortcuts inside buttons and menus
- [ ] Tooltip with shortcut
- [ ] Working shortcut demo
- [ ] Shortcut help sheet by group
- [ ] Per platform

## Motion

- [ ] Key cap press only

## Definition of done

- [ ] Bring the branch up to date with main (owner approves the merge commit)
- [ ] Spec first for every new behavior
- [ ] Stories grouped by topic, one file per section
- [ ] Only Andes parts and lucide icons; `architecture` green
- [ ] Motion reviewed, including reduced motion
- [ ] Usage page, public API snapshot, component docs, version plan
- [ ] Accessibility audit of the stories and check in the browser

## Next step

Nothing blocks this plan.
