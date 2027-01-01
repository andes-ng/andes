# timeline

## Use it for

A record of things that happened, in order: an activity feed, an order history, an audit trail or the milestones of a
plan.

## Not for

- Progress through a flow that the person is completing now: `andes-steps`.
- Records to compare, sort or filter by several fields: `andes-table`.
- Sections the person opens one at a time: `andes-accordion`.

## Import

```ts
import { AndesTimeline, AndesTimelineItem } from '@andes-ng/ui';
```

## Example

```html
<andes-timeline aria-label="Order history" pending="Waiting for the carrier">
  <andes-timeline-item color="success" heading="Order created"
    >By Lucia Paredes</andes-timeline-item
  >
  <andes-timeline-item label="4 Nov">Sent to the supplier</andes-timeline-item>
</andes-timeline>
```

## API

### `AndesTimeline`

Selector: `andes-timeline`

A record of events along an axis: activity feeds, order history, audit trails.

Compose it with `andes-timeline-item` children. `mode` picks the side the entries sit on
(`alternate` swaps sides, and logical layout means it mirrors itself under right-to-left).
Entries with a `label` or `time` put it opposite their content. `pending` appends a trailing
entry with a spinner for work that is still going on. `orientation="horizontal"` lays the same
entries out in a row that scrolls when it does not fit.

@example
<andes-timeline mode="alternate" pending="Awaiting carrier">
  <andes-timeline-item [time]="placedAt" color="success">Order placed</andes-timeline-item>
  <andes-timeline-item [time]="paidAt">Payment captured</andes-timeline-item>
</andes-timeline>

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `mode` | input | `AndesTimelineMode` | `'start'` | — |
| `orientation` | input | `AndesTimelineOrientation` | `'vertical'` | — |
| `connector` | input | `AndesTimelineConnector` | `'solid'` | Line style between entries; an entry can override it. |
| `labelWidth` | input | `string \| undefined` | `undefined` | A CSS length for the column that holds the labels (`6rem`), so short dates do not take half of the width. Applies to the vertical layout when `mode` is `start` or `end` and no entry sets its own `position`. |
| `reverse` | input | `boolean` | `false` | Newest-first display. Document order, and so reading order, is unchanged. |
| `variant` | input | `AndesTimelineVariant` | `'outlined'` | — |
| `density` | input | `AndesTimelineDensity` | `'default'` | — |
| `pending` | input | `boolean \| AndesTimelineContent \| null \| undefined` | `false` | Adds a trailing entry for work in progress. Text shows as the entry's content, a template is rendered as is, and `true` shows an animated ellipsis. Falsy values add nothing. |
| `pendingDot` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Replaces the pending entry's spinner. |
| `locale` | input | `string \| undefined` | `undefined` | BCP 47 tag for formatting `time` values; defaults to the runtime locale. |
| `timeFormat` | input | `DateTimeFormatOptions` | `DEFAULT_TIME_FORMAT` | `Intl.DateTimeFormat` options for entries that show `time` without a `label`. |
| `labels` | input | `AndesTimelineLabels \| undefined` | `undefined` | — |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |

Content slots: `default`

### `AndesTimelineItem`

Selector: `andes-timeline-item`

One entry of an `andes-timeline`. The default content is the entry's body; `label` and `time`
fill the opposite side of the axis.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `color` | input | `AndesTimelineColor \| undefined` | `undefined` | A named colour or any CSS colour for the dot. Defaults to `primary`. |
| `dot` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Replaces the dot (an icon, an avatar, a status glyph). |
| `icon` | input | `string \| undefined` | `undefined` | A lucide icon name (registered with `provideIcons`), drawn in a round marker tinted with the entry's colour. `dot` wins over it. |
| `heading` | input | `string \| undefined` | `undefined` | A short bold line above the body. |
| `connector` | input | `AndesTimelineConnector \| undefined` | `undefined` | Overrides the timeline's `connector` for the line that follows this entry. |
| `label` | input | `AndesTimelineContent \| undefined` | `undefined` | Text or template on the opposite side of the axis, usually a date or an author. |
| `time` | input | `string \| number \| Date \| undefined` | `undefined` | The moment the entry happened. Rendered inside a `<time datetime>` element on the label side; without a `label` it is formatted with the timeline's `locale` and `timeFormat`. |
| `position` | input | `AndesTimelineSide \| undefined` | `undefined` | Forces the content side in the two-sided layout. |
| `dotLabel` | input | `string \| undefined` | `undefined` | Visually hidden text naming what the dot means, e.g. "Error". |
| `pending` | input | `boolean` | `false` | Shows a spinner instead of the dot. The timeline's `pending` input uses this too. |

Content slots: `default`

## Types

```ts
type AndesTimelineColor = AndesTimelineSeverity | (string & {});

type AndesTimelineConnector = 'solid' | 'dashed' | 'dotted';

type AndesTimelineContent = string | TemplateRef<unknown>;

type AndesTimelineDensity = 'default' | 'compact';

interface AndesTimelineLabels {
  /** Announced for the trailing pending entry when no text is given. */
  pending?: string;
}

type AndesTimelineMode = 'start' | 'end' | 'alternate';

type AndesTimelineOrientation = 'vertical' | 'horizontal';

type AndesTimelineSeverity =
  'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

type AndesTimelineSide = 'start' | 'end';

type AndesTimelineVariant = 'outlined' | 'filled';
```

## Tokens it reads

`--andes-color-background`, `--andes-color-border`, `--andes-color-danger`, `--andes-color-foreground`, `--andes-color-info`, `--andes-color-muted-foreground`, `--andes-color-primary`, `--andes-color-ring`, `--andes-color-success`, `--andes-color-warning-hover`, `--andes-font-family`, `--andes-font-weight-semibold`, `--andes-motion-duration-1400ms`, `--andes-motion-duration-400ms`, `--andes-motion-duration-slow`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-full`, `--andes-size-1`, `--andes-size-2`, `--andes-size-2-5`, `--andes-size-3`, `--andes-size-36`, `--andes-size-4`, `--andes-size-5`, `--andes-size-5-5`, `--andes-size-6`, `--andes-size-7`, `--andes-spinner-color`, `--andes-text-font-size`, `--andes-text-line-height`
