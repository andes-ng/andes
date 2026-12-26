---
tokens: minor
ui: minor
---

Component styles follow checked rules. Hover styles apply only where the pointer can hover, so a tap no longer leaves them on; where nothing hovers, carousel arrows set to appear on hover stay visible. Every duration, and every length, color, curve or weight the styles write more than once, is now a `--andes-*` token with the same value, and no style uses `!important`, so an application can restyle them. The upload progress bar and the table scroll height are set through custom properties instead of inline `inline-size` and `max-height`. The org chart prints from a temporary frame, so application styles no longer reach the printed page. The alert dialog renders on the server without errors, and the week picker keeps its hover outline in forced colors. Styles that a selector broken across lines kept from applying now apply: the multiple date picker follows the field sizes, the sorted column arrow takes the primary color, the horizontal org chart toolbar draws its divider, pill pagination jumpers get their padding, the current page's hover tint is fainter, the summary of collapsed steps is centered, and reorderable table headers show the grab cursor.
