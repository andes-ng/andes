# steps

## Use it for

Showing progress through an ordered flow such as a wizard, onboarding or order tracking.

## Not for

- Sections that can be read in any order: `andes-tabs` or `andes-accordion`.
- Pages of a long list: `andes-pagination`.
- A location in a hierarchy: `andes-breadcrumb`.

## Import

```ts
import { AndesStep, AndesStepPanel, AndesSteps } from '@andes-ng/ui';
```

## Example

```html
<andes-steps [(current)]="step" clickable>
  <andes-step title="Account" description="Create your login" />
  <andes-step title="Billing" />
  <andes-step title="Review" />
</andes-steps>
```

## API

### `AndesStep`

Selector: `andes-step`

One stage of an `andes-steps` trail. The status comes from the parent's `current` unless
`status` is set. Anything projected into the step renders below its description.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `title` | input | `AndesStepContent \| undefined` | `undefined` | — |
| `subtitle` | input | `AndesStepContent \| undefined` | `undefined` | Secondary text beside the title. |
| `description` | input | `AndesStepContent \| undefined` | `undefined` | — |
| `endContent` | input | `AndesStepContent \| undefined` | `undefined` | Trailing content at the end of the title row: a duration, a badge, an action. |
| `indicator` | input | `AndesStepsIndicator \| undefined` | `undefined` | Overrides the trail's `indicator` for this step. |
| `icon` | input | `AndesStepIcon \| undefined` | `undefined` | Replaces the numbered marker: a lucide icon name (registered with `provideIcons`) or a template. Ignored by the `dot`, `navigation` and `inline` types. |
| `optional` | input | `string \| boolean` | `false` | Marks the step as skippable and shows "Optional" after its title. A string replaces the word. |
| `status` | input | `AndesStepStatus \| undefined` | `undefined` | Overrides the status derived from the parent's `current`. |
| `disabled` | input | `boolean` | `false` | A disabled step cannot be selected even when the trail is `clickable`. |
| `percent` | input | `number \| undefined` | `undefined` | 0-100 ring around this step's marker; defaults to the trail's `percent` for the current step. |

Content slots: `default`

### `AndesStepPanel`

Selector: `andes-step-panel`

The content that belongs to one step of an `andes-steps` trail, shown while that step is the
current one. Put one per step inside the trail, in the same order as the steps (or pick the
step with `step`). A hidden panel stays in the DOM, so a form inside it keeps its state.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `step` | input | `number \| undefined` | `undefined` | Zero-based step this panel belongs to. Defaults to the panel's own position. |

Content slots: `default`

### `AndesSteps`

Selector: `andes-steps`

A progress trail for multi-stage flows such as wizards, onboarding or order tracking.

Compose it with `andes-step` children. Every step derives its status from `current` (earlier
steps are finished, the current one is in progress, later ones are upcoming) unless the step
sets `status` itself. With `clickable`, steps become buttons: clicking one updates `current`
and emits `changed`. `andes-step-panel` children show the content of the step in progress.

@example
<andes-steps [(current)]="index" clickable>
  <andes-step title="Account" description="Create your login" />
  <andes-step title="Billing" />
  <andes-step title="Review" />
