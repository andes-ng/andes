# alert

## Use it for

A message that stays in the page to tell the person about a state or a problem, with a severity, optional actions and an optional close button. With `banner` it spans the top of a page or section.

## Not for

- Brief feedback after an action that goes away by itself: `AndesToastService` or `AndesMessageService`.
- A decision the person must take before going on: `andes-alert-dialog`.
- The validation error of one form field: `andes-form-field` with `andes-form-error`.
- A place with no content yet: `andes-empty`.

## Import

```ts
import { AndesAlert } from '@andes-ng/ui';
```

## Example

```html
<andes-alert
  severity="warning"
  title="Your trial ends soon"
  description="Add a payment method to keep your projects."
  closable
  (afterClose)="dismiss()"
/>
```

## API

### `AndesAlert`

Selector: `andes-alert`

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `severity` | input | `AndesAlertSeverity \| undefined` | `undefined` | Left unset, resolves to `info` - or to `warning` in `banner` mode. |
| `variant` | input | `AndesAlertVariant` | `'tinted'` | — |
| `size` | input | `AndesAlertSize` | `'md'` | — |
| `closable` | input | `boolean` | `false` | — |
| `showIcon` | input | `boolean` | `true` | — |
| `banner` | input | `boolean` | `false` | Full-width, square-cornered strip for the top of a page or panel. It keeps the card's quiet language - neutral surface, tinted hairline - and only drops what makes it read as a floating card: the radius and the inline-side borders. |
| `marquee` | input | `boolean` | `false` | Scrolls the description across the alert in a continuous loop, for a one-line notice that is longer than the space it gets (typically inside a `banner`). The loop pauses while the pointer is over the alert or focus is inside it, and is replaced by the normal wrapped text under prefers-reduced-motion. |
| `marqueeSpeed` | input | `number` | `DEFAULT_MARQUEE_SPEED` | Marquee speed in pixels per second, so long and short messages travel at the same pace. |
| `role` | input | `AndesAlertRole \| undefined` | `undefined` | Overrides the automatically-picked ARIA role. Leave unset unless the consumer knows better than the component's own default whether this alert is static page content or a dynamically-inserted announcement - see the default logic in `resolvedRole` below. |
| `closeLabel` | input | `string` | `'Close'` | — |
| `closeText` | input | `string \| null` | `null` | Visible text for the close button instead of the (x) glyph, for a dismissal that reads as an acknowledgement ("Got it", "Dismiss"). The text is then the button's accessible name - `closeLabel` is dropped so the spoken name always matches what is on screen. A `closeIcon` template still wins over it. |
| `closeDisabled` | input | `boolean` | `false` | Keeps the close button visible but inert - e.g. while the request the alert reports on is still in flight. Native `disabled`, so the button also leaves the tab order. |
| `actionPlacement` | input | `AndesAlertActionPlacement` | `'bottom'` | — |
| `open` | two-way | `boolean` | `true` | Whether the alert is shown. Two-way (`[(open)]`), so a consumer can hide it, bring it back or follow what the user did without an `@if`: setting it to false collapses the alert the way the close button does, and the close button, a `duration` timeout or a finished collapse write false back. |
| `duration` | input | `number \| null` | `null` | Closes the alert by itself after this many milliseconds, through the same `closing` event as the close button (`reason: 'timeout'`). The countdown holds while the pointer is over the alert or focus is inside it, and picks up where it stopped. Unset or 0 keeps the alert until it is dismissed. |
| `classNames` | input | `AndesAlertSemanticValue<Partial<Record<AndesAlertPart, string>>>` | `undefined` | Extra class names for the alert's parts (`root`, `icon`, `section`, `title`, `description`, `actions`, `close`), as an object or as a function of the alert's props - so a consumer can style one part without reaching into the component's encapsulated stylesheet. The component's own rules are scoped to it, so a consumer rule made of one class loses to them: repeat the class (`.mine.mine`) to out-weigh it, or use `styles`, which always wins. |
| `styles` | input | `AndesAlertSemanticValue<Partial<Record<AndesAlertPart, AndesAlertPartStyle>>>` | `undefined` | Inline styles for the same parts as `classNames`; takes an object or a function too. |
| `icon` | input | `TemplateRef<AndesAlertTemplateContext> \| null` | `null` | Replaces the built-in severity glyph. Still gated by `showIcon`, still severity-tinted. |
| `closeIcon` | input | `TemplateRef<AndesAlertTemplateContext> \| null` | `null` | Replaces the built-in close (x) glyph. The button keeps `closeLabel` as its name. |
| `title` | input | `AndesAlertContent` | `null` | Alternative to projecting `[slot=title]`; when set it wins over the slot. |
| `description` | input | `AndesAlertContent` | `null` | Alternative to projecting default content; when set it wins over the projection. |
| `action` | input | `TemplateRef<AndesAlertTemplateContext> \| null` | `null` | Alternative to projecting `[slot=action]`; when set it wins over the slot. |
| `closing` | output | `AndesAlertCloseEvent` | — | Fires when the close button is activated, before anything is hidden. Call `preventDefault()` on the event to keep the alert open. |
| `afterClose` | output | `void` | — | Fires once the alert has finished collapsing and is no longer rendered. |

