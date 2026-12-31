# progress

## Use it for

Showing how far a task or a quantity has advanced, as a bar, circle or dashboard.

## Not for

- Work inside a control that is waiting: the control's own `loading` input.
- A placeholder for content that is loading: `andes-skeleton`.
- Named stages of a process: `andes-steps`.
- A value the person adjusts: `andes-slider`.

## Import

```ts
import { AndesProgress } from '@andes-ng/ui';
```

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

## API

### `AndesProgress`

Selector: `andes-progress`

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | input | `number \| null` | `null` | Current value. `null` (the default) puts the meter in the indeterminate state, since `0` and "unknown progress" are different states to assistive tech. |
| `min` | input | `number` | `0` | — |
| `max` | input | `number` | `100` | — |
| `percent` | input | `number \| undefined` | `undefined` | Completion percentage (0-100). When set it takes precedence over `value`/`min`/`max` and the meter is never indeterminate. |
| `indeterminate` | input | `boolean` | `false` | Work of unknown length: no value is reported or drawn, whatever `value`/`percent` say. |
| `buffer` | input | `number \| undefined` | `undefined` | How much is loaded ahead of the value (downloads, media), on the same scale as the value: 0-100 beside `percent`, `min`-`max` beside `value`. Drawn behind it on lines and rings. |
| `segments` | input | `readonly AndesProgressSegment[]` | `[]` | The parts that add up to the value; they take precedence over `value`/`percent`. A line bar draws each one and lists them in a legend; the other shapes draw their sum. |
| `type` | input | `AndesProgressType` | `'line'` | — |
| `variant` | input | `AndesProgressVariant` | `'primary'` | — |
| `status` | input | `AndesProgressStatus \| undefined` | `undefined` | — |
| `thresholds` | input | `readonly AndesProgressThreshold[]` | `[]` | Colors by value range, for quotas: the highest `from` the percentage reaches picks the variant. A `success`/`exception` status and `strokeColor` win over it. |
| `size` | input | `AndesProgressSize` | `'md'` | — |
| `showInfo` | input | `boolean \| undefined` | `undefined` | Whether to render the percentage / status icon. Unset, it is on for `circle`/`dashboard` (an empty ring says nothing) and off for `line`, which keeps the bare-bar look. |
| `format` | input | `AndesProgressFormat \| undefined` | `undefined` | Custom info content: a function `(percent, successPercent) => string` (its result is also used as `aria-valuetext`) or a template receiving `let-percent` and `successPercent`. |
| `strokeColor` | input | `AndesProgressStrokeColor \| undefined` | `undefined` | — |
| `railColor` | input | `string \| undefined` | `undefined` | Color of the unfilled rail (line track, inactive steps, circle trail). |
| `trailColor` | input | `string \| undefined` | `undefined` | @deprecated Use `railColor`, which wins when both are set. |
| `strokeLinecap` | input | `AndesProgressLinecap` | `'round'` | — |
| `strokeWidth` | input | `number \| undefined` | `undefined` | Line: bar thickness in px. Circle/dashboard: stroke width as a % of the diameter. |
| `steps` | input | `AndesProgressSteps \| undefined` | `undefined` | — |
| `rounding` | input | `(step: number) => number` | `Math.round` | How the filled step count is rounded from `percent`. |
| `gapDegree` | input | `number \| undefined` | `undefined` | Size of the dashboard's opening, in degrees (0-295). Defaults to 75 for `dashboard`. |
| `gapPlacement` | input | `"start" \| "end" \| "bottom" \| "top" \| undefined` | `undefined` | Where the dashboard's opening sits. `start`/`end` map to left/right. |
| `gapPosition` | input | `"bottom" \| "top" \| "left" \| "right" \| undefined` | `undefined` | @deprecated Use `gapPlacement` (logical `start`/`end` instead of `left`/`right`). |
| `success` | input | `AndesProgressSuccess \| undefined` | `undefined` | — |
| `percentPosition` | input | `AndesProgressPercentPosition` | `{}` | — |
| `aria-valuetext` | input | `string \| undefined` | `undefined` | Explicit accessible value text (e.g. "56 of 100 uploaded"). |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |

## Types

```ts
type AndesProgressFormat =
  AndesProgressFormatFn | TemplateRef<AndesProgressFormatContext>;

interface AndesProgressFormatContext {
  $implicit: number;
  percent: number;
  successPercent: number | undefined;
}

type AndesProgressFormatFn = (
  percent: number,
  successPercent: number | undefined,
) => string;

type AndesProgressGradient = { direction?: string } & (
  { from: string; to: string } | Record<string, string>
);

type AndesProgressLinecap = 'round' | 'butt' | 'square';

interface AndesProgressPercentPosition {
  align?: 'start' | 'center' | 'end';
  type?: 'inner' | 'outer';
}

interface AndesProgressSegment {
  label: string;
  /** An amount on the meter's `min`-`max` scale. */
  value: number;
  /** A palette name (`blue`, `purple`, ...) or any CSS color. Unset, a palette hue by position. */
  color?: string;
  /** What the legend shows for the amount. Unset, its share of the scale as `NN%`. */
  text?: string;
}

type AndesProgressSize =
  | AndesProgressSizePreset
  | number
  | [number | string | undefined, number | undefined]
  | { width?: number | string; height?: number };

type AndesProgressSizePreset =
  'sm' | 'md' | 'lg' | 'small' | 'medium' | 'default';

type AndesProgressStatus = 'normal' | 'success' | 'exception' | 'active';

type AndesProgressSteps = number | { count: number; gap?: number };

type AndesProgressStrokeColor =
  string | string[] | AndesProgressGradient;

interface AndesProgressSuccess {
  percent?: number;
  strokeColor?: string;
}

interface AndesProgressThreshold {
  from: number;
  variant: AndesProgressVariant;
}

type AndesProgressType = 'line' | 'circle' | 'dashboard';

type AndesProgressVariant = 'primary' | 'success' | 'warning' | 'danger';
```

## Tokens it reads

`--andes-color-background`, `--andes-color-danger`, `--andes-color-danger-foreground`, `--andes-color-foreground`, `--andes-color-muted-foreground`, `--andes-color-primary`, `--andes-color-primary-foreground`, `--andes-color-secondary`, `--andes-color-success`, `--andes-color-success-foreground`, `--andes-color-warning`, `--andes-color-warning-hover`, `--andes-em-1`, `--andes-font-family`, `--andes-font-size-xs`, `--andes-font-weight-medium`, `--andes-line-height-sm`, `--andes-motion-duration-2000ms`, `--andes-motion-duration-cycle-reduced`, `--andes-motion-duration-slower`, `--andes-motion-ease-in-out`, `--andes-px-2`, `--andes-radius-full`, `--andes-size-1-5`, `--andes-size-2`, `--andes-size-3`, `--andes-size-4`, `--andes-space-1`, `--andes-space-2`, `--andes-space-4`, `--andes-text-font-size`, `--andes-text-line-height`
