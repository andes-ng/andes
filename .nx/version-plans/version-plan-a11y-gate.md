---
ui: minor
primitives: minor
---

Fix the accessibility violations the story audit found. Visible changes: descriptions on colored popovers and popconfirms and in segmented options are no longer dimmed, the passing contrast badge of the color picker and the pill of segmented steps have a lighter fill. Changes in what assistive technology hears: a `<textarea>` field of the mentions and combobox is a textbox rather than a combobox (ARIA allows it no role); `aria-expanded` is written only on triggers whose role takes it; a popover without a title is named by its trigger; a control whose visible text differs from its label now says the visible text first (month cells, custom `+N` tags, custom pagination content, color picker text); calendar cells with a cell template are named by their content; range slider handles without a name take the slider's, numbered; tables and step trails that scroll with nothing to focus are a tab stop.
