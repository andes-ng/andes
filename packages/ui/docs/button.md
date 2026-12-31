# button

## Use it for

An action the person triggers: save, delete, open a dialog. With `href` it is a link that looks like a button.

## Not for

- Choosing one option among a few: `andes-segmented` or `andes-radio-group`.
- Turning a setting on or off: `andes-switch`.

## Import

```ts
import { AndesButton, AndesButtonGroup } from '@andes-ng/ui';
```

## Example

```html
<andes-button variant="primary" [clickAction]="save">Save</andes-button>
<andes-button variant="outline" (click)="cancel()">Cancel</andes-button>
```

## API

### `AndesButton`

Selector: `andes-button`

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `variant` | input | `AndesButtonVariant` | `'primary'` | — |
| `size` | input | `AndesButtonSize \| undefined` | `undefined` | Control size. Left unset, the button takes the size of an enclosing `andes-button-group`, else of an enclosing `andesForm`, else `md`. |
| `shape` | input | `AndesButtonShape` | `'default'` | — |
| `color` | input | `AndesButtonColor \| undefined` | `undefined` | — |
| `danger` | input | `boolean` | `false` | Shorthand for `color="danger"`: a destructive action in any variant. Wins over `color`. |
| `ripple` | input | `boolean` | `true` | Press feedback ripple. Turn it off for dense toolbars or custom press styling. |
| `pressScale` | input | `boolean` | `true` | Press feedback scale: while pressed the button scales a little (`--andes-button-press-scale`, 0.98 by default) with a short ease. Disabled and loading buttons, links and users who prefer reduced motion get none; turn it off here for a button with its own press styling. |
| `elevation` | input | `AndesButtonElevation` | `'none'` | Resting shadow for a floating button. Inside a `andes-button-group` the group owns it. |
| `disabled` | input | `boolean` | `false` | — |
| `loading` | input | `boolean` | `false` | — |
| `loadingDelay` | input | `number` | `0` | — |
| `loadingIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | — |
| `loadingLabel` | input | `string` | `'Loading'` | What a screen reader announces when the button turns busy. |
| `clickAction` | input | `AndesButtonClickAction \| undefined` | `undefined` | Async click handler: runs on every click and, when it returns a promise, keeps the button in its loading state (blocked, with a spinner and `aria-busy`) until the promise settles. A rejection goes to Angular's `ErrorHandler`. Independent of the `(click)` event. |
| `interruptible` | input | `boolean` | `false` | Keeps the button clickable while a `clickAction` is pending: the spinner and `aria-busy` still show, a click starts a fresh action and only the newest one ends the loading state. |
| `focusableWhenDisabled` | input | `boolean` | `false` | Keeps a disabled or loading button in the tab order: it carries `aria-disabled` instead of the native `disabled` attribute, so keyboard focus is never dropped mid-action. Clicks are still blocked. |
| `fullWidth` | input | `boolean` | `false` | — |
| `href` | input | `string \| undefined` | `undefined` | — |
| `target` | input | `string \| undefined` | `undefined` | — |
| `type` | input | `AndesButtonType` | `'button'` | — |
| `rel` | input | `string \| undefined` | `undefined` | The `rel` of the link rendered for `href` (for example `noopener noreferrer`). |
| `form` | input | `string \| undefined` | `undefined` | The id of the form the button belongs to, when it is not inside it (`form` attribute). |
| `name` | input | `string \| undefined` | `undefined` | The `name` submitted with the form, together with `value`. |
| `value` | input | `string \| number \| undefined` | `undefined` | The `value` submitted with the form when this button submits it. |
| `ghost` | input | `boolean` | `false` | — |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | — |
| `aria-invalid` | input | `boolean` | `false` | — |
| `aria-current` | input | `AndesButtonAriaCurrent \| undefined` | `undefined` | Marks the button as the current item of a set (`page` for the current page of a pagination, `step`, `location`...), on the real button or link a screen reader reports. |

Content slots: `[slot=icon-start]`, `default`, `[slot=icon-end]`

### `AndesButtonGroup`

Selector: `andes-button-group`

Joins adjacent buttons into one segmented control: inner corners are squared off and
neighbouring borders overlap so the row reads as a single unit (a split button, a pager, a
toolbar cluster). `size` applies to every button that doesn't set its own, `disabled` to all
of them, and `elevation` raises the whole group on one shadow. Name the group with
`aria-label` so a screen reader announces what its buttons act on.

With `roving` the group is a single tab stop: arrow keys along the orientation move between
its buttons (Home and End jump to the ends), and the last one focused is the one Tab returns to.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `size` | input | `AndesButtonSize \| undefined` | `undefined` | — |
| `orientation` | input | `AndesButtonGroupOrientation` | `'horizontal'` | — |
| `disabled` | input | `boolean` | `false` | Disables every button in the group, whatever their own `disabled` says. |
| `elevation` | input | `AndesButtonElevation` | `'none'` | Shadow of the whole group, which the joined buttons share. |
| `roving` | input | `boolean` | `false` | One tab stop with arrow-key movement between the buttons (a roving tabindex). |

Content slots: `default`

## Types

```ts
type AndesButtonAriaCurrent =
  'page' | 'step' | 'location' | 'date' | 'time' | 'true' | 'false';

