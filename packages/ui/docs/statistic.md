# statistic

## Use it for

A formatted number with its title, unit and trend. `andes-countdown` shows the time left until a moment, or the time elapsed since it.

## Not for

- Many records with several figures each, compared by column: `andes-table`.
- A share of a task that is done: `andes-progress`.

## Import

```ts
import { AndesCountdown, AndesStatistic } from '@andes-ng/ui';
```

## Example

```html
<andes-statistic
  title="Revenue"
  [value]="revenue"
  [precision]="2"
  prefix="$"
  trend="up"
/>
<andes-countdown
  title="Offer ends in"
  [value]="deadline"
  format="HH:mm:ss"
  (finish)="close()"
/>
```

## API

### `AndesCountdown`

Selector: `andes-countdown`

A live countdown to a moment, or a count-up since one.

`value` is the target (`Date`, epoch milliseconds or a date string). `format` is rendered with
a small token language, see `formatDuration`: `HH:mm:ss`, `D [days] HH:mm`, `mm:ss.SSS`.
The component keeps one timer that always recomputes from the clock, so it never drifts, and
stops it while the tab is hidden, catching up the moment it is visible again. The figure is
not a live region; reaching zero is announced politely once through a hidden status.

Styling uses the same custom properties as `andes-statistic`.

@example
<andes-countdown title="Offer ends in" [value]="deadline" format="D [d] HH:mm:ss"
  (finish)="expire()" />

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `title` | input | `AndesStatisticContent \| undefined` | `undefined` | — |
| `value` | input | `AndesCountdownTarget` | `undefined` | The moment to count down to, or from in `up` mode. |
| `format` | input | `string` | `'HH:mm:ss'` | Duration tokens; see `formatDuration`. |
| `mode` | input | `AndesCountdownMode` | `'down'` | `down` counts the time left, `up` the time elapsed since `value`. |
| `prefix` | input | `AndesStatisticContent \| undefined` | `undefined` | — |
| `suffix` | input | `AndesStatisticContent \| undefined` | `undefined` | — |
| `size` | input | `AndesStatisticSize` | `'default'` | — |
| `autoStart` | input | `boolean` | `true` | Begin ticking when created. With `false`, call `start()`. |
| `interval` | input | `number` | `1000` | Minimum milliseconds between updates (the display only changes when its smallest unit does). Formats with an `S` token tick every frame instead. |
| `placeholder` | input | `string` | `'—'` | Shown instead of the time while `value` is empty or not a date. |
| `loading` | input | `boolean` | `false` | Swaps the time for a placeholder bar and marks the block busy. |
| `labels` | input | `AndesCountdownLabels \| undefined` | `undefined` | — |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `finish` | output | `void` | — | Fires once when a countdown reaches zero (also if `value` is already in the past). |
| `changed` | output | `number` | — | Fires on every update with the displayed duration in milliseconds. |

Content slots: `default`

### `AndesStatistic`

Selector: `andes-statistic`

A headline figure with a title: totals, KPIs, balances.

Numbers are formatted with `Intl.NumberFormat`, so grouping, decimals, currency and compact
notation follow the locale. Style it through CSS custom properties, set on the element or any
ancestor: `--andes-statistic-title-color`, `--andes-statistic-title-size`,
`--andes-statistic-value-color`, `--andes-statistic-value-size`,
`--andes-statistic-value-line-height`, `--andes-statistic-value-weight`,
`--andes-statistic-value-font-family`, `--andes-statistic-decimal-size`,
`--andes-statistic-affix-size`.

Content placed inside the element renders under the figure, e.g. a comparison line.

@example
<andes-statistic
  title="Revenue"
  [value]="1284500.5"
  [precision]="2"
  [formatOptions]="{ style: 'currency', currency: 'PEN' }"
  trend="up"
