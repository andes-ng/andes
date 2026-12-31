# upload: AndesUpload

### `AndesUpload`

Selector: `andes-upload`

Click-to-select upload. Project the trigger (a button, an icon...) as content, or leave it
empty for a default `andes-button`; the real, visually hidden file input stays focusable
behind it and is the control's single tab stop. A disabled upload also disables the
`andes-button`s inside it (through `ANDES_BUTTON_CONTEXT`).
Works with Forms (the value is the file list) and inside `andes-form-field`.

The preview of a picture opens the library's image viewer (`andes-image-preview`) over all
the pictures of the list, growing out of the thumbnail; `imagePreview`, `previewConfig` and
`previewLabels` tune it, and a `preview` handler that calls `preventDefault()` replaces it.

`variant="field"` draws it instead as one row the height of `andes-input` (sizes sm/md/lg):
a "choose" segment, the chosen file name, `{count} files` or a "No file chosen" placeholder,
a progress line while sending, the danger colours for a failed file or `aria-invalid`, and
a clear button that removes the files through `removeFile()`. Files can be dropped on and
pasted into the row. There is no list under it, so `listType`, `showUploadList`,
`itemRender` and projected content are ignored.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `fileList` | two-way | `AndesUploadFile<unknown>[]` | `[]` | The list of files; two-way (`[(fileList)]`) and the value seen by Forms. |
| `action` | input | `AndesUploadAction \| undefined` | `undefined` | Where files are sent; a function can pick a URL per file. |
| `method` | input | `string` | `'POST'` | — |
| `headers` | input | `Record<string, string>` | `{}` | — |
| `data` | input | `AndesUploadData \| undefined` | `undefined` | Extra form fields sent with each file; a function can compute them per file. |
| `withCredentials` | input | `boolean` | `false` | — |
| `name` | input | `string` | `'file'` | The multipart field name of the file (and the file input's `name`). |
| `customRequest` | input | `AndesUploadRequest \| undefined` | `undefined` | Replaces the built-in transport entirely. |
| `autoUpload` | input | `boolean` | `true` | Start sending as soon as files are added. Off: files wait as `ready` for `submit()`. |
| `accept` | input | `string \| AndesUploadAcceptObject \| undefined` | `undefined` | File types, as a file input's `accept` (`.pdf,image/*`), or an object with that list as `format` and a `filter` (`native`, or your own function) that decides who checks the files. |
| `multiple` | input | `boolean` | `false` | — |
| `directory` | input | `boolean` | `false` | Pick (or drop) whole folders; every file inside is added. |
| `maxCount` | input | `number \| undefined` | `undefined` | At most this many files. With 1, a new file replaces the current one. |
| `maxSize` | input | `number \| undefined` | `undefined` | Largest file, in bytes. |
| `disabled` | input | `boolean` | `false` | — |
| `allowPaste` | input | `boolean` | `true` | Accept pasted files (see `pasteScope` for where). Off: no paste is taken at all. |
| `pasteScope` | input | `AndesUploadPasteScope` | `'control'` | `control` (default) takes files pasted while the focus is inside the control or while the pointer is over it (hover it and press Ctrl/Cmd+V; no focus needed). `page` takes them anywhere on the page, except a paste that carries text into a text field (it pastes as usual) or one inside another upload. A hovered control wins over page-wide ones; with several page-wide uploads on a page, the first one in document order that is enabled and has room takes the files. |
| `openFileDialogOnClick` | input | `boolean` | `true` | Off: only `open()` (or a drop) starts a selection. |
| `emitProgressToForm` | input | `boolean` | `false` | Tell the bound form control about upload progress too. By default it hears about a file only when its state changes (added, started, done, failed, removed), so `valueChanges` does not fire for every percent point; the `changed` output and `fileList` still carry every step. |
| `beforeUpload` | input | `AndesUploadBeforeUpload \| undefined` | `undefined` | — |
| `beforeRemove` | input | `AndesUploadBeforeRemove \| undefined` | `undefined` | Return `false` (or reject) to keep a file the user asked to remove. It also runs for the file that a new one replaces when `maxCount` is 1; if it vetoes, the new file is rejected (reason `count`) and the current one stays. |
| `variant` | input | `AndesUploadVariant` | `'default'` | `field` draws the control as one text-field-sized row (choose segment, file name, clear button) that lines up with `andes-input`; it shows no list, so `listType`, `showUploadList`, `itemRender` and projected content are ignored there. |
| `listType` | input | `AndesUploadListType` | `'text'` | — |
| `size` | input | `AndesUploadSize` | `'md'` | — |
| `showUploadList` | input | `boolean \| AndesUploadListOptions` | `true` | `false` hides the list; an object picks which actions show. |
| `itemRender` | input | `TemplateRef<AndesUploadItemContext> \| undefined` | `undefined` | Draws a whole row (inside the `<li>`) yourself. |
| `iconRender` | input | `TemplateRef<AndesUploadIconContext> \| undefined` | `undefined` | Draws just the leading icon / thumbnail of a row. |
| `previewFile` | input | `((file: File \| Blob) => Promise<string>) \| undefined` | `undefined` | Turns a chosen file into a thumbnail URL for the picture list types. The default makes an object URL for pictures; a function given here is asked for every file (a video can get a frame, a PDF its first page), and an empty answer keeps the file's icon. |
| `isImage` | input | `((file: AndesUploadFile<unknown>) => boolean) \| undefined` | `undefined` | Decides what counts as a picture; default looks at the type, then the extension. |
| `imagePreview` | input | `boolean` | `true` | The preview of a picture opens the library's image viewer (`andes-image-preview`) over every picture of the list, with zoom, rotation and previous / next. Off, or for any other file, the preview opens the file's `http(s)` or `blob:` address in a new tab. |
| `previewConfig` | input | `AndesImagePreviewConfig \| null` | `null` | Behaviour of the image viewer: zoom limits, toolbar actions, loop, scrim... |
| `previewLabels` | input | `AndesImageLabels \| null` | `null` | Localised texts of the image viewer. |
| `progress` | input | `AndesUploadProgressOptions \| null` | `null` | The colour, thickness and text of the progress of a file being sent. |
| `classNames` | input | `Partial<Record<AndesUploadPart, string>> \| null` | `null` | Classes for the control's parts (`root`, `trigger`, `list`, `item`). |
| `styles` | input | `Partial<Record<AndesUploadPart, Record<string, string \| number>>> \| null` | `null` | Inline styles for the same parts. |
| `messages` | input | `Partial<AndesUploadMessages> \| undefined` | `undefined` | — |
| `dropTitle` | input | `string \| undefined` | `undefined` | Drag area: the title line (default is a localisable instruction). |
| `dropHint` | input | `string \| undefined` | `undefined` | Drag area: the smaller hint line under the title. |
| `dropIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Drag area: replaces the default icon. |
| `id` | input | `string \| undefined` | `undefined` | — |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | — |
| `aria-invalid` | input | `boolean` | `false` | — |
| `changed` | output | `AndesUploadChangeEvent<unknown>` | — | A file was added, progressed, finished, failed or left the list. Not named `change`: a file input's native `change` bubbles to the host. |
| `preview` | output | `AndesUploadItemEvent` | — | The preview action, or a click on the name (or, in a `picture` list, the thumbnail) of a file that can be previewed. By default a picture opens in the image viewer (see `imagePreview`) and another file's `http(s)` or `blob:` `url` (or, for a file just chosen, the file itself, when a browser can show it) opens in a new tab; `preventDefault()` replaces that (e.g. with your own viewer). |
| `download` | output | `AndesUploadItemEvent` | — | The download action; `preventDefault()` replaces following the link. |
| `dropped` | output | `DragEvent` | — | Files were dropped on the drag area (before they are validated). Not named `drop`: that is a native event. |
| `remove` | output | `AndesUploadFile<unknown>` | — | A file left the list because the user removed it (or `maxCount` 1 replaced it). |
| `rejected` | output | `AndesUploadRejection[]` | — | Files that were not added, with the rule they broke. |

Content slots: `default`

## Types

```ts
interface AndesUploadAcceptObject {
  format?: string;
  filter?: 'native' | ((file: File) => boolean);
}

type AndesUploadAction =
  string | ((file: AndesUploadFile) => string | Promise<string>);

type AndesUploadBeforeRemove = (
  file: AndesUploadFile,
) => boolean | undefined | Promise<boolean | undefined>;

type AndesUploadBeforeResult = boolean | File | Blob | null | undefined;

type AndesUploadBeforeUpload = (
  file: File,
  batch: File[],
) => AndesUploadBeforeResult | Promise<AndesUploadBeforeResult>;

interface AndesUploadChangeEvent<TResponse = unknown> {
  /** The file this change is about. */
  file: AndesUploadFile<TResponse>;
  /** The whole list after the change. */
  fileList: AndesUploadFile<TResponse>[];
  /** Present for progress changes. */
  event?: { percent: number };
}

type AndesUploadData =
  | Record<string, unknown>
  | ((
      file: AndesUploadFile,
    ) => Record<string, unknown> | Promise<Record<string, unknown>>);

interface AndesUploadFile<TResponse = unknown> {
  /** Stable identity; generated for files the user adds. */
  uid: string;
  name: string;
  /** Bytes. */
  size?: number | undefined;
  /** MIME type. */
  type?: string | undefined;
  /** Absent means `done` (a file that was already on the server). */
  status?: AndesUploadStatus | undefined;
  /** 0-100 while `uploading`. */
  percent?: number | undefined;
  /** Whatever the transport reported on success (parsed JSON when possible). */
  response?: TResponse | undefined;
  /** The failure of the last attempt. */
  error?: unknown | undefined;
  /** Replaces the generic failure text next to a failed file. */
  errorMessage?: string | undefined;
  /** Where the uploaded file can be opened or downloaded. */
  url?: string | undefined;
  /** Picture used by the picture list types; generated from the file when missing. */
  thumbUrl?: string | undefined;
  /** The file (or the blob `beforeUpload` turned it into) that is sent. */
  originFileObj?: File | Blob | undefined;
  lastModified?: number | undefined;
}

type AndesUploadFileFlag =
  boolean | ((file: AndesUploadFile) => boolean);

interface AndesUploadIconContext {
  $implicit: AndesUploadFile;
  file: AndesUploadFile;
  listType: AndesUploadListType;
  status: AndesUploadStatus;
  thumbUrl: string | undefined;
}

interface AndesUploadItemContext {
  $implicit: AndesUploadFile;
  file: AndesUploadFile;
  fileList: AndesUploadFile[];
  listType: AndesUploadListType;
  status: AndesUploadStatus;
  thumbUrl: string | undefined;
  preview: () => void;
  download: () => void;
  remove: () => void;
  retry: () => void;
}

interface AndesUploadListOptions {
  /**
   * The eye action. It appears for pictures the image viewer can show (a web, `blob:` or
   * `data:image` address, a thumbnail, or the chosen file itself) and for other files whose
   * `url` is an `http(s)` or `blob:` address. Default: on for `picture-card` and
   * `picture-circle` (where it is on the hover mask), off for `text` and `picture` rows, where
   * the file name (and the thumbnail of a picture row) opens the preview instead. `true` shows
   * it in rows too.
   */
  showPreviewIcon?: AndesUploadFileFlag;
  showRemoveIcon?: AndesUploadFileFlag;
  showDownloadIcon?: AndesUploadFileFlag;
  showRetryIcon?: boolean;
  /** The file size under the name (list rows only). */
  showFileSize?: boolean;
  /** Replaces the eye icon of the preview action; the button and its label stay. */
  previewIcon?: TemplateRef<AndesUploadIconContext>;
  /** Replaces the icon of the download action (a short text works too). */
  downloadIcon?: TemplateRef<AndesUploadIconContext>;
  /** Replaces the icon of the remove action. */
  removeIcon?: TemplateRef<AndesUploadIconContext>;
  /** Extra text after the caption of a row (the size, a note...); empty shows nothing. */
  extra?: (file: AndesUploadFile) => string | null | undefined;
}

type AndesUploadListType =
  'text' | 'picture' | 'picture-card' | 'picture-circle';

type AndesUploadMessage =
  string | ((params: AndesUploadMessageParams) => string);

type AndesUploadMessageParams = Readonly<
  Record<string, string | number>
>;

interface AndesUploadMessages {
  selectFiles: AndesUploadMessage;
  fileList: AndesUploadMessage;
  uploading: AndesUploadMessage;
  ready: AndesUploadMessage;
  uploadFailed: AndesUploadMessage;
  /** A file the user cancelled while it was sending (`abortFile()`). */
  uploadCancelled: AndesUploadMessage;
  /** The server answered with an error (`{status}`). */
  httpError: AndesUploadMessage;
  /** The request could not reach the server. */
  networkError: AndesUploadMessage;
  /** The server did not answer in time. */
  timeout: AndesUploadMessage;
  announceUploaded: AndesUploadMessage;
  announceFailed: AndesUploadMessage;
  announceRemoved: AndesUploadMessage;
  announceRejected: AndesUploadMessage;
  rejectAccept: AndesUploadMessage;
  rejectSize: AndesUploadMessage;
  /** The limit was hit (`{count}` is the limit): the one entry that needs a plural. */
  rejectCount: AndesUploadMessage;
  rejectBefore: AndesUploadMessage;
  preview: AndesUploadMessage;
  download: AndesUploadMessage;
  remove: AndesUploadMessage;
  retry: AndesUploadMessage;
  dropTitle: AndesUploadMessage;
  /** The default trigger of a card or circle list, under its plus sign. */
  upload: AndesUploadMessage;
  /** What a card or circle shows in place of the picture while its file is sending. */
  uploadingText?: AndesUploadMessage;
  /** Field variant: the text shown while no file is chosen. */
  noFileChosen: AndesUploadMessage;
  /** Field variant: the text shown for several files (`{count}`). */
  filesChosen: AndesUploadMessage;
  /** Field variant: announced when files join the list (`{name}`). */
  announceAdded: AndesUploadMessage;
}

type AndesUploadPart = 'root' | 'trigger' | 'list' | 'item';

type AndesUploadPasteScope = 'control' | 'page';

interface AndesUploadProgressOptions {
  /**
   * The colour of the filled bar (any CSS colour, a `var(--andes-*)` token works), or the two
   * ends of a gradient that runs from the start of the bar to its end.
   */
  strokeColor?: string | { readonly from: string; readonly to: string };
  /** Thickness of the bar in a list, in px. Default 2. */
  strokeWidth?: number;
  /** The text shown while sending; default `{percent}%`. */
  format?: (percent: number, file: AndesUploadFile) => string;
  /** `false` hides the text (the percent next to the name of a row); default `true`. */
  showInfo?: boolean;
}

type AndesUploadRejectReason =
  'accept' | 'size' | 'count' | 'before-upload';

interface AndesUploadRejection {
  file: File;
  reason: AndesUploadRejectReason;
}

type AndesUploadRequest = (
  options: AndesUploadRequestOptions,
) => AndesUploadRequestHandle | (() => void) | void;

interface AndesUploadRequestHandle {
  abort(): void;
}

interface AndesUploadRequestOptions {
  action: string;
  method: string;
  headers: Record<string, string>;
  data: Record<string, unknown>;
  withCredentials: boolean;
  /** The multipart field name for the file. */
  filename: string;
  file: File | Blob;
  uploadFile: AndesUploadFile;
  /** Report 0-100. */
  onProgress: (percent: number, event?: ProgressEvent) => void;
  onSuccess: (response?: unknown) => void;
  onError: (error: unknown, response?: unknown) => void;
}

type AndesUploadSize = 'sm' | 'md' | 'lg';

type AndesUploadStatus =
  'ready' | 'uploading' | 'done' | 'error' | 'removed';

type AndesUploadVariant = 'default' | 'field';
```
