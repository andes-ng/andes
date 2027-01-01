# rich-text-editor: AndesRichTextEditor

### `AndesRichTextEditor`

Selector: `andes-rich-text-editor`

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | two-way | `string` | `''` | The content, written in `format`. `''` while the document is empty. |
| `format` | input | `AndesRichTextFormat` | `'html'` | — |
| `placeholder` | input | `string \| undefined` | `undefined` | — |
| `size` | input | `AndesRichTextEditorSize \| undefined` | `undefined` | `md` unless set, or the enclosing `andesForm`'s `size`. |
| `variant` | input | `AndesRichTextEditorVariant \| undefined` | `undefined` | `outlined` unless set, or the enclosing `andesForm`'s `variant`. |
| `status` | input | `AndesRichTextEditorStatus \| undefined` | `undefined` | — |
| `disabled` | input | `boolean` | `false` | — |
| `readonly` | input | `boolean` | `false` | — |
| `required` | input | `boolean` | `false` | — |
| `id` | input | `string \| undefined` | `undefined` | — |
| `autoFocus` | input | `boolean` | `false` | — |
| `spellcheck` | input | `boolean` | `true` | — |
| `minHeight` | input | `string \| number` | `'6rem'` | Smallest height of the writing area (a number is pixels). |
| `maxHeight` | input | `string \| number \| undefined` | `undefined` | Height at which the writing area stops growing and scrolls. |
| `height` | input | `string \| number \| undefined` | `undefined` | A fixed height; the area scrolls instead of growing. |
| `toolbar` | input | `boolean \| readonly AndesRichTextToolbarItem[]` | `true` | The toolbar: `true` for the default bar, `false` for none, or the items to show. |
| `toolbarPosition` | input | `AndesRichTextToolbarPosition` | `'top'` | — |
| `toolbarSticky` | input | `boolean` | `false` | Keeps the toolbar in view while the page scrolls past a tall editor. |
| `toolbarSize` | input | `"sm" \| "md"` | `'sm'` | — |
| `toolbarLayout` | input | `AndesRichTextToolbarLayout` | `'collapse'` | `collapse` (default): one row, and what does not fit goes behind "More"; `wrap`: more rows; `scroll`: one sideways row. |
| `toolbarPinned` | input | `readonly AndesRichTextToolbarItem[]` | `[]` | Tools that never move behind "More", such as `table` in an editor made for tables. |
| `compact` | input | `boolean` | `false` | A shorter, tighter bar (bold, italic, underline, link, lists, undo and redo). |
| `bubbleToolbar` | input | `boolean \| readonly AndesRichTextToolbarItem[]` | `false` | A small bar of inline formats that floats over a selection. |
| `maxLength` | input | `number \| undefined` | `undefined` | The most characters allowed: typing and pasting stop at it. |
| `countMax` | input | `number \| undefined` | `undefined` | A soft limit: the counter shows it and the field is flagged invalid past it. |
| `showCount` | input | `boolean` | `false` | — |
| `countFormatter` | input | `AndesRichTextCountFormatter \| undefined` | `undefined` | — |
| `countStrategy` | input | `AndesRichTextCountStrategy \| undefined` | `undefined` | How the counter measures the text; defaults to its length in UTF-16 units. |
| `marks` | input | `readonly AndesRichTextMark[]` | `ANDES_RICH_TEXT_MARKS` | The marks the editor allows. |
| `blocks` | input | `readonly AndesRichTextBlockKey[]` | `[ 'h1', 'h2', 'h3', 'quote', 'bullet', 'ordered', 'task', 'code', 'divider', ]` | The block kinds the editor allows (paragraphs are always allowed). |
| `fontSizes` | input | `readonly number[]` | `[]` | The text sizes offered, in pixels, such as `[12, 14, 18, 24]`. None, the default, offers no size control. |
| `links` | input | `boolean` | `true` | Whether links are allowed. |
| `markdownShortcuts` | input | `boolean` | `true` | Markdown shortcuts while typing (`# `, `- `, `**bold**`...). |
| `autoLink` | input | `boolean` | `true` | Turns a typed address into a link when Space or Enter follows it. |
| `newTabLinks` | input | `boolean` | `true` | Links open in a new tab (`target="_blank"`, written into HTML output as well). |
| `slashMenu` | input | `AndesRichTextSlashMenu` | `true` | The menu a "/" opens at the start of a line or after a space, with the blocks the editor allows. `false` turns it off; a function adds or removes entries. |
| `pastePlainText` | input | `boolean` | `false` | Pasting keeps only the text. |
| `labels` | input | `Partial<AndesRichTextLabels>` | `{}` | Replaces any of the editor's texts (a partial object is merged over the English ones). |
| `mode` | input | `AndesRichTextMode` | `'text'` | `text` (a field), `document` (a page canvas) or `email` (a centred email column). |
| `channel` | input | `string \| AndesChannelProfile \| undefined` | `undefined` | The channel written for, as a profile or the id of a built-in or provided one. It decides what the content may hold, the toolbar, the fields, the limits and the previews, and takes the place of `mode`. |
| `channelFields` | two-way | `Readonly<Record<string, string>>` | `{}` | The plain-text fields of the channel: a subject, a title. |
| `channelSender` | input | `string \| undefined` | `undefined` | Who the previews show as sending; the brand's name when unset. |
| `channelPreview` | two-way | `string` | `''` | The id of the preview shown; the first of the profile when unset. |
| `showOutline` | input | `boolean` | `false` | A list of the headings of a document beside it, which takes the reader to one. |
| `watermark` | input | `string \| readonly string[] \| undefined` | `undefined` | A mark over the preview of a document, such as a draft or a confidentiality notice, in the application's own words. It is on screen only: `print()` writes the document without it. |
| `images` | input | `boolean \| undefined` | `undefined` | — |
| `tables` | input | `boolean \| undefined` | `undefined` | Allows tables (on by default in the document and email modes). |
| `variables` | input | `readonly AndesTemplateVariable[] \| null` | `null` | The variables a template may use (a tree of groups and fields). Setting it - even to `[]` - turns the template tools on: chips, `{{` suggestions, logic blocks, checks and previews. |
| `formatters` | input | `readonly AndesTemplateFormatter[]` | `ANDES_TEMPLATE_FORMATTERS` | The formatters the chip editor offers. |
| `previewData` | input | `unknown` | `undefined` | Data for the previews and for chips showing values (the catalogue's samples when unset). |
| `variableDisplay` | two-way | `AndesRichTextVariableDisplay` | `'name'` | Chips show variable names or their sample values. |
| `preview` | two-way | `boolean` | `false` | Shows the document merged with `previewData`, read only. |
| `previewDevice` | two-way | `"desktop" \| "mobile"` | `'desktop'` | The email preview's width: a desktop column or a phone. |
| `previewTheme` | two-way | `"light" \| "dark"` | `'light'` | The email preview in a light or dark mail client. |
| `previewFormat` | two-way | `"text" \| "html"` | `'html'` | The email preview as HTML or as its plain-text alternative. |
| `previewControls` | input | `AndesRichTextPreviewControls` | `{}` | Which widths, themes and formats the email preview offers. |
| `renderer` | input | `AndesTemplateRenderer \| undefined` | `undefined` | The template engine (the library's own one unless set here or by `ANDES_TEMPLATE_RENDERER`). |
| `locale` | input | `string \| undefined` | `undefined` | The locale previews format dates, numbers and currencies in. |
| `uploadHandler` | input | `AndesRichTextUploadHandler \| undefined` | `undefined` | Uploads a chosen, dropped or pasted image; without it images are embedded as data URLs. |
| `imageMaxSize` | input | `number` | `10 * 1024 * 1024` | The largest image file accepted, in bytes. |
| `dataUrlMaxSize` | input | `number` | `512 * 1024` | The largest image embedded as a data URL when there is no `uploadHandler`, in bytes. |
| `imageTypes` | input | `readonly string[]` | `[ 'image/png', 'image/jpeg', 'image/gif', 'image/webp', ]` | The image types accepted. |
| `templates` | input | `readonly AndesRichTextTemplate[]` | `[]` | Starter documents for the template gallery. |
| `snippets` | input | `readonly AndesRichTextSnippet[]` | `[]` | Reusable pieces (signature, footer, legal text) for the "Insert block" menu. |
| `brand` | input | `AndesRichTextBrand \| null` | `null` | Logo, colours, fonts, button style, footer and social links. |
| `page` | input | `AndesRichTextPage \| null` | `null` | The page of the document mode (size, margins, header and footer). |
| `emailWidth` | input | `number` | `600` | The email column's width in pixels. |
| `emailSubject` | input | `string \| undefined` | `undefined` | The subject shown on the email preview's inbox card. |
| `emailPreheader` | input | `string \| undefined` | `undefined` | The preview text shown after the subject (and hidden in the message). |
| `emailFrom` | input | `string \| undefined` | `undefined` | The sender shown on the email preview's inbox card. |
| `header` | two-way | `string` | `''` | The header region (HTML): every printed page's header in the document mode, the logo bar and "view in browser" link of the email mode. Rich content with variables and the page tokens `{{ system.page }}` and `{{ system.pages }}`. |
| `footer` | two-way | `string` | `''` | The footer region (HTML): page numbers and legal text, or the email's footer. |
| `differentFirstPage` | input | `boolean` | `false` | A different header and footer on the first page (document mode, printed as text). |
| `firstPageHeader` | two-way | `string` | `''` | — |
| `firstPageFooter` | two-way | `string` | `''` | — |
| `showHeader` | input | `boolean \| undefined` | `undefined` | Shows the header and footer regions (on by default in the document and email modes). |
| `showFooter` | input | `boolean \| undefined` | `undefined` | — |
| `brandRegions` | input | `boolean` | `true` | In the email mode, an empty header and footer start from the brand's (default on). |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | — |
| `aria-invalid` | input | `boolean` | `false` | — |
| `converters` | input | `Readonly<Partial<Record<AndesRichTextDownloadFormat, AndesRichTextConverter>>> \| null` | `null` | What writes the Word and PDF files, usually a call to the application's server. A download is offered for each format given; the editor requests nothing itself. |
| `versions` | input | `readonly AndesRichTextVersion[] \| null` | `null` | The saved versions of the text, which the application keeps. `null` (the default) leaves the whole feature out; `[]` offers it with nothing saved yet. |
| `versionsLoading` | input | `boolean` | `false` | The application is still fetching `versions`. |
| `versionSave` | output | `AndesRichTextVersionSave` | — | The user asks to keep the text as a version; the application stores it. |
| `versionRestore` | output | `AndesRichTextVersion` | — | A version has replaced the text. |
| `focused` | output | `FocusEvent` | — | — |
| `blurred` | output | `FocusEvent` | — | — |
| `submitted` | output | `string` | — | Ctrl/Cmd+Enter, for a composer that sends on it. |
| `formatChange` | output | `AndesRichTextFormatState` | — | The caret moved to other formatting (bold on, another block kind, in a link...). |
| `usedVariables` | output | `readonly string[]` | — | The variable paths the document uses (loop fields as `items[].price`), when they change. |
| `variableIssues` | output | `readonly AndesTemplateIssue[]` | — | What is wrong with the template (unknown variables, unclosed blocks...), when it changes. |
| `templateSave` | output | `AndesRichTextTemplateSave` | — | "Save as template" was chosen in the template gallery. |
| `templateApplied` | output | `AndesRichTextTemplate` | — | A template from the gallery was applied. |
| `imageError` | output | `string` | — | An image was refused (type, size) or its upload failed. |

Content slots: `[slot=toolbar-end]`

## Types

```ts
interface AndesChannelContent {
  readonly marks?: readonly AndesRichTextMark[] | undefined;
  readonly blocks?: readonly AndesRichTextBlockKey[] | undefined;
  readonly links?: boolean | undefined;
  readonly images?: boolean | undefined;
  readonly tables?: boolean | undefined;
  /** Buttons, spacers, social links and page breaks. */
  readonly layout?: boolean | undefined;
  readonly colors?: boolean | undefined;
  /** Text sizes. */
  readonly fontSize?: boolean | undefined;
  readonly align?: boolean | undefined;
}

interface AndesChannelField {
  readonly key: string;
  readonly label: string;
  readonly required?: boolean | undefined;
  readonly limits?: readonly AndesChannelLimit[] | undefined;
}

interface AndesChannelLimit {
  readonly max: number;
  readonly unit: 'characters' | 'bytes' | 'sms-segments';
  /** An `error` marks the editor invalid; a `warning` only shows. */
  readonly severity: 'error' | 'warning';
  /** Replaces the count of `unit` (a platform with its own arithmetic). */
  readonly count?: ((text: string) => number) | undefined;
}

interface AndesChannelPreview {
  readonly id: string;
  readonly label: string;
  /**
   * `page` and `email` are the editor's document and inbox previews; `bubble`, `notification`
   * and `card` are drawn from the message; any other name is drawn by the application's
   * `andesRichTextChannelFrame` template.
   */
  readonly frame: string;
  /** In pixels. */
  readonly width?: number | undefined;
  /** The lines the frame shows of each field before it cuts it. */
  readonly lines?: Readonly<Record<string, number>> | undefined;
  readonly theme?: AndesChannelTheme | undefined;
  /** Offers a dark preview, drawn with these values. */
  readonly darkTheme?: AndesChannelTheme | undefined;
  /** Shows the "approximate" note. Default `true`. */
  readonly approximate?: boolean | undefined;
}

interface AndesChannelProfile {
  readonly id: string;
  readonly label: string;
  /** What is written on: a sheet, an email column or a text box. */
  readonly surface: 'page' | 'column' | 'plain';
  readonly content?: AndesChannelContent | undefined;
  readonly toolbar?: readonly AndesRichTextToolbarItem[] | false | undefined;
  /** How the body is written out. */
  readonly output: 'html' | 'text' | AndesMarkupSyntax;
  readonly fields?: readonly AndesChannelField[] | undefined;
  /** The limits of the body. */
  readonly limits?: readonly AndesChannelLimit[] | undefined;
  readonly previews?: readonly AndesChannelPreview[] | undefined;
}

interface AndesChannelTheme {
  /** Behind the frame: the chat wallpaper or the lock screen. */
  readonly background?: string | undefined;
  /** The bubble or the card. */
  readonly surface?: string | undefined;
  readonly text?: string | undefined;
  readonly muted?: string | undefined;
  /** Links and the sender's avatar. */
  readonly accent?: string | undefined;
  readonly radius?: string | undefined;
  readonly font?: string | undefined;
}

interface AndesMarkupSyntax {
  readonly marks: Partial<
    Record<AndesRichTextMark, readonly [open: string, close: string]>
  >;
  /** Around a code block, each on its own line. */
  readonly codeBlock?: readonly [open: string, close: string] | undefined;
  readonly quote?: string | undefined;
  readonly bullet?: string | undefined;
}

type AndesRichTextBlockKey =
  | 'paragraph'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'quote'
  | 'bullet'
  | 'ordered'
  | 'task'
  | 'code'
  | 'divider';

interface AndesRichTextBrand {
  readonly name?: string | undefined;
  readonly logo?:
    | {
        readonly src: string;
        readonly alt?: string | undefined;
        readonly width?: number | undefined;
      }
    | undefined;
  readonly colors?:
    | {
        /** Buttons and accents. */
        readonly primary?: string | undefined;
        readonly secondary?: string | undefined;
        readonly text?: string | undefined;
        readonly muted?: string | undefined;
        /** Links (the primary colour when left out). */
        readonly link?: string | undefined;
        /** The page behind the email column. */
        readonly background?: string | undefined;
        /** The email column itself. */
        readonly canvas?: string | undefined;
        /** Extra swatches for the colour menus. */
        readonly palette?: readonly string[] | undefined;
      }
    | undefined;
  readonly fonts?:
    | {
        readonly body?: string | undefined;
        readonly heading?: string | undefined;
      }
    | undefined;
  readonly button?:
    | {
        readonly background?: string | undefined;
        readonly color?: string | undefined;
        /** Corner radius in pixels. */
        readonly radius?: number | undefined;
      }
    | undefined;
  /** The footer line (company, legal) the footer block writes. */
  readonly footer?: string | undefined;
  readonly address?: string | undefined;
  readonly social?:
    | readonly {
        readonly label: string;
        readonly href: string;
      }[]
    | undefined;
}

type AndesRichTextConverter = (
  request: AndesRichTextDownloadRequest,
  context: { readonly signal: AbortSignal },
) => Promise<Blob | string>;

type AndesRichTextCountFormatter = (
  info: AndesRichTextCountInfo,
) => string;

interface AndesRichTextCountInfo {
  value: string;
  count: number;
  maxLength: number | undefined;
}

type AndesRichTextCountStrategy = (text: string) => number;

type AndesRichTextDownloadFormat = 'docx' | 'pdf';

interface AndesRichTextDownloadRequest {
  readonly format: AndesRichTextDownloadFormat;
  /**
   * A complete HTML page with its styles inline and in `<style>`: the content only, without the
   * header and footer. It holds no script, and its images are `data:` or `https:` addresses (or
   * addresses of the application itself).
   */
  readonly html: string;
  readonly title: string;
  /** The title as a safe file name, with the extension. */
  readonly fileName: string;
  /** Millimetres; `width` and `height` already turned for the orientation. */
  readonly page: {
    readonly width: number;
    readonly height: number;
    readonly orientation: 'portrait' | 'landscape';
    readonly margins: {
      readonly top: number;
      readonly right: number;
      readonly bottom: number;
      readonly left: number;
    };
  };
  /**
   * The HTML to repeat at the top and bottom of every page, `''` when there is none. The tokens
   * `{{ system.page }}` and `{{ system.pages }}` stay, for the converter's page numbers.
   */
  readonly header: string;
  readonly footer: string;
  /** A different header and footer for the first page, or `null`. */
  readonly firstPage: {
    readonly header: string;
    readonly footer: string;
  } | null;
  /** The lines of the watermark, none when there is no watermark. */
  readonly watermark: readonly string[];
  /** A BCP 47 language tag. */
  readonly lang: string;
}

type AndesRichTextEditorSize = 'sm' | 'md' | 'lg';

type AndesRichTextEditorStatus = 'error' | 'warning';

type AndesRichTextEditorVariant = 'outlined' | 'filled' | 'borderless';

type AndesRichTextFormat = 'html' | 'markdown' | 'json';

interface AndesRichTextFormatState {
  readonly marks: readonly AndesRichTextMark[];
  readonly block: AndesRichTextBlockKey;
  readonly link: string | null;
}

interface AndesRichTextLabels {
  toolbar: string;
  bubbleToolbar: string;
  /** The name of the "/" menu, its search box, its groups and its results. */
  slashMenu: string;
  slashSearch: string;
  slashEmpty: string;
  /** "{count} results", announced as the search narrows. */
  slashResults: string;
  slashGroupText: string;
  slashGroupInsert: string;
  toolbarMore: string;
  /** The toolbar control and the name of the search bar. */
  find: string;
  findQuery: string;
  findReplacement: string;
  findPrevious: string;
  findNext: string;
  findMatchCase: string;
  findWholeWord: string;
  findReplace: string;
  findReplaceAll: string;
  findClose: string;
  /** "{current} of {total}", the place among the matches. */
  findCount: string;
  findNoResults: string;
  /** "{count} replaced", announced after "Replace all". */
  findReplaced: string;
  downloadWord: string;
  downloadPdf: string;
  /** Said while a converter works. */
  downloadBusy: string;
  downloadCancel: string;
  downloadError: string;
  downloadRetry: string;
  /** The title of a document with no subject, heading or name of its own. */
  downloadTitle: string;
  versions: string;
  versionsName: string;
  versionsSave: string;
  versionsEmpty: string;
  versionsLoading: string;
  versionsUnnamed: string;
  versionsView: string;
  versionsShow: string;
  versionsBack: string;
  versionsChanges: string;
  versionsChangesHint: string;
  versionsSame: string;
  versionsAdded: string;
  versionsRemoved: string;
  versionsRestore: string;
  versionsRestoreConfirm: string;
  versionsRestoreOk: string;
  versionsRestored: string;
  undo: string;
  redo: string;
  blockType: string;
  paragraph: string;
  heading1: string;
  heading2: string;
  heading3: string;
  quote: string;
  bulletList: string;
  orderedList: string;
  taskList: string;
  codeBlock: string;
  divider: string;
  bold: string;
  italic: string;
  underline: string;
  strike: string;
  code: string;
  link: string;
  indent: string;
  outdent: string;
  clearFormatting: string;
  linkEdit: string;
  linkUrl: string;
  linkPlaceholder: string;
  linkApply: string;
  linkRemove: string;
  linkCancel: string;
  linkInvalid: string;
  taskItem: string;
  /** Read by assistive tech: how to leave the editor with Tab. */
  tabHint: string;
  on: string;
  off: string;
  undone: string;
  redone: string;
  linkAdded: string;
  linkRemoved: string;
  /** The counter's accessible text, e.g. "12 of 280 characters". */
  count: string;

  // Alignment and colour.
  align: string;
  alignLeft: string;
  alignCenter: string;
  alignRight: string;
  alignJustify: string;
  textColor: string;
  highlight: string;
  colorNone: string;
  brandColors: string;
  colors: string;

  // Images.
  image: string;
  imageUpload: string;
  imageDrop: string;
  imageUrl: string;
  imageUrlPlaceholder: string;
  imageAlt: string;
  imageAltPlaceholder: string;
  imageAltMissing: string;
  imageCaption: string;
  imageLink: string;
  imageWidth: string;
  imageInsert: string;
  imageReplace: string;
  imageRemove: string;
  imageEdit: string;
  imageAlignment: string;
  imageAlignLeft: string;
  imageAlignCenter: string;
  imageAlignRight: string;
  imageAlignFull: string;
  imageWrapLeft: string;
  imageWrapRight: string;
  imageResize: string;
  imageTooLarge: string;
  imageWrongType: string;
  imageUploadFailed: string;
  imageUploading: string;
  imageCancel: string;
  imageDismiss: string;
  imageInvalidUrl: string;
  imageInserted: string;

  // Tables.
  table: string;
  tableInsert: string;
  tableSize: string;
  tableRowAbove: string;
  tableRowBelow: string;
  tableColumnBefore: string;
  tableColumnAfter: string;
  tableDeleteRow: string;
  tableDeleteColumn: string;
  tableDelete: string;
  tableHeaderRow: string;
  tableMergeCells: string;
  tableSplitCell: string;
  fontSize: string;
  fontSizeDefault: string;
  tableRepeatRow: string;
  tableRepeatRowFor: string;
  tableStopRepeat: string;
  tableCellAlign: string;
  tableToolbar: string;

  // Variables and logic.
  variable: string;
  variableInsert: string;
  variableSearch: string;
  variableNoResults: string;
  variableCreate: string;
  variableUnknown: string;
  variableFormatter: string;
  variableFormatterNone: string;
  variableArgument: string;
  variableFallback: string;
  variableFallbackPlaceholder: string;
  variablePath: string;
  variableApply: string;
  variableRemove: string;
  variableEdit: string;
  variableHint: string;
  variableRequired: string;
  variableDisplay: string;
  variableShowValues: string;
  variableSuggestions: string;
  logic: string;
  logicIf: string;
  logicEach: string;
  logicElse: string;
  logicEnd: string;
  logicShowIf: string;
  logicRepeatFor: string;
  logicOtherwise: string;
  logicEndIf: string;
  logicEndEach: string;
  logicCondition: string;
  logicConditionPlaceholder: string;
  logicList: string;
  logicAlias: string;
  logicApply: string;
  logicUnwrap: string;
  logicEdit: string;

  // Templates, snippets and brand.
  templates: string;
  templatesTitle: string;
  templatesSearch: string;
  templatesAll: string;
  templatesEmpty: string;
  templatesReplace: string;
  templatesReplaceConfirm: string;
  templatesInsert: string;
  templatesSave: string;
  templatesSaveName: string;
  templatesSaveNamePlaceholder: string;
  templatesClose: string;
  templatesApplied: string;
  snippets: string;
  brand: string;
  brandLogo: string;
  brandHeader: string;
  brandFooter: string;
  brandButton: string;
  brandDivider: string;
  brandSocial: string;
  brandSpacer: string;
  button: string;
  buttonLabel: string;
  buttonLink: string;
  buttonAlign: string;
  buttonDefaultLabel: string;
  spacer: string;
  spacerHeight: string;
  social: string;
  pageBreak: string;
  objectRemove: string;
  objectAlignment: string;
  objectEdit: string;
  done: string;

  // Preview and layout.
  preview: string;
  previewDesktop: string;
  previewMobile: string;
  previewLight: string;
  previewDark: string;
  previewPlainText: string;
  previewEmail: string;
  previewLabel: string;
  previewInbox: string;
  previewWidth: string;
  previewTheme: string;
  previewFormat: string;
  previewFrame: string;
  previewApproximate: string;
  previewSender: string;
  previewNow: string;
  previewResize: string;
  /** `{count}`, `{segments}` and `{encoding}` are replaced. */
  smsCount: string;
  pageHeader: string;
  pageFooter: string;
  issues: string;

  // Layout, signatures, paragraphs, header and footer.
  columns: string;
  columns2: string;
  columns3: string;
  columns4: string;
  columns3070: string;
  columns7030: string;
  columns255025: string;
  columnsToolbar: string;
  columnsLayout: string;
  columnsTop: string;
  columnsVerticalAlign: string;
  columnsMiddle: string;
  columnsBottom: string;
  columnsBorder: string;
  columnsUnwrap: string;
  columnsDelete: string;
  signature: string;
  signatureOne: string;
  signatureTwo: string;
  signatureThree: string;
  signatureName: string;
  signatureRole: string;
  signatureDate: string;
  signatureImage: string;
  signatureLine: string;
  signatureLineSolid: string;
  signatureLineDashed: string;
  signatureLineNone: string;
  signatureDefaultName: string;
  signatureDefaultRole: string;
  paragraphMenu: string;
  indentMore: string;
  indentLess: string;
  hangingIndent: string;
  spacingNone: string;
  spacingSmall: string;
  spacingLarge: string;
  keepWithNext: string;
  breakBefore: string;
  calloutInfo: string;
  calloutSuccess: string;
  calloutWarning: string;
  calloutDanger: string;
  calloutNeutral: string;
  calloutNone: string;
  toc: string;
  tocEmpty: string;
  tocInsert: string;
  header: string;
  footer: string;
  headerPlaceholder: string;
  footerPlaceholder: string;
  firstPageHeader: string;
  firstPageFooter: string;
  viewInBrowser: string;
  unsubscribe: string;
  preferences: string;
  sentTo: string;
}

type AndesRichTextMark =
  'bold' | 'italic' | 'underline' | 'strike' | 'code';

type AndesRichTextMode = 'text' | 'document' | 'email';

interface AndesRichTextPage {
  /** `a4` (210 x 297 mm, the default), `letter` (8.5 x 11 in), or a custom size in mm. */
  readonly size?:
    | 'a4'
    | 'letter'
    | { readonly width: number; readonly height: number }
    | undefined;
  readonly orientation?: 'portrait' | 'landscape' | undefined;
  /** Margins in millimetres. Default 20 on every side. */
  readonly margins?:
    | {
        readonly top?: number | undefined;
        readonly right?: number | undefined;
        readonly bottom?: number | undefined;
        readonly left?: number | undefined;
      }
    | undefined;
  /** Text repeated at the top of every printed page. */
  readonly header?: string | undefined;
  /** Text repeated at the bottom of every printed page; `{page}` and `{pages}` are numbers. */
  readonly footer?: string | undefined;
}

interface AndesRichTextPreviewControls {
  readonly devices?: readonly ('desktop' | 'mobile')[] | undefined;
  readonly themes?: readonly ('light' | 'dark')[] | undefined;
  readonly formats?: readonly ('html' | 'text')[] | undefined;
  /** In pixels; `emailWidth` when unset. */
  readonly desktopWidth?: number | undefined;
  /** In pixels; 375 when unset. */
  readonly mobileWidth?: number | undefined;
}

type AndesRichTextSlashMenu =
  boolean | ((entries: readonly AndesCommandEntry[]) => AndesCommandEntry[]);

interface AndesRichTextSnippet {
  readonly id: string;
  readonly label: string;
  readonly description?: string | undefined;
  readonly content: string;
  readonly format?: 'html' | 'markdown' | 'json' | undefined;
}

interface AndesRichTextTemplate {
  readonly id: string;
  readonly name: string;
  readonly category?: string | undefined;
  readonly locale?: string | undefined;
  readonly description?: string | undefined;
  /** An image of the template for the gallery card. */
  readonly thumbnail?: string | undefined;
  /** The content, written in `format` (HTML unless said). */
  readonly content: string;
  readonly format?: 'html' | 'markdown' | 'json' | undefined;
  /** The header and footer regions (HTML) the template brings. */
  readonly header?: string | undefined;
  readonly footer?: string | undefined;
}

interface AndesRichTextTemplateSave {
  readonly name: string;
  readonly html: string;
  readonly json: string;
  readonly variables: readonly string[];
}

type AndesRichTextToolbarItem =
  | 'undo'
  | 'redo'
  | 'blockType'
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strike'
  | 'code'
  | 'link'
  | 'bulletList'
  | 'orderedList'
  | 'taskList'
  | 'quote'
  | 'codeBlock'
  | 'divider'
  | 'outdent'
  | 'indent'
  | 'clearFormatting'
  | 'align'
  | 'textColor'
  | 'highlight'
  /** The text size, from the sizes the application gives in `fontSizes`. */
  | 'fontSize'
  | 'image'
  | 'table'
  | 'variable'
  | 'logic'
  | 'templates'
  | 'snippets'
  | 'brand'
  | 'pageBreak'
  | 'variableDisplay'
  | 'preview'
  | 'columns'
  | 'signature'
  | 'paragraph'
  /** Opens search and replace (also Ctrl/Cmd+F with the focus in the editor). */
  | 'find'
  /** Opens the saved versions; only offered when the application gives `versions`. */
  | 'versions'
  /** Downloads the document as a Word file; only offered when `converters` has `docx`. */
  | 'downloadWord'
  /** Downloads the document as a PDF; only offered when `converters` has `pdf`. */
  | 'downloadPdf'
  | 'separator';

type AndesRichTextToolbarLayout = 'collapse' | 'wrap' | 'scroll';

type AndesRichTextToolbarPosition = 'top' | 'bottom';

type AndesRichTextUploadHandler = (
  file: File,
  context: { readonly signal: AbortSignal; progress(fraction: number): void },
) => Promise<string>;

type AndesRichTextVariableDisplay = 'name' | 'value';

interface AndesRichTextVersion {
  readonly id: string;
  /** When it was saved: a `Date` or an ISO 8601 string. */
  readonly date: Date | string;
  readonly author: string;
  readonly name?: string | undefined;
  /** In the editor's own `format`; it is cleaned like any other input. */
  readonly content: string;
}

interface AndesRichTextVersionSave {
  readonly name: string | undefined;
  readonly content: string;
}

type AndesTemplateEngineIssue = Omit<
  AndesTemplateIssue,
  'blockId' | 'kind'
> & {
  readonly kind: AndesTemplateIssueKind | string;
};

interface AndesTemplateFormatter {
  readonly name: string;
  readonly label: string;
  /** The argument written after `:` when the formatter is picked (`'USD'`, `'long'`). */
  readonly argument?: string | undefined;
  /** The types it is offered for; every type when left out. */
  readonly types?: readonly AndesTemplateVariableType[] | undefined;
}

interface AndesTemplateIssue {
  readonly kind: AndesTemplateIssueKind;
  /** The block it is in. */
  readonly blockId: string;
  /** The variable path or expression concerned. */
  readonly path?: string | undefined;
  readonly message: string;
  readonly severity: 'error' | 'warning';
}

type AndesTemplateIssueKind =
  | 'unknown-variable'
  | 'invalid-variable'
  | 'unknown-formatter'
  | 'missing-fallback'
  | 'unclosed-block'
  | 'unexpected-block'
  | 'empty-expression'
  | 'not-a-list'
  | 'missing-alt';

interface AndesTemplateRenderOptions {
  /** `html` (the default) escapes every value for where it lands; `none` writes values as they are. */
  readonly escape?: 'html' | 'text' | 'none' | undefined;
  /** The locale for dates, numbers and currencies. */
  readonly locale?: string | undefined;
  /** What a missing value without a fallback becomes: nothing (default) or its token. */
  readonly missing?: 'empty' | 'keep' | undefined;
}

interface AndesTemplateRenderer {
  render(
    source: string,
    data: unknown,
    options?: AndesTemplateRenderOptions,
  ): string;
  /** Engine-side checks of the whole template, merged into the editor's `variableIssues`. */
  validate?(
    source: string,
    variables: readonly AndesTemplateVariable[],
  ): readonly AndesTemplateEngineIssue[];
  /** Every variable path the template reads (`items[].price` inside a loop). */
  variables?(source: string): readonly string[];
  /** Data to preview with when the host gives none. */
  sampleData?(
    variables: readonly AndesTemplateVariable[],
  ): Record<string, unknown>;
}

interface AndesTemplateVariable {
  readonly label: string;
  readonly path?: string | undefined;
  readonly type?: AndesTemplateVariableType | undefined;
  /** A value to show in the editor and in previews when no `previewData` has one. */
  readonly sample?: unknown | undefined;
  readonly description?: string | undefined;
  /** The merged document is incomplete without it (a chip without a fallback is flagged). */
  readonly required?: boolean | undefined;
  readonly children?: readonly AndesTemplateVariable[] | undefined;
}

type AndesTemplateVariableType =
  | 'text'
  | 'number'
  | 'currency'
  | 'date'
  | 'boolean'
  | 'list'
  | 'image'
  | 'url'
  | 'email'
  | 'object';
```
