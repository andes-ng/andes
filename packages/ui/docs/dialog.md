# dialog

## Use it for

A modal window over the page for a short task or detail that keeps the person in context. `andes-alert-dialog` is for confirming a consequential action, such as a deletion.

## Not for

- A small confirmation anchored to the control that asked for it: `andes-popconfirm`.
- Extra content or controls next to an element without blocking the page: `andes-popover`.
- A message that needs no answer: `andes-alert` or `AndesToastService`.

## Import

```ts
import { AndesAlertDialog, AndesAlertDialogAcknowledge, AndesAlertDialogAction, AndesAlertDialogCancel, AndesAlertDialogClose, AndesAlertDialogConfirmPhrase, AndesAlertDialogContent, AndesAlertDialogContentTemplate, AndesAlertDialogCountdown, AndesAlertDialogDescription, AndesAlertDialogError, AndesAlertDialogFooter, AndesAlertDialogHeader, AndesAlertDialogIcon, AndesAlertDialogImpact, AndesAlertDialogSecondary, AndesAlertDialogTitle, AndesAlertDialogTrigger, AndesDialog, AndesDialogClose, AndesDialogContent, AndesDialogContentTemplate, AndesDialogDescription, AndesDialogFooter, AndesDialogHeader, AndesDialogTitle, AndesDialogTrigger } from '@andes-ng/ui';
```

## Example

```html
<andes-dialog>
  <andes-button andesDialogTrigger>Edit profile</andes-button>
  <andes-dialog-content *andesDialogContent>
    <h2 andesDialogTitle>Edit profile</h2>
    <andes-input aria-label="Name" [(value)]="name" />
    <andes-button andesDialogClose (click)="save()">Save</andes-button>
  </andes-dialog-content>
</andes-dialog>

<andes-alert-dialog tone="danger">
  <andes-button andesAlertDialogTrigger>Delete project</andes-button>
  <andes-alert-dialog-content *andesAlertDialogContent>
    <h2 andesAlertDialogTitle>Delete this project?</h2>
    <p andesAlertDialogDescription>This cannot be undone.</p>
    <div andesAlertDialogFooter>
      <andes-button andesAlertDialogCancel>Cancel</andes-button>
      <andes-button andesAlertDialogAction [confirm]="remove"
        >Delete</andes-button
      >
    </div>
  </andes-alert-dialog-content>
</andes-alert-dialog>
```

## Parts

Read the page of each part you write.

| Part | Selector |
| --- | --- |
| [`AndesAlertDialog`](dialog/AndesAlertDialog.md) | `andes-alert-dialog` |
| [`AndesAlertDialogAcknowledge`](dialog/AndesAlertDialogAcknowledge.md) | `andes-alert-dialog-acknowledge` |
| [`AndesAlertDialogAction`](dialog/AndesAlertDialogAction.md) | `[andesAlertDialogAction]` |
| [`AndesAlertDialogCancel`](dialog/AndesAlertDialogCancel.md) | `[andesAlertDialogCancel]` |
| [`AndesAlertDialogClose`](dialog/AndesAlertDialogClose.md) | `[andesAlertDialogClose]` |
| [`AndesAlertDialogConfirmPhrase`](dialog/AndesAlertDialogConfirmPhrase.md) | `andes-alert-dialog-confirm-phrase` |
| [`AndesAlertDialogContent`](dialog/AndesAlertDialogContent.md) | `andes-alert-dialog-content` |
| [`AndesAlertDialogContentTemplate`](dialog/AndesAlertDialogContentTemplate.md) | `[andesAlertDialogContent]` |
| [`AndesAlertDialogCountdown`](dialog/AndesAlertDialogCountdown.md) | `andes-alert-dialog-countdown` |
| [`AndesAlertDialogDescription`](dialog/AndesAlertDialogDescription.md) | `[andesAlertDialogDescription]` |
| [`AndesAlertDialogError`](dialog/AndesAlertDialogError.md) | `andes-alert-dialog-error` |
| [`AndesAlertDialogFooter`](dialog/AndesAlertDialogFooter.md) | `[andesAlertDialogFooter]` |
| [`AndesAlertDialogHeader`](dialog/AndesAlertDialogHeader.md) | `[andesAlertDialogHeader]` |
| [`AndesAlertDialogIcon`](dialog/AndesAlertDialogIcon.md) | `andes-alert-dialog-icon` |
| [`AndesAlertDialogImpact`](dialog/AndesAlertDialogImpact.md) | `andes-alert-dialog-impact` |
| [`AndesAlertDialogSecondary`](dialog/AndesAlertDialogSecondary.md) | `[andesAlertDialogSecondary]` |
| [`AndesAlertDialogTitle`](dialog/AndesAlertDialogTitle.md) | `[andesAlertDialogTitle]` |
| [`AndesAlertDialogTrigger`](dialog/AndesAlertDialogTrigger.md) | `[andesAlertDialogTrigger]` |
| [`AndesDialog`](dialog/AndesDialog.md) | `andes-dialog` |
| [`AndesDialogClose`](dialog/AndesDialogClose.md) | `[andesDialogClose]` |
| [`AndesDialogContent`](dialog/AndesDialogContent.md) | `andes-dialog-content` |
| [`AndesDialogContentTemplate`](dialog/AndesDialogContentTemplate.md) | `[andesDialogContent]` |
| [`AndesDialogDescription`](dialog/AndesDialogDescription.md) | `[andesDialogDescription]` |
| [`AndesDialogFooter`](dialog/AndesDialogFooter.md) | `[andesDialogFooter]` |
| [`AndesDialogHeader`](dialog/AndesDialogHeader.md) | `[andesDialogHeader]` |
| [`AndesDialogTitle`](dialog/AndesDialogTitle.md) | `[andesDialogTitle]` |
| [`AndesDialogTrigger`](dialog/AndesDialogTrigger.md) | `[andesDialogTrigger]` |