/>

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `title` | input | `AndesStatisticContent \| undefined` | `undefined` | — |
| `value` | input | `AndesStatisticValue` | `undefined` | A number, or a numeric string. Anything else is shown unchanged. |
| `precision` | input | `number \| undefined` | `undefined` | Exact number of fraction digits. |
| `prefix` | input | `AndesStatisticContent \| undefined` | `undefined` | — |
| `suffix` | input | `AndesStatisticContent \| undefined` | `undefined` | — |
| `size` | input | `AndesStatisticSize` | `'default'` | — |
| `locale` | input | `string \| undefined` | `undefined` | BCP 47 tag; defaults to the runtime locale. |
| `formatOptions` | input | `NumberFormatOptions \| undefined` | `undefined` | `Intl.NumberFormat` options such as `{ style: 'currency', currency: 'USD' }`. |
| `grouping` | input | `boolean` | `true` | Thousands separators. |
| `groupSeparator` | input | `string \| undefined` | `undefined` | Overrides the locale's thousands separator. |
| `decimalSeparator` | input | `string \| undefined` | `undefined` | Overrides the locale's decimal separator. |
| `formatter` | input | `AndesStatisticFormatter \| undefined` | `undefined` | Replaces all built-in formatting. |
| `placeholder` | input | `string` | `'—'` | Shown when `value` is empty. |
| `loading` | input | `boolean` | `false` | Swaps the figure for a placeholder bar and marks the block busy. |
| `trend` | input | `AndesStatisticTrend \| null \| undefined` | `undefined` | Arrow and colour for the direction of change. |
| `favorable` | input | `AndesStatisticTrend` | `'up'` | Which direction is good news. A falling cost is `favorable="down"`. |
| `trendIcon` | input | `boolean` | `true` | — |
| `labels` | input | `AndesStatisticLabels \| undefined` | `undefined` | — |
| `aria-label` | input | `string \| undefined` | `undefined` | Names the figure for assistive tech when no `title` is shown. |

Content slots: `default`

## Types

```ts
interface AndesCountdownLabels {
  /** Announced once when a countdown reaches zero. */
  finished?: string;
  /** Hidden text while `loading`. */
  loading?: string;
}

type AndesCountdownMode = 'down' | 'up';

type AndesCountdownTarget = Date | number | string | null | undefined;

type AndesStatisticContent = string | TemplateRef<unknown>;

type AndesStatisticFormatter = (
  value: Exclude<AndesStatisticValue, null | undefined>,
) => string;

interface AndesStatisticLabels {
  /** Hidden text while `loading`. */
  loading?: string;
  /** Hidden text for an upward trend. */
  up?: string;
  /** Hidden text for a downward trend. */
  down?: string;
}

type AndesStatisticSize = 'small' | 'default' | 'large';

type AndesStatisticTrend = 'up' | 'down';

type AndesStatisticValue = number | string | bigint | null | undefined;
```

## Tokens it reads

`--andes-color-danger-text`, `--andes-color-foreground`, `--andes-color-muted-foreground`, `--andes-color-secondary`, `--andes-color-success-text`, `--andes-font-family`, `--andes-font-size-2xl`, `--andes-font-size-sm`, `--andes-font-size-xl`, `--andes-font-size-xs`, `--andes-font-weight-regular`, `--andes-font-weight-semibold`, `--andes-motion-duration-2000ms`, `--andes-px-1`, `--andes-radius-md`, `--andes-size-10`, `--andes-size-4`, `--andes-size-5`, `--andes-size-7`, `--andes-size-8`, `--andes-space-1`, `--andes-space-2`, `--andes-statistic-affix-size`, `--andes-statistic-decimal-size`, `--andes-statistic-finished-color`, `--andes-statistic-title-color`, `--andes-statistic-title-size`, `--andes-statistic-value-color`, `--andes-statistic-value-font-family`, `--andes-statistic-value-line-height`, `--andes-statistic-value-size`, `--andes-statistic-value-weight`, `--andes-text-font-size`, `--andes-text-line-height`
