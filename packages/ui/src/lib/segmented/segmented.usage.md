## Use it for

Picking one of a few short options shown side by side, typically to change a view, mode or range.

## Not for

- Sections with their own content panels: `andes-tabs`.
- Options that need long labels or cards: `andes-radio-group`.
- Many options: `andes-select`.
- Several options pressed at once: `andes-toggle-group`.

## Example

```html
<andes-segmented aria-label="Range" [options]="ranges" [(value)]="range" />
```
