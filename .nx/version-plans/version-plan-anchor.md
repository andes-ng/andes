---
ui: minor
---

Add `AndesAnchor` and `AndesAnchorLink`: a table of contents that follows the page. Links can be given as data, projected, or read from the headings of the content (`headingsFrom`, `headingSelector`). It can show reading progress (`showProgress`), keep only the active branch open (`collapseNested`) and turn into a compact selector on narrow screens (`compactBelow`).

A dropdown menu trigger placed on a wrapper such as `<andes-button>` now announces `aria-haspopup`, `aria-expanded` and `aria-controls` on the button that takes focus.