Content slots: `default`, `[slot=title]`, `[slot=action]`

## Types

```ts
type AndesAlertActionPlacement = 'bottom' | 'end';

type AndesAlertContent =
  string | TemplateRef<AndesAlertTemplateContext> | null | undefined;

type AndesAlertPart =
  'root' | 'icon' | 'section' | 'title' | 'description' | 'actions' | 'close';

type AndesAlertPartStyle = Record<string, string | number | null>;

type AndesAlertRole = 'alert' | 'status';

interface AndesAlertSemanticInfo {
  props: {
    /** The resolved severity - i.e. after `banner`'s `warning` default has been applied. */
    severity: AndesAlertSeverity;
    variant: AndesAlertVariant;
    size: AndesAlertSize;
    banner: boolean;
    closable: boolean;
    showIcon: boolean;
    marquee: boolean;
    actionPlacement: AndesAlertActionPlacement;
  };
}

type AndesAlertSemanticValue<T> =
  T | ((info: AndesAlertSemanticInfo) => T) | null | undefined;

type AndesAlertSeverity =
  'neutral' | 'success' | 'info' | 'warning' | 'danger';

type AndesAlertSize = 'sm' | 'md';

interface AndesAlertTemplateContext {
  /** The resolved severity - i.e. after `banner`'s `warning` default has been applied. */
  $implicit: AndesAlertSeverity;
  severity: AndesAlertSeverity;
}

type AndesAlertVariant = 'tinted' | 'filled' | 'outlined' | 'solid';
```

## Also exported

- `AndesAlertCloseEvent`: Emitted by `closing` before the alert starts hiding. Beyond observing the dismissal, `preventDefault()` lets a consumer veto it (e.g. to confirm first, or to keep the alert until a request settles) without having to own the visibility state themselves. A veto of a `timeout` closes nothing and is not retried until `duration` changes.
  - `preventDefault(): void`

## Tokens it reads

`--andes-alert-accent`, `--andes-alert-border-width`, `--andes-alert-close-box`, `--andes-alert-close-glyph`, `--andes-alert-close-ink`, `--andes-alert-control-size`, `--andes-alert-danger-bg`, `--andes-alert-danger-border`, `--andes-alert-danger-icon`, `--andes-alert-danger-solid`, `--andes-alert-danger-solid-ink`, `--andes-alert-description-size`, `--andes-alert-font-size`, `--andes-alert-icon-gap`, `--andes-alert-icon-size`, `--andes-alert-info-bg`, `--andes-alert-info-border`, `--andes-alert-info-icon`, `--andes-alert-info-solid`, `--andes-alert-info-solid-ink`, `--andes-alert-ink`, `--andes-alert-ink-soft`, `--andes-alert-leading`, `--andes-alert-neutral-bg`, `--andes-alert-neutral-border`, `--andes-alert-neutral-icon`, `--andes-alert-neutral-solid`, `--andes-alert-neutral-solid-ink`, `--andes-alert-padding-block`, `--andes-alert-padding-inline`, `--andes-alert-row-gap`, `--andes-alert-shadow`, `--andes-alert-solid`, `--andes-alert-solid-ink`, `--andes-alert-success-bg`, `--andes-alert-success-border`, `--andes-alert-success-icon`, `--andes-alert-success-solid`, `--andes-alert-success-solid-ink`, `--andes-alert-surface`, `--andes-alert-tint`, `--andes-alert-tint-border`, `--andes-alert-title-leading`, `--andes-alert-title-size`, `--andes-alert-title-weight`, `--andes-alert-trailing-gap`, `--andes-alert-warning-bg`, `--andes-alert-warning-border`, `--andes-alert-warning-icon`, `--andes-alert-warning-solid`, `--andes-alert-warning-solid-ink`, `--andes-color-background`, `--andes-color-border`, `--andes-color-card`, `--andes-color-card-foreground`, `--andes-color-danger`, `--andes-color-danger-foreground`, `--andes-color-danger-text`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-info`, `--andes-color-info-foreground`, `--andes-color-info-solid`, `--andes-color-info-text`, `--andes-color-muted-foreground`, `--andes-color-success`, `--andes-color-success-foreground`, `--andes-color-success-solid`, `--andes-color-success-text`, `--andes-color-warning`, `--andes-color-warning-foreground`, `--andes-color-warning-text`, `--andes-font-family`, `--andes-font-weight-medium`, `--andes-font-weight-regular`, `--andes-motion-duration-15000ms`, `--andes-motion-duration-slow`, `--andes-px-1`, `--andes-px-11`, `--andes-px-2`, `--andes-radius-lg`, `--andes-radius-sm`, `--andes-size-0-5`, `--andes-size-1-5`, `--andes-size-2`, `--andes-size-2-5`, `--andes-size-3`, `--andes-size-3-25`, `--andes-size-3-5`, `--andes-size-4`, `--andes-size-4-5`, `--andes-size-5`, `--andes-size-6`, `--andes-space-2`, `--andes-space-3`
