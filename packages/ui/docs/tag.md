# tag

## Use it for

A short label that categorizes or states the status of an item, optionally removable or checkable.

## Not for

- A count or dot attached to another element: `andes-badge`.
- Triggering an action: `andes-button`.
- A message that explains something: `andes-alert`.

## Import

```ts
import { AndesCheckableTagGroup, AndesTag } from '@andes-ng/ui';
```

## Example

```html
<andes-tag color="success">Approved</andes-tag>
<andes-tag closable (closed)="removeFilter()">Region: North</andes-tag>
```

## API

### `AndesCheckableTagGroup`

Selector: `andes-checkable-tag-group`

A group of checkable tags: renders one checkable `andes-tag` per option and manages the
selection as a single `[(value)]`. Each tag stays a native toggle `<button aria-pressed>`
(Tab moves between them, Enter/Space toggles), grouped under `role="group"` - name it with
`aria-label`.

Single mode deliberately does not behave like a radio group: clicking the selected tag
clears the selection back to `null`, so it can be emptied without a separate reset control.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `options` | input | `readonly (AndesCheckableTagOption \| AndesCheckableTagValue)[]` | `[]` | Options as `{ value, label, disabled? }` objects, or bare values used as their own label. |
| `multiple` | input | `boolean` | `false` | Allow several tags to be checked at once; `value` is then an array. |
| `disabled` | input | `boolean` | `false` | Disables every tag in the group. |
| `value` | two-way | `AndesCheckableTagGroupValue` | `null` | — |
| `classNames` | input | `AndesCheckableTagGroupSemantic<Partial<Record<AndesCheckableTagGroupSemanticPart, string>>> \| undefined` | — | Classes for the group (`root`) and for each option's tag (`item`), as an object or a function. |
| `styles` | input | `AndesCheckableTagGroupSemantic<Partial<Record<AndesCheckableTagGroupSemanticPart, Readonly<Record<string, string \| number>>>>> \| undefined` | — | Inline styles for the same parts as `classNames`; numbers get `px`. |

### `AndesTag`

Selector: `andes-tag`

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `color` | input | `AndesTagColor` | `'default'` | — |
| `icon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Leading icon as a `TemplateRef`, rendered before any projected `slot=icon` content - the template form suits icons that come from data (e.g. a checkable group's options). |
| `variant` | input | `AndesTagVariant` | `'outlined'` | — |
| `bordered` | input | `boolean` | `true` | `false` drops the border, keeping the tag's size unchanged. |
| `disabled` | input | `boolean` | `false` | — |
| `closable` | input | `boolean` | `false` | Renders a close button. By default the component never removes the tag itself - handle `closed` (or opt into `hideOnClose`). |
| `closeIcon` | input | `boolean \| "" \| TemplateRef<unknown> \| null \| undefined` | `undefined` | Custom close-button content as a template, or `true` for the default glyph. Setting either implies `closable`; `false` is the same as leaving it unset. A bare `closeIcon` attribute reads as `true`. |
| `hideOnClose` | input | `boolean` | `false` | Uncontrolled mode: the tag hides itself after `closed` fires, unless a handler called `preventDefault()` on the event. |
| `closeAriaLabel` | input | `string \| undefined` | `undefined` | Accessible name of the close button. Left unset it is "Remove {label}", built from the tag's projected label text, so a row of tags doesn't read as a list of identical "Remove" buttons. Setting it replaces the whole name. |
| `href` | input | `string \| undefined` | `undefined` | Renders the tag as an anchor. Ignored when closable - see tag.html. |
| `target` | input | `string \| undefined` | `undefined` | — |
| `checkable` | input | `boolean` | `false` | A checkable tag toggles its own pressed state on click and renders as a native `<button>` so Enter/Space work with no extra keyboard handling. `color`/`variant` are ignored while checkable - a checkable tag only ever shows its own neutral/checked look, not an arbitrary color. Ignored entirely when closable or `href` is set - see tag.html. |
| `checked` | two-way | `boolean` | `false` | Two-way bindable: `[(checked)]`. Toggles on its own when left unbound. |
| `clickable` | input | `boolean` | `false` | Plain clickable tag (no pressed state) - also renders as a native `<button>`. |
| `avatar` | input | `string \| undefined` | `undefined` | Address of a small round picture shown before the label (decorative - the label names the tag). |
| `classNames` | input | `AndesTagSemantic<Partial<Record<AndesTagSemanticPart, string>>> \| undefined` | — | Classes for the parts of the tag - `root` (the visible tag), `icon` (the icon wrapper) and `content` (the label wrapper) - as an object, or as a function of the tag's props. |
| `styles` | input | `AndesTagSemantic<Partial<Record<AndesTagSemanticPart, Readonly<Record<string, string \| number>>>>> \| undefined` | — | Inline styles for the same parts as `classNames`; numbers get `px`. |
| `closed` | output | `AndesTagCloseEvent` | — | — |
| `tagClick` | output | `MouseEvent` | — | — |

Content slots: `default`, `[slot=icon]`

## Types

```ts
type AndesCheckableTagGroupSemantic<T> =
  T | ((info: AndesCheckableTagGroupSemanticInfo) => T | null | undefined);