## Also exported

- `ANDES_ALERT_DIALOG_IMPORTS`: Everything a consumer needs to import to use the Alert Dialog compound.
- `ANDES_DIALOG_IMPORTS`: Everything a consumer needs to import to use the Dialog compound.
- `AndesDialogMethodRef`: Handle to one imperative dialog: `update`/`destroy` it, or await its `result` promise to learn how it closed.
  - `update(patch: Partial<AndesDialogMethodConfig> | ((previous: AndesDialogMethodConfig) => Partial<AndesDialogMethodConfig>)): void`: Merges new configuration into the open dialog - retitle it, flip `okDisabled`, swap its content. Accepts a patch or a function of the previous config.
  - `destroy(): void`: Closes the dialog without running `onOk`/`onCancel`. `result` settles `false`.
- `AndesDialogRoot`: The root of a dialog compound, as seen by its sub-parts.
  - `show(): void`: Opens the dialog.
  - `hide(reason?: AndesOverlayCloseReason | undefined): void`: Closes the dialog, reporting `reason` on the `closed` output.
  - `toggle(): void`: Opens the dialog if closed, closes it if open.
  - `toggleFullscreen(): void`: Switches between the regular surface and the fullscreen one.
  - `requestOk(): void`: The built-in OK action: emits `ok`. Does not close; the consumer decides when.
  - `requestCancel(): void`: The built-in Cancel/"x" action: emits `cancelled` and closes, reporting `'close-button'`.
- `AndesDialogService`: Imperative dialogs: `confirm()`, `info()`, `success()`, `error()` and `warning()`.
  - `confirm(config: AndesDialogMethodConfig): AndesDialogMethodRef`: A confirmation with OK and Cancel.
  - `info(config: AndesDialogMethodConfig): AndesDialogMethodRef`: An informational acknowledgement (OK only).
  - `success(config: AndesDialogMethodConfig): AndesDialogMethodRef`: A success acknowledgement (OK only).
  - `error(config: AndesDialogMethodConfig): AndesDialogMethodRef`: An error acknowledgement (OK only).
  - `warning(config: AndesDialogMethodConfig): AndesDialogMethodRef`: A warning acknowledgement (OK only).
  - `destroyAll(): void`: Destroys every dialog this service has open, and withdraws the queued ones.
- `AndesDialogSurface`: The surface element of a dialog compound, as seen by the parts rendered inside it. Title and description register their ids here so the surface can point `aria-labelledby`/`aria-describedby` at them — the relationship that is mandatory rather than optional for a dialog.
  - `registerTitleId(id: string | null): void`: Registers (or, with `null`, clears) the element labelling the surface.
  - `registerDescriptionId(id: string | null): void`: Registers (or, with `null`, clears) the element describing the surface.

## Tokens it reads

`--andes-alert-danger`, `--andes-alert-info`, `--andes-alert-success`, `--andes-alert-tone`, `--andes-alert-warning`, `--andes-color-accent`, `--andes-color-border`, `--andes-color-danger`, `--andes-color-danger-text`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-info`, `--andes-color-info-text`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-overlay`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-primary`, `--andes-color-success`, `--andes-color-success-text`, `--andes-color-warning`, `--andes-color-warning-hover`, `--andes-color-warning-text`, `--andes-control-height-md`, `--andes-control-height-sm`, `--andes-dialog-border-width`, `--andes-dialog-close-inset`, `--andes-dialog-close-size`, `--andes-dialog-footer-gap`, `--andes-dialog-gap`, `--andes-dialog-mask`, `--andes-dialog-padding-block`, `--andes-dialog-padding-inline`, `--andes-dialog-ring-room`, `--andes-dialog-shadow`, `--andes-dialog-width-lg`, `--andes-dialog-width-md`, `--andes-dialog-width-sm`, `--andes-dialog-width-xl`, `--andes-dialog-width-xs`, `--andes-dialog-width-xxl`, `--andes-dialog-width-xxxl`, `--andes-em-0-12`, `--andes-em-1`, `--andes-font-family`, `--andes-font-family-mono`, `--andes-font-size-md`, `--andes-font-size-xs`, `--andes-font-weight-medium`, `--andes-font-weight-regular`, `--andes-font-weight-semibold`, `--andes-hold-duration`, `--andes-line-height-md`, `--andes-line-height-sm`, `--andes-line-height-xs`, `--andes-motion-duration-1500ms`, `--andes-motion-duration-1800ms`, `--andes-motion-duration-400ms`, `--andes-motion-duration-cycle`, `--andes-motion-duration-cycle-reduced`, `--andes-motion-duration-fast`, `--andes-motion-duration-slow`, `--andes-motion-duration-slower`, `--andes-motion-ease-in-out-circ`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-1-5`, `--andes-px-11`, `--andes-px-2`, `--andes-px-3`, `--andes-px-4`, `--andes-radius-full`, `--andes-radius-lg`, `--andes-radius-md`, `--andes-radius-sm`, `--andes-shadow-popup`, `--andes-size-0-5`, `--andes-size-1-25`, `--andes-size-1-5`, `--andes-size-128`, `--andes-size-25`, `--andes-size-3-25`, `--andes-size-4`, `--andes-size-5`, `--andes-size-6`, `--andes-size-8`, `--andes-size-80`, `--andes-size-96`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-space-5`, `--andes-text-font-size`, `--andes-text-line-height`, `--andes-z-index-lifted`, `--andes-z-index-raised`