</andes-steps>

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `current` | two-way | `number` | `0` | Zero-based index of the step in progress. Two-way bindable. |
| `orientation` | input | `AndesStepsOrientation` | `'horizontal'` | Layout axis. Horizontal collapses to vertical in a narrow container (see `responsive`). |
| `type` | input | `AndesStepsType` | `'default'` | What the trail looks like: numbered, dots, a segmented panel, navigation or inline. |
| `variant` | input | `AndesStepsVariant` | `'soft'` | How the numbered marker is filled. |
| `size` | input | `AndesStepsSize` | `'default'` | — |
| `density` | input | `AndesStepsDensity` | `'default'` | Spacing between stacked steps and around navigation cells and `segments` pills. |
| `indicator` | input | `AndesStepsIndicator` | `'auto'` | What every marker shows: the status glyph or number (`auto`), always the number, or nothing. |
| `titlePlacement` | input | `AndesStepsTitlePlacement` | `'horizontal'` | Title beside (`horizontal`) or below (`vertical`) the marker. The `dot` type is always below. |
| `connector` | input | `AndesStepsConnector` | `'solid'` | How the line between two steps is drawn. |
| `clickable` | input | `boolean` | `false` | Turns every step into a button that selects it. |
| `status` | input | `AndesStepStatus` | `'process'` | Status of the current step, e.g. `error` when its validation failed. |
| `percent` | input | `number \| undefined` | `undefined` | 0-100. Draws a progress ring around the current step's marker. |
| `initial` | input | `number` | `1` | The number shown on the first step; the rest count up from it. `current` stays zero-based. |
| `maxCount` | input | `number \| undefined` | `undefined` | At most this many steps are drawn; the rest fold into overflow markers that list them. The first, the last and the current step always stay. Values under 3 turn it off. |
| `offset` | input | `number` | `0` | Empty slots to leave before the first step of an `inline` trail, so rows with fewer steps line up with longer ones in the same list. |
| `statusIcons` | input | `Partial<Record<AndesStepStatus, AndesStepIcon>> \| undefined` | `undefined` | Icons that replace the marker of every step in a status. |
| `dotTemplate` | input | `TemplateRef<AndesStepIconContext> \| undefined` | `undefined` | Draws every dot of the `dot` type from a template instead of the plain dot. |
| `classNames` | input | `AndesStepsClassNamesInput \| undefined` | `undefined` | Extra classes per part, as an object or as a function of the trail and step state. |
| `styles` | input | `AndesStepsStylesInput \| undefined` | `undefined` | Inline styles per part, as an object or as a function of the trail and step state. |
| `responsive` | input | `boolean` | `true` | Switch a horizontal trail to vertical when the container is narrower than `breakpoint` (not the compact `inline` type). |
| `breakpoint` | input | `number` | `480` | Container width in px below which the responsive collapse applies. |
| `collapsedVariant` | input | `AndesStepsCollapsedVariant \| undefined` | `undefined` | What a collapsed trail turns into. `stack` (the default for every type but `segments`) makes it vertical; the other values keep the `segments` bars and replace the labels with a summary of the current step. Unset, `segments` uses `summary-controls`. |
| `minimumStepWidth` | input | `number` | `112` | Width in px each step of a `segments` trail needs to show its label. A container that gives less per step collapses (see `collapsedVariant`). |
| `labels` | input | `AndesStepsLabels \| undefined` | `undefined` | Override the visually hidden status words and the announcement template. |
| `announce` | input | `boolean` | `true` | Announce the new step politely when `current` changes after the first render. |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `beforeChange` | input | `((to: number, from: number) => boolean \| Promise<boolean>) \| undefined` | `undefined` | Asked before the user's click or Enter/Space moves to another step: return `false` (or a promise of it) to stay where you are, e.g. while the current step is not valid. |
| `changed` | output | `number` | — | Emits the zero-based index of a step the user selected (click or Enter/Space). |

Content slots: `default`, `andes-step-panel`

## Types

