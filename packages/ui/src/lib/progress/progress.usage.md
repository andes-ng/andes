## Use it for

Showing how far a task or a quantity has advanced, as a bar, circle or dashboard.

## Not for

- Work inside a control that is waiting: the control's own `loading` input.
- A placeholder for content that is loading: `andes-skeleton`.
- Named stages of a process: `andes-steps`.
- A value the person adjusts: `andes-slider`.

## Choosing

- Work of unknown length: `indeterminate`.
- Color by value range, for quotas: `thresholds`. Write the figures too; color is not enough.
- Loaded ahead of the value (downloads, media): `buffer`, on the same scale as the value.
- What makes up the value: `segments`. A line bar draws the parts and their legend; rings and
  steps draw the sum.

## Example

```html
<andes-progress [percent]="60" aria-label="Upload" />
<andes-progress
  type="circle"
  [percent]="100"
  status="success"
  aria-label="Import"
/>
<andes-progress [indeterminate]="true" aria-label="Checking the file" />
<andes-progress [percent]="25" [buffer]="60" aria-label="Playback" />
<andes-progress
  [value]="92"
  [thresholds]="[{ from: 90, variant: 'danger' }]"
  aria-label="Storage"
/>
<andes-progress
  [max]="128"
  [segments]="[{ label: 'Photos', value: 42, text: '42 GB' }]"
  aria-label="Storage by type"
/>
```