interface AndesCheckableTagGroupSemanticInfo {
  readonly props: {
    readonly multiple: boolean;
    readonly disabled: boolean;
  };
}

type AndesCheckableTagGroupSemanticPart = 'root' | 'item';

type AndesCheckableTagGroupValue =
  AndesCheckableTagValue | readonly AndesCheckableTagValue[] | null;

interface AndesCheckableTagOption {
  readonly value: AndesCheckableTagValue;
  readonly label: string;
  readonly disabled?: boolean;
  /** Leading icon, passed through to the tag's `icon` input. */
  readonly icon?: TemplateRef<unknown>;
  /** Extra class(es) for this option's `andes-tag` host - a per-option styling hook. */
  readonly className?: string;
  /** Inline styles for this option's tag (the visible element); numbers get `px`. */
  readonly style?: AndesStyleMap;
}

type AndesCheckableTagValue = string | number;

type AndesStyleMap = Readonly<Record<string, string | number>>;

type AndesTagColor =
  AndesTagPresetColor | AndesPaletteColor | (string & {});

type AndesTagPresetColor =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'processing'
  | 'error';

type AndesTagSemantic<T> =
  T | ((info: AndesTagSemanticInfo) => T | null | undefined);

interface AndesTagSemanticInfo {
  readonly props: AndesTagSemanticProps;
}

type AndesTagSemanticPart = 'root' | 'icon' | 'content';

interface AndesTagSemanticProps {
  readonly color: string;
  readonly variant: 'outlined' | 'filled' | 'solid';
  readonly bordered: boolean;
  readonly disabled: boolean;
  readonly closable: boolean;
  readonly checkable: boolean;
  readonly checked: boolean;
}

type AndesTagVariant = 'outlined' | 'filled' | 'solid';
```

## Also exported

- `AndesTagCloseEvent`: Emitted by `closed`. Calling `preventDefault()` synchronously inside the handler vetoes the close - it only has an effect with `hideOnClose`, since without it the tag never removes itself anyway (the consumer removes it, or doesn't).
  - `preventDefault(): void`

## Tokens it reads

`--andes-color-accent`, `--andes-color-background`, `--andes-color-border`, `--andes-color-danger`, `--andes-color-danger-active`, `--andes-color-danger-foreground`, `--andes-color-danger-text`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-info`, `--andes-color-info-active`, `--andes-color-info-foreground`, `--andes-color-info-text`, `--andes-color-muted`, `--andes-color-primary`, `--andes-color-primary-active`, `--andes-color-primary-foreground`, `--andes-color-primary-hover`, `--andes-color-primary-text`, `--andes-color-secondary`, `--andes-color-secondary-active`, `--andes-color-secondary-foreground`, `--andes-color-success`, `--andes-color-success-active`, `--andes-color-success-foreground`, `--andes-color-success-text`, `--andes-color-warning-active`, `--andes-color-warning-hover`, `--andes-color-warning-text`, `--andes-em-1`, `--andes-font-family`, `--andes-font-size-xs`, `--andes-font-weight-medium`, `--andes-line-height-sm`, `--andes-motion-duration-cycle`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-motion-ease-in-out`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-sm`, `--andes-size-0-75`, `--andes-size-1`, `--andes-size-1-5`, `--andes-size-1-75`, `--andes-size-2-5`, `--andes-size-4`, `--andes-space-2`, `--andes-swatch-white`, `--andes-tag-color`, `--andes-tag-fg`