```ts
type AndesStepContent = string | TemplateRef<unknown>;

type AndesStepIcon = string | TemplateRef<AndesStepIconContext>;

interface AndesStepIconContext {
  $implicit: AndesStepStatus;
  status: AndesStepStatus;
  /** Zero-based position of the step. */
  index: number;
  /** Whether this is the step `current` points at. */
  current: boolean;
}

type AndesStepStatus =
  'wait' | 'process' | 'finish' | 'error' | 'warning' | 'loading';

type AndesStepsClassNames = Partial<Record<AndesStepsPart, string>>;

type AndesStepsClassNamesInput =
  AndesStepsClassNames | ((info: AndesStepsPartInfo) => AndesStepsClassNames);

type AndesStepsCollapsedVariant =
  'stack' | 'summary' | 'summary-controls' | 'track';

type AndesStepsConnector = 'solid' | 'dashed' | 'dotted';

type AndesStepsDensity = 'compact' | 'default' | 'comfortable';

type AndesStepsIndicator = 'auto' | 'number' | 'none';

interface AndesStepsLabels {
  wait?: string;
  process?: string;
  finish?: string;
  error?: string;
  warning?: string;
  loading?: string;
  stepOf?: string;
  optional?: string;
  more?: string;
  /** Name of the button that goes to the previous step of a collapsed `segments` trail. */
  previous?: string;
  /** Name of the button that goes to the next step of a collapsed `segments` trail. */
  next?: string;
}

type AndesStepsOrientation = 'horizontal' | 'vertical';

type AndesStepsPart =
  | 'root'
  | 'item'
  | 'icon'
  | 'content'
  | 'title'
  | 'subtitle'
  | 'description'
  | 'end'
  | 'tail'
  | 'rail'
  | 'summary';

interface AndesStepsPartInfo {
  type: AndesStepsType;
  variant: AndesStepsVariant;
  orientation: AndesStepsOrientation;
  size: AndesStepsSize;
  density: AndesStepsDensity;
  /** The trail's current step. */
  current: number;
  /** The trail's `status`. */
  status: AndesStepStatus;
  /** Zero-based index of the step being styled; `-1` for the root. */
  index: number;
  /** Status of the step being styled; the trail's status for the root. */
  stepStatus: AndesStepStatus;
}

type AndesStepsSize = 'default' | 'small';

type AndesStepsStyles = Partial<
  Record<AndesStepsPart, Record<string, string | number>>
>;

type AndesStepsStylesInput =
  AndesStepsStyles | ((info: AndesStepsPartInfo) => AndesStepsStyles);

type AndesStepsTitlePlacement = 'horizontal' | 'vertical';

type AndesStepsType =
  'default' | 'dot' | 'panel' | 'navigation' | 'inline' | 'segments';

type AndesStepsVariant = 'soft' | 'solid' | 'outline' | 'plain';
```

## Tokens it reads

`--andes-color-background`, `--andes-color-border`, `--andes-color-danger`, `--andes-color-danger-foreground`, `--andes-color-danger-hover`, `--andes-color-danger-text`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-primary`, `--andes-color-primary-active`, `--andes-color-primary-foreground`, `--andes-color-primary-hover`, `--andes-color-primary-text`, `--andes-color-warning`, `--andes-color-warning-foreground`, `--andes-color-warning-hover`, `--andes-color-warning-text`, `--andes-font-family`, `--andes-font-size-sm`, `--andes-font-size-xs`, `--andes-font-weight-medium`, `--andes-font-weight-regular`, `--andes-font-weight-semibold`, `--andes-line-height-sm`, `--andes-motion-duration-800ms`, `--andes-motion-duration-cycle-reduced`, `--andes-motion-duration-mid`, `--andes-motion-duration-slow`, `--andes-px-0-5`, `--andes-px-1`, `--andes-px-10`, `--andes-px-2`, `--andes-px-3`, `--andes-px-4`, `--andes-px-6`, `--andes-radius-full`, `--andes-radius-lg`, `--andes-radius-md`, `--andes-radius-sm`, `--andes-size-0-5`, `--andes-size-0-75`, `--andes-size-1`, `--andes-size-1-25`, `--andes-size-1-5`, `--andes-size-10`, `--andes-size-12`, `--andes-size-2`, `--andes-size-2-5`, `--andes-size-2-75`, `--andes-size-3`, `--andes-size-3-25`, `--andes-size-3-5`, `--andes-size-4`, `--andes-size-4-5`, `--andes-size-40`, `--andes-size-44`, `--andes-size-5`, `--andes-size-6`, `--andes-size-7`, `--andes-size-8`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-steps-border-fallback`, `--andes-steps-count`, `--andes-steps-danger-fallback`, `--andes-steps-description-max-width`, `--andes-steps-focus-ring-fallback`, `--andes-steps-foreground-fallback`, `--andes-steps-muted-fallback`, `--andes-steps-muted-foreground-fallback`, `--andes-steps-nav-arrow-color`, `--andes-steps-offset`, `--andes-steps-pill-background`, `--andes-steps-primary-fallback`, `--andes-steps-segment-accent`, `--andes-steps-segment-accent-foreground`, `--andes-steps-segment-gap`, `--andes-steps-segment-height`, `--andes-steps-segment-track`, `--andes-steps-surface`, `--andes-steps-tail-mask-opaque`, `--andes-swatch-0f172a`, `--andes-swatch-2563eb`, `--andes-swatch-64748b`, `--andes-swatch-black`, `--andes-swatch-d1d5db`, `--andes-swatch-dc2626`, `--andes-swatch-f1f5f9`, `--andes-text-font-size`, `--andes-z-index-behind`
