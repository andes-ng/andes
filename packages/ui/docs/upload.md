# upload

## Use it for

Letting a person pick or drop files and send them, with the file list, progress and preview.

## Not for

- Displaying a picture that already exists: `andes-image`.
- Typing or pasting text: `andes-textarea`.

## Import

```ts
import { AndesUpload, AndesUploadDragger } from '@andes-ng/ui';
```

## Example

```html
<andes-upload-dragger
  action="/api/files"
  multiple
  accept=".pdf,image/*"
  dropHint="PDF or images"
  aria-label="Supporting documents"
  [(fileList)]="files"
/>
```

## Parts

Read the page of each part you write.

| Part | Selector |
| --- | --- |
| [`AndesUpload`](upload/AndesUpload.md) | `andes-upload` |
| [`AndesUploadDragger`](upload/AndesUploadDragger.md) | `andes-upload-dragger` |

## Also exported

- `AndesUploadBase`: Everything `andes-upload` and `andes-upload-dragger` share: the two components render the exact same template and differ only in `dragMode`, so they stay separate selectors without re-forwarding ~40 inputs.
  - `writeValue(value: AndesUploadFile<unknown>[] | null | undefined): void`
  - `registerOnChange(fn: (value: AndesUploadFile<unknown>[]) => void): void`
  - `registerOnTouched(fn: () => void): void`
  - `setDisabledState(isDisabled: boolean): void`
  - `open(): void`: Opens the file dialog, as a click on the trigger would.
  - `focus(options?: FocusOptions | undefined): void`: Moves focus to the file input (the control's one tab stop).
  - `addFiles(files: readonly File[], source?: AndesUploadSource): Promise<void>`: Adds files as if the user had chosen them: checked against `accept`, `maxSize` and `maxCount`, passed through `beforeUpload`, then uploaded (or left `ready`).
  - `submit(): void`: Sends every file still waiting as `ready`.
  - `retryFile(target: string | AndesUploadFile<unknown>): void`: Sends a failed file again.
  - `removeFile(target: string | AndesUploadFile<unknown>): Promise<boolean>`: Takes a file out of the list, cancelling its request. `beforeRemove` can veto it. Resolves `true` when the file was removed.
  - `abortFile(target: string | AndesUploadFile<unknown>): void`: Stops a running upload; the file stays in the list as failed.
- `AndesUploadCancelledError`: The error a file carries after `abortFile()`; the row shows `messages.uploadCancelled`.
- `AndesUploadHttpError`: The failure the built-in transport reports for a non-2xx answer, a network error or a timeout. `message` is English text for logs; the row shows the translated `messages` entry for its `kind` (`httpError`, `networkError`, `timeout`) unless the file has an `errorMessage`.
- `AndesUploadItemEvent`: What `preview` and `download` emit. Call `preventDefault()` synchronously to replace the default (the image viewer for a picture or opening the file's URL for `preview`, following the link for `download`).
  - `preventDefault(): void`
- `andesUploadMaxFiles(max: number): ValidatorFn`: At most `max` files.
- `andesUploadSettled(): ValidatorFn`: Keeps a form invalid while a file is still being sent (`uploadPending`) or one failed (`uploadFailed`). Pair with `Validators.required` to also demand at least one file.

## Tokens it reads

`--andes-color-accent`, `--andes-color-accent-hover`, `--andes-color-background`, `--andes-color-border`, `--andes-color-danger`, `--andes-color-danger-text`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-input`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-overlay`, `--andes-color-primary`, `--andes-color-primary-subtle`, `--andes-color-primary-text`, `--andes-color-secondary`, `--andes-control-font-size-lg`, `--andes-control-font-size-md`, `--andes-control-font-size-sm`, `--andes-control-height-lg`, `--andes-control-height-md`, `--andes-control-height-sm`, `--andes-control-line-height`, `--andes-control-radius-lg`, `--andes-control-radius-md`, `--andes-control-radius-sm`, `--andes-em-1`, `--andes-font-family`, `--andes-font-size-md`, `--andes-font-size-sm`, `--andes-font-size-xs`, `--andes-font-weight-medium`, `--andes-line-height-md`, `--andes-line-height-sm`, `--andes-motion-duration-1400ms`, `--andes-motion-duration-350ms`, `--andes-motion-duration-cycle`, `--andes-motion-duration-mid`, `--andes-motion-duration-slow`, `--andes-motion-ease-in`, `--andes-motion-ease-out`, `--andes-motion-ease-standard`, `--andes-px-1`, `--andes-px-2`, `--andes-px-5`, `--andes-radius-full`, `--andes-radius-lg`, `--andes-radius-md`, `--andes-radius-sm`, `--andes-size-1-75`, `--andes-size-12`, `--andes-size-15`, `--andes-size-2-25`, `--andes-size-32`, `--andes-size-4-25`, `--andes-size-5-5`, `--andes-size-6`, `--andes-size-7-5`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-swatch-0f172a`, `--andes-swatch-15-23-42-45`, `--andes-swatch-2563eb`, `--andes-swatch-64748b`, `--andes-swatch-d1d5db`, `--andes-swatch-dc2626`, `--andes-swatch-e5e7eb`, `--andes-swatch-f1f5f9`, `--andes-swatch-f3f4f6`, `--andes-swatch-white`, `--andes-text-font-size`, `--andes-text-line-height`, `--andes-upload-accent-fallback`, `--andes-upload-accent-hover-fallback`, `--andes-upload-action-fg`, `--andes-upload-action-outline`, `--andes-upload-background-fallback`, `--andes-upload-border-fallback`, `--andes-upload-card-size`, `--andes-upload-danger-fallback`, `--andes-upload-focus-ring-fallback`, `--andes-upload-foreground-fallback`, `--andes-upload-muted-fallback`, `--andes-upload-muted-foreground-fallback`, `--andes-upload-overlay-fallback`, `--andes-upload-primary-fallback`, `--andes-upload-progress-color`, `--andes-upload-progress-fill`, `--andes-upload-progress-fill-rtl`, `--andes-upload-progress-size`, `--andes-upload-secondary-fallback`, `--andes-z-index-lifted`, `--andes-z-index-raised`, `--andes-z-index-raised-high`