type AndesButtonClickAction = (
  event: MouseEvent,
) => void | PromiseLike<unknown>;

type AndesButtonColor =
  'primary' | 'danger' | 'success' | 'warning' | 'info';

type AndesButtonElevation = 'none' | 'low' | 'medium' | 'high';

type AndesButtonGroupOrientation = 'horizontal' | 'vertical';

type AndesButtonShape = 'default' | 'full' | 'round' | 'circle';

type AndesButtonSize =
  'xs' | 'sm' | 'md' | 'lg' | 'icon-xs' | 'icon-sm' | 'icon' | 'icon-lg';

type AndesButtonType = 'button' | 'submit' | 'reset';

type AndesButtonVariant =
  | 'primary'
  | 'secondary'
  | 'danger'
  | 'outline'
  | 'dashed'
  | 'filled'
  | 'ghost'
  | 'link';
```

## Also exported

- `ANDES_BUTTON_CONTEXT`
- `ANDES_BUTTON_GROUP`

## Tokens it reads

`--andes-button-color`, `--andes-button-color-active`, `--andes-button-color-foreground`, `--andes-button-color-ghost`, `--andes-button-color-hover`, `--andes-button-color-text`, `--andes-button-group-radius`, `--andes-button-press-duration`, `--andes-button-press-ease`, `--andes-button-press-scale`, `--andes-color-accent`, `--andes-color-accent-foreground`, `--andes-color-accent-hover`, `--andes-color-background`, `--andes-color-border`, `--andes-color-danger`, `--andes-color-danger-active`, `--andes-color-danger-foreground`, `--andes-color-danger-ghost`, `--andes-color-danger-hover`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-ghost`, `--andes-color-ghost-foreground`, `--andes-color-info`, `--andes-color-info-active`, `--andes-color-info-foreground`, `--andes-color-info-hover`, `--andes-color-primary`, `--andes-color-primary-active`, `--andes-color-primary-foreground`, `--andes-color-primary-ghost`, `--andes-color-primary-hover`, `--andes-color-primary-text`, `--andes-color-secondary`, `--andes-color-secondary-active`, `--andes-color-secondary-foreground`, `--andes-color-secondary-hover`, `--andes-color-success`, `--andes-color-success-active`, `--andes-color-success-foreground`, `--andes-color-success-hover`, `--andes-color-warning`, `--andes-color-warning-active`, `--andes-color-warning-foreground`, `--andes-color-warning-hover`, `--andes-control-font-size-lg`, `--andes-control-font-size-md`, `--andes-control-font-size-sm`, `--andes-control-height-lg`, `--andes-control-height-md`, `--andes-control-height-sm`, `--andes-control-line-height`, `--andes-control-padding-x-sm`, `--andes-control-radius-lg`, `--andes-control-radius-md`, `--andes-control-radius-sm`, `--andes-em-0-12`, `--andes-em-1`, `--andes-font-family`, `--andes-font-size-md`, `--andes-font-size-sm`, `--andes-font-size-xs`, `--andes-font-weight-medium`, `--andes-line-height-md`, `--andes-line-height-xs`, `--andes-motion-duration-cycle`, `--andes-motion-duration-cycle-reduced`, `--andes-motion-duration-fast`, `--andes-motion-duration-slow`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-1-5`, `--andes-px-2`, `--andes-radius-full`, `--andes-radius-md`, `--andes-shadow-lg`, `--andes-shadow-md`, `--andes-shadow-sm`, `--andes-size-10`, `--andes-size-3-75`, `--andes-size-5`, `--andes-size-6`, `--andes-size-8`, `--andes-space-1`, `--andes-space-2`, `--andes-swatch-white`, `--andes-text-line-height`, `--andes-z-index-lifted`
