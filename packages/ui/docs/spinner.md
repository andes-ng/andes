# spinner

## Use it for

Showing that something is loading. `andes-spinner` is the indicator on its own, next to a sentence or inside a panel. `andes-spin` wraps content and covers it while `spinning`.

- A quick load that should not flash: `delay` holds the indicator back, and `minDuration` keeps a shown one long enough to be read.
- A narrow block, such as a button or a small card: `inline`, so the indicator centres on it.
- Your own drawing: an `ng-template` in `indicator`, named by `tip` or `label`.
- Work that blocks the whole page: `fullscreen`, with `percent` when its progress is known.

The veil stops the pointer, not the keyboard: disable the controls that must not be used while loading.

## Not for

- A first load whose layout is already known: `andes-skeleton`.
- A button waiting for its own action: the `loading` input of `andes-button`.

## Import

```ts
import { AndesSpin, AndesSpinner } from '@andes-ng/ui';
```

## Example

```html
<andes-spin
  [spinning]="saving()"
  [delay]="300"
  [minDuration]="500"
  tip="Saving"
>
  <andes-button [disabled]="saving()" (click)="save()">Save</andes-button>
</andes-spin>

<andes-spinner size="sm" label="Loading invoices" />
```

## API

### `AndesSpin`

Selector: `andes-spin`

Wraps content and covers it with a loading indicator while `spinning`.

- The projected content is dimmed and blurred, set `aria-busy` on the host, and cannot be
  clicked or selected while the indicator shows. Keyboard focus is not trapped; disable the
  controls that must not be used while loading.
- `delay` holds the indicator back so fast loads never flash it. Turning `spinning` off
  cancels a pending indicator and hides a visible one at once.
- The indicator sits at the centre of the host, and for tall content it sticks to the centre
  of the nearest scrolling viewport (the page, or the scrolling ancestor) instead of the
  middle of a long list.
- The veil fades in and, faster, out; under reduced motion it appears and leaves at once.
- `fullscreen` covers the whole viewport with the indicator over a scrim and leaves the
  content alone. It is positioned with `position: fixed`, so an ancestor with a `transform`
  or `filter` would confine it.

Styling hooks: `--andes-spin-scrim` (overlay colour), `--andes-spin-content-opacity`,
`--andes-spin-content-blur`, plus the spinner's own hooks.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `spinning` | input | `boolean` | `true` | Whether the content is loading. |
| `delay` | input | `number` | `0` | Milliseconds to wait before the indicator shows; 0 shows it immediately. |
| `minDuration` | input | `number` | `0` | Milliseconds the indicator stays once it shows, even if the load ends sooner, so it never flashes. It does not hold back a load that ends inside `delay`. |
| `tip` | input | `string \| undefined` | `undefined` | — |
| `indicator` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Your own drawing instead of the spinner. It is decorative: `tip` or `label` still name the status, and `variant`, `size` and `percent` do not apply to it. |
| `variant` | input | `AndesSpinnerVariant` | `'ring'` | — |
| `size` | input | `AndesSpinnerSize` | `'md'` | — |
| `percent` | input | `AndesSpinnerPercent \| undefined` | `undefined` | Determinate progress (0-100) or `'auto'` for a simulated one. |
| `label` | input | `string` | `'Loading'` | Visually hidden status text when there is no visible `tip`. |
| `fullscreen` | input | `boolean` | `false` | Cover the whole viewport instead of the projected content. |
| `inline` | input | `boolean` | `false` | Shrink the host to its content instead of filling the line, so the indicator centres on a narrow block (a button, a small card). |

Content slots: `default`

### `AndesSpinner`

Selector: `andes-spinner`

A standalone loading indicator: a ring (default), three dots or three bars, with an optional
`tip` and a determinate `percent`.

Indeterminate spinners are `role="status"` with a visually hidden label (the `tip` doubles as
the label when set). With a `percent` the host becomes a `role="progressbar"`. Under
`prefers-reduced-motion` the loop is not removed - it slows down (a gentle fade for dots and
bars, a slow turn for the ring) so the loading state stays visible.

Styling hooks: `--andes-spinner-color`, `--andes-spinner-track-color`,
`--andes-spinner-size`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `variant` | input | `AndesSpinnerVariant` | `'ring'` | — |
| `size` | input | `AndesSpinnerSize` | `'md'` | `sm` 16px, `md` 24px (default), `lg` 40px, a pixel number, or a CSS length. |
| `tip` | input | `string \| undefined` | `undefined` | Text shown under the indicator; it is also the status label when set. |
| `label` | input | `string` | `'Loading'` | Visually hidden status text, used when there is no visible `tip`. |
| `percent` | input | `AndesSpinnerPercent \| undefined` | `undefined` | Switches the ring to a determinate fill (0-100). `'auto'` simulates progress that slows down as it approaches the end and never completes by itself. Only the ring is determinate; the other variants keep animating and just report the value. |

## Types

```ts
type AndesSpinnerPercent = number | 'auto';

type AndesSpinnerSize = AndesSpinnerSizePreset | number | string;

type AndesSpinnerSizePreset = 'sm' | 'md' | 'lg';

type AndesSpinnerVariant = 'ring' | 'dots' | 'bars';
```

## Tokens it reads

`--andes-color-background`, `--andes-color-muted-foreground`, `--andes-color-primary`, `--andes-font-family`, `--andes-font-size-xs`, `--andes-line-height-sm`, `--andes-motion-duration-cycle`, `--andes-motion-duration-cycle-reduced`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-motion-duration-slow`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-radius-full`, `--andes-space-1`, `--andes-space-2`, `--andes-spin-content-blur`, `--andes-spin-content-opacity`, `--andes-spin-scrim`, `--andes-spin-viewport`, `--andes-spinner-color`, `--andes-spinner-size`, `--andes-spinner-track-color`, `--andes-text-font-size`, `--andes-text-line-height`, `--andes-z-index-lifted`, `--andes-z-index-overlay`
