import type { AndesRichTextFindSession } from './rich-text-find';
import { InjectionToken, Signal, WritableSignal } from '@angular/core';

import type { AndesRichTextBlockKey } from './rich-text-commands';
import type { AndesRichTextDownloadFormat } from './rich-text-download';
import type { AndesRichTextBrand } from './rich-text-export';
import type {
  AndesRichTextAlign,
  AndesRichTextAtom,
  AndesRichTextBlock,
  AndesRichTextBlockExtra,
  AndesRichTextImage,
  AndesRichTextMark,
  AndesRichTextPolicy,
} from './rich-text-model';
import type {
  AndesTemplateFormatter,
  AndesTemplateIssue,
  AndesTemplateVariableEntry,
} from './rich-text-template';

/**
 * What the editor is for: `text` (a field), `document` (a page canvas for contracts, letters
 * and certificates) or `email` (a centred email column with brand blocks).
 */
export type AndesRichTextMode = 'text' | 'document' | 'email';

/** Chips show the variable's name, or its value from `previewData` (or its sample). */
export type AndesRichTextVariableDisplay = 'name' | 'value';

/**
 * Uploads an image and resolves to its address. `progress` takes a fraction from 0 to 1;
 * `signal` aborts when the person cancels.
 */
export type AndesRichTextUploadHandler = (
  file: File,
  context: { readonly signal: AbortSignal; progress(fraction: number): void },
) => Promise<string>;

/** A starter document in the template gallery. */
export interface AndesRichTextTemplate {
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

/** A reusable piece (signature, footer, legal text) inserted at the caret. */
export interface AndesRichTextSnippet {
  readonly id: string;
  readonly label: string;
  readonly description?: string | undefined;
  readonly content: string;
  readonly format?: 'html' | 'markdown' | 'json' | undefined;
}

/** What "Save as template" hands to the application. */
export interface AndesRichTextTemplateSave {
  readonly name: string;
  readonly html: string;
  readonly json: string;
  readonly variables: readonly string[];
}

/** An image upload in progress (or failed), shown under the toolbar. */
export interface AndesRichTextUpload {
  readonly id: string;
  readonly name: string;
  readonly progress: number;
  readonly error?: string | undefined;
}

export type AndesRichTextEditorSize = 'sm' | 'md' | 'lg';
export type AndesRichTextEditorVariant = 'outlined' | 'filled' | 'borderless';
export type AndesRichTextEditorStatus = 'error' | 'warning';
/** How the `value` is written: HTML, Markdown, or JSON (a string of `AndesRichTextJson`). */
export type AndesRichTextFormat = 'html' | 'markdown' | 'json';
export type AndesRichTextToolbarPosition = 'top' | 'bottom';

/**
 * How the fixed toolbar fits its width: one row with the rest behind "More", more rows, or one
 * row that scrolls sideways.
 */
export type AndesRichTextToolbarLayout = 'collapse' | 'wrap' | 'scroll';

/**
 * The choices the email preview offers: which widths, themes and formats, and how wide each
 * width is. A list left out offers them all; a list of one shows no control for it.
 */
export interface AndesRichTextPreviewControls {
  readonly devices?: readonly ('desktop' | 'mobile')[] | undefined;
  readonly themes?: readonly ('light' | 'dark')[] | undefined;
  readonly formats?: readonly ('html' | 'text')[] | undefined;
  /** In pixels; `emailWidth` when unset. */
  readonly desktopWidth?: number | undefined;
  /** In pixels; 375 when unset. */
  readonly mobileWidth?: number | undefined;
}

/** Everything the toolbar can show; `'separator'` draws a divider between groups. */
/** A version of the text the application keeps, as the editor lists it. */
export interface AndesRichTextVersion {
  readonly id: string;
  /** When it was saved: a `Date` or an ISO 8601 string. */
  readonly date: Date | string;
  readonly author: string;
  readonly name?: string | undefined;
  /** In the editor's own `format`; it is cleaned like any other input. */
  readonly content: string;
}

/** What the application is asked to keep when the user saves a version. */
export interface AndesRichTextVersionSave {
  readonly name: string | undefined;
  readonly content: string;
}

export type AndesRichTextToolbarItem =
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

export const ANDES_RICH_TEXT_DEFAULT_TOOLBAR: readonly AndesRichTextToolbarItem[] =
  [
    'undo',
    'redo',
    'separator',
    'blockType',
    'separator',
    'bold',
    'italic',
    'underline',
    'strike',
    'code',
    'link',
    'separator',
    'bulletList',
    'orderedList',
    'taskList',
    'separator',
    'quote',
    'codeBlock',
    'divider',
    'separator',
    'find',
  ];

/** A shorter bar for narrow editors. */
export const ANDES_RICH_TEXT_COMPACT_TOOLBAR: readonly AndesRichTextToolbarItem[] =
  [
    'bold',
    'italic',
    'underline',
    'link',
    'separator',
    'bulletList',
    'orderedList',
    'separator',
    'undo',
    'redo',
  ];

/** The bar that floats over a selection. */
export const ANDES_RICH_TEXT_BUBBLE_TOOLBAR: readonly AndesRichTextToolbarItem[] =
  ['bold', 'italic', 'underline', 'strike', 'code', 'link'];

/** Every visible string and accessible name, so the editor can be translated. */
export interface AndesRichTextLabels {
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

export const ANDES_RICH_TEXT_LABELS: AndesRichTextLabels = {
  toolbar: 'Text formatting',
  bubbleToolbar: 'Selection formatting',
  slashMenu: 'Insert a block',
  slashSearch: 'Search blocks…',
  slashEmpty: 'No blocks found.',
  slashResults: '{count} results',
  slashGroupText: 'Text',
  slashGroupInsert: 'Insert',
  toolbarMore: 'More tools',
  find: 'Find and replace',
  findQuery: 'Find',
  findReplacement: 'Replace with',
  findPrevious: 'Previous match',
  findNext: 'Next match',
  findMatchCase: 'Match case',
  findWholeWord: 'Whole words',
  findReplace: 'Replace',
  findReplaceAll: 'Replace all',
  findClose: 'Close search',
  findCount: '{current} of {total}',
  findNoResults: 'No results',
  findReplaced: '{count} replaced',
  downloadWord: 'Download Word',
  downloadPdf: 'Download PDF',
  downloadBusy: 'Preparing the file…',
  downloadCancel: 'Cancel download',
  downloadError: 'The file could not be prepared.',
  downloadRetry: 'Try again',
  downloadTitle: 'Document',
  versions: 'Version history',
  versionsName: 'Version name (optional)',
  versionsSave: 'Save version',
  versionsEmpty: 'No saved versions yet.',
  versionsLoading: 'Loading versions',
  versionsUnnamed: 'Unnamed version',
  versionsView: 'View',
  versionsShow: 'Version',
  versionsBack: 'All versions',
  versionsChanges: 'Changes',
  versionsChangesHint: 'What changed from this version to the current text.',
  versionsSame: 'No text differences.',
  versionsAdded: 'Added',
  versionsRemoved: 'Removed',
  versionsRestore: 'Restore this version',
  versionsRestoreConfirm: 'Replace the current text with this version?',
  versionsRestoreOk: 'Restore',
  versionsRestored: 'Version restored',
  undo: 'Undo',
  redo: 'Redo',
  blockType: 'Text style',
  paragraph: 'Paragraph',
  heading1: 'Heading 1',
  heading2: 'Heading 2',
  heading3: 'Heading 3',
  quote: 'Quote',
  bulletList: 'Bulleted list',
  orderedList: 'Numbered list',
  taskList: 'Task list',
  codeBlock: 'Code block',
  divider: 'Divider',
  bold: 'Bold',
  italic: 'Italic',
  underline: 'Underline',
  strike: 'Strikethrough',
  code: 'Inline code',
  link: 'Link',
  indent: 'Indent',
  outdent: 'Outdent',
  clearFormatting: 'Clear formatting',
  linkEdit: 'Edit link',
  linkUrl: 'Link address',
  linkPlaceholder: 'https://example.com',
  linkApply: 'Apply link',
  linkRemove: 'Remove link',
  linkCancel: 'Cancel',
  linkInvalid: 'Enter a web, email or phone link.',
  taskItem: 'Done',
  tabHint: 'Press Escape then Tab to move focus out of the editor.',
  on: 'on',
  off: 'off',
  undone: 'Undone',
  redone: 'Redone',
  linkAdded: 'Link added',
  linkRemoved: 'Link removed',
  count: '{count} of {max} characters',

  align: 'Alignment',
  alignLeft: 'Align left',
  alignCenter: 'Align center',
  alignRight: 'Align right',
  alignJustify: 'Justify',
  textColor: 'Text colour',
  highlight: 'Highlight',
  colorNone: 'No colour',
  brandColors: 'Brand',
  colors: 'Colours',

  image: 'Image',
  imageUpload: 'Upload',
  imageDrop: 'Choose an image or drop it here',
  imageUrl: 'Image address',
  imageUrlPlaceholder: 'https://example.com/photo.png',
  imageAlt: 'Alternative text',
  imageAltPlaceholder: 'Describe the image for people who cannot see it',
  imageAltMissing: 'No alternative text',
  imageCaption: 'Caption',
  imageLink: 'Link',
  imageWidth: 'Width (px)',
  imageInsert: 'Insert image',
  imageReplace: 'Replace image',
  imageRemove: 'Remove image',
  imageEdit: 'Image details',
  imageAlignment: 'Image alignment',
  imageAlignLeft: 'Left',
  imageAlignCenter: 'Center',
  imageAlignRight: 'Right',
  imageAlignFull: 'Full width',
  imageWrapLeft: 'Wrap text, image on the left',
  imageWrapRight: 'Wrap text, image on the right',
  imageResize: 'Resize image',
  imageTooLarge: '{name} is larger than {size}.',
  imageWrongType: '{name} is not a supported image type.',
  imageUploadFailed: '{name} could not be uploaded.',
  imageUploading: 'Uploading {name}',
  imageCancel: 'Cancel upload',
  imageDismiss: 'Dismiss',
  imageInvalidUrl: 'Enter an http or https image address.',
  imageInserted: 'Image inserted',

  table: 'Table',
  tableInsert: 'Insert table',
  tableSize: '{rows} × {cols} table',
  tableRowAbove: 'Insert row above',
  tableRowBelow: 'Insert row below',
  tableColumnBefore: 'Insert column before',
  tableColumnAfter: 'Insert column after',
  tableDeleteRow: 'Delete row',
  tableDeleteColumn: 'Delete column',
  tableDelete: 'Delete table',
  tableHeaderRow: 'Header row',
  tableMergeCells: 'Merge cells',
  tableSplitCell: 'Split cell',
  fontSize: 'Text size',
  fontSizeDefault: 'Default',
  tableRepeatRow: 'Repeat row for each item',
  tableRepeatRowFor: 'Repeats for each {item} in {list}',
  tableStopRepeat: 'Stop repeating',
  tableCellAlign: 'Cell alignment',
  tableToolbar: 'Table',

  variable: 'Variable',
  variableInsert: 'Insert variable',
  variableSearch: 'Search variables',
  variableNoResults: 'No variables match',
  variableCreate: 'Use {path}',
  variableUnknown: 'Unknown variable',
  variableFormatter: 'Format',
  variableFormatterNone: 'As it is',
  variableArgument: 'Format option',
  variableFallback: 'Fallback',
  variableFallbackPlaceholder: 'Shown when the value is missing',
  variablePath: 'Variable',
  variableApply: 'Apply',
  variableRemove: 'Remove variable',
  variableEdit: 'Edit variable',
  variableHint: 'Type {{ to insert a variable',
  variableRequired: 'Required: add a fallback',
  variableDisplay: 'Show sample values',
  variableShowValues: 'Sample values',
  variableSuggestions: 'Variables',
  logic: 'Logic',
  logicIf: 'Show if…',
  logicEach: 'Repeat for each…',
  logicElse: 'Otherwise',
  logicEnd: 'End',
  logicShowIf: 'Show if',
  logicRepeatFor: 'Repeat for each',
  logicOtherwise: 'Otherwise',
  logicEndIf: 'End of condition',
  logicEndEach: 'End of repeat',
  logicCondition: 'Condition',
  logicConditionPlaceholder: 'customer.vip',
  logicList: 'List',
  logicAlias: 'Each item is called',
  logicApply: 'Apply',
  logicUnwrap: 'Remove block, keep content',
  logicEdit: 'Edit',

  templates: 'Templates',
  templatesTitle: 'Templates',
  templatesSearch: 'Search templates',
  templatesAll: 'All',
  templatesEmpty: 'No templates match',
  templatesReplace: 'Replace document',
  templatesReplaceConfirm: 'Replace the whole document with this template?',
  templatesInsert: 'Insert at cursor',
  templatesSave: 'Save as template',
  templatesSaveName: 'Template name',
  templatesSaveNamePlaceholder: 'Monthly newsletter',
  templatesClose: 'Close',
  templatesApplied: 'Template applied',
  snippets: 'Insert block',
  brand: 'Brand',
  brandLogo: 'Logo',
  brandHeader: 'Header',
  brandFooter: 'Footer',
  brandButton: 'Button',
  brandDivider: 'Divider',
  brandSocial: 'Social links',
  brandSpacer: 'Spacer',
  button: 'Button',
  buttonLabel: 'Button text',
  buttonLink: 'Button link',
  buttonAlign: 'Button alignment',
  buttonDefaultLabel: 'Get started',
  spacer: 'Spacer',
  spacerHeight: 'Height (px)',
  social: 'Social links',
  pageBreak: 'Page break',
  objectRemove: 'Remove',
  objectAlignment: 'Alignment',
  objectEdit: 'Edit',
  done: 'Done',

  preview: 'Preview',
  previewDesktop: 'Desktop',
  previewMobile: 'Mobile',
  previewLight: 'Light',
  previewDark: 'Dark (approx.)',
  previewPlainText: 'Plain text',
  previewEmail: 'Email',
  previewLabel: 'Preview with sample data',
  previewInbox: 'Inbox preview',
  previewWidth: 'Preview width',
  previewTheme: 'Preview theme',
  previewFormat: 'Preview format',
  previewFrame: 'Preview frame',
  previewApproximate: 'Approximate preview',
  previewSender: 'Sender',
  previewNow: 'now',
  previewResize: 'Resize the preview',
  smsCount: '{count} characters · {segments} SMS ({encoding})',
  pageHeader: 'Page header',
  pageFooter: 'Page footer',
  issues: '{count} issues',

  columns: 'Columns',
  columns2: 'Two columns',
  columns3: 'Three columns',
  columns4: 'Four columns',
  columns3070: 'Narrow and wide (30 / 70)',
  columns7030: 'Wide and narrow (70 / 30)',
  columns255025: 'Wide centre (25 / 50 / 25)',
  columnsToolbar: 'Columns',
  columnsLayout: 'Column layout',
  columnsTop: 'Align to top',
  columnsVerticalAlign: 'Vertical alignment',
  columnsMiddle: 'Align to middle',
  columnsBottom: 'Align to bottom',
  columnsBorder: 'Column borders',
  columnsUnwrap: 'Remove columns, keep content',
  columnsDelete: 'Delete columns',
  signature: 'Signature',
  signatureOne: 'Signature',
  signatureTwo: 'Two signatures side by side',
  signatureThree: 'Three signatures side by side',
  signatureName: 'Name',
  signatureRole: 'Role',
  signatureDate: 'Date',
  signatureImage: 'Signature or stamp image address',
  signatureLine: 'Line',
  signatureLineSolid: 'Solid line',
  signatureLineDashed: 'Dashed line',
  signatureLineNone: 'No line',
  signatureDefaultName: 'Name',
  signatureDefaultRole: 'Role',
  paragraphMenu: 'Paragraph',
  indentMore: 'Increase indent',
  indentLess: 'Decrease indent',
  hangingIndent: 'Hanging indent',
  spacingNone: 'No space around',
  spacingSmall: 'Small space before and after',
  spacingLarge: 'Large space before and after',
  keepWithNext: 'Keep with next',
  breakBefore: 'Page break before',
  calloutInfo: 'Info callout',
  calloutSuccess: 'Success callout',
  calloutWarning: 'Warning callout',
  calloutDanger: 'Alert callout',
  calloutNeutral: 'Note callout',
  calloutNone: 'No callout',
  toc: 'Contents',
  tocEmpty: 'Headings appear here',
  tocInsert: 'Table of contents',
  header: 'Header',
  footer: 'Footer',
  headerPlaceholder: 'Header: logo, title, reference',
  footerPlaceholder: 'Footer: page numbers, legal text',
  firstPageHeader: 'First page header',
  firstPageFooter: 'First page footer',
  viewInBrowser: 'View in browser',
  unsubscribe: 'Unsubscribe',
  preferences: 'Email preferences',
  sentTo: 'This email was sent to',
};

/** What a toolbar button asks the editor to do. */
export type AndesRichTextAction =
  | { readonly type: 'undo' }
  | { readonly type: 'redo' }
  | { readonly type: 'mark'; readonly mark: AndesRichTextMark }
  | { readonly type: 'block'; readonly key: AndesRichTextBlockKey }
  | { readonly type: 'toggleBlock'; readonly key: AndesRichTextBlockKey }
  | { readonly type: 'indent' }
  | { readonly type: 'outdent' }
  | { readonly type: 'clearFormatting' }
  | { readonly type: 'align'; readonly align: AndesRichTextAlign }
  | { readonly type: 'pageBreak' }
  | { readonly type: 'find' }
  | { readonly type: 'versions' }
  | {
      readonly type: 'download';
      readonly format: AndesRichTextDownloadFormat;
    };

/** What the toolbar reads from, and asks of, the editor it sits in. */
export interface AndesRichTextToolbarHost {
  readonly templateList: Signal<readonly AndesRichTextTemplate[]>;
  readonly snippetList: Signal<readonly AndesRichTextSnippet[]>;
  /** The tools that never move behind "More". */
  readonly pinnedTools: Signal<readonly AndesRichTextToolbarItem[]>;
  readonly labelStrings: Signal<AndesRichTextLabels>;
  readonly policy: Signal<AndesRichTextPolicy>;
  readonly activeMarks: Signal<readonly AndesRichTextMark[]>;
  readonly blockKey: Signal<AndesRichTextBlockKey>;
  readonly canUndo: Signal<boolean>;
  readonly canRedo: Signal<boolean>;
  readonly canIndent: Signal<boolean>;
  /** The sizes offered; none when the application gives none. */
  readonly fontSizes: Signal<readonly number[]>;
  /** The selection's size: `null` for the default, `undefined` for a mix. */
  readonly fontSize: Signal<number | null | undefined>;
  applyFontSize(size: number | null): void;
  readonly link: Signal<{ href: string; text: string } | null>;
  readonly editable: Signal<boolean>;
  readonly isDisabled: Signal<boolean>;
  /** The application gives a list of versions, even an empty one. */
  readonly versionsOffered: Signal<boolean>;
  /** The formats the application can convert to. */
  readonly downloadFormats: Signal<readonly AndesRichTextDownloadFormat[]>;
  readonly linkOpen: WritableSignal<boolean>;
  /** The shortcut of a command for its key caps ("Mod+B"), or ''. */
  shortcutHint(name: string): string;
  run(action: AndesRichTextAction): void;
  /** Links the selection; `false` (and nothing changes) when the address is not safe. */
  applyLink(address: string): boolean;
  removeLink(): void;
  focusEditor(): void;
  /** The link popover opened or closed (closing returns focus to the text). */
  linkOpenChange(open: boolean): void;
}

/** What the document tools (images, tables, variables, templates, brand) use of the editor. */
export interface AndesRichTextDocumentHost extends AndesRichTextToolbarHost {
  readonly variableCatalogue: Signal<readonly AndesTemplateVariableEntry[]>;
  readonly formatterList: Signal<readonly AndesTemplateFormatter[]>;
  readonly variablesEnabled: Signal<boolean>;
  readonly variableDisplayMode: Signal<AndesRichTextVariableDisplay>;
  readonly previewOn: Signal<boolean>;
  /** The preview has taken the place of the writing area. */
  readonly previewLocked: Signal<boolean>;
  readonly alignment: Signal<AndesRichTextAlign>;
  readonly brandValue: Signal<AndesRichTextBrand | null>;
  readonly swatches: Signal<
    readonly {
      readonly color: string;
      readonly label: string;
      readonly brand: boolean;
    }[]
  >;
  readonly issueList: Signal<readonly AndesTemplateIssue[]>;
  readonly selectedObject: Signal<AndesRichTextBlock | null>;
  readonly variablePopupOpen: WritableSignal<boolean>;
  readonly templatesOpen: WritableSignal<boolean>;
  insertColumns(preset: string): void;
  insertSignatures(count: number): void;
  applyLayout(patch: Record<string, unknown>): void;
  insertToc(): void;
  readonly currentLayout: Signal<AndesRichTextBlock | null>;
  sampleValue(path: string): string | null;
  insertVariable(atom: AndesRichTextAtom): void;
  setVariableDisplay(display: AndesRichTextVariableDisplay): void;
  setPreview(on: boolean): void;
  applyColor(
    kind: 'color' | 'highlight',
    color: string | null,
    keepFocus?: boolean,
  ): void;
  pickImageFiles(): void;
  insertImageFiles(files: readonly File[]): void;
  insertImageUrl(image: AndesRichTextImage): boolean;
  insertTable(rows: number, cols: number): void;
  insertLogic(kind: 'if' | 'each' | 'else'): void;
  insertBrandBlock(
    kind:
      'logo' | 'header' | 'footer' | 'button' | 'divider' | 'social' | 'spacer',
  ): void;
  insertSnippet(snippet: AndesRichTextSnippet): void;
  applyTemplate(
    template: AndesRichTextTemplate,
    how: 'replace' | 'insert',
  ): void;
  saveTemplate(name: string): void;
  updateObject(id: string, patch: AndesRichTextBlockExtra): void;
  removeObject(id: string): void;
}

/** What the versions panel uses of the editor. */
export interface AndesRichTextVersionsHost extends AndesRichTextToolbarHost {
  readonly versionsOpen: WritableSignal<boolean>;
  readonly versionList: Signal<readonly AndesRichTextVersion[]>;
  readonly versionsBusy: Signal<boolean>;
  /** The BCP 47 locale dates are written in. */
  readonly dateLocale: Signal<string>;
  /** The text can be replaced by a version. */
  readonly canRestore: Signal<boolean>;
  /** The text as it is now, in plain lines. */
  readonly currentText: Signal<string>;
  versionText(version: AndesRichTextVersion): string;
  saveVersion(name: string): void;
  restoreVersion(version: AndesRichTextVersion): void;
}

/** What the search bar uses of the editor. */
export interface AndesRichTextFindHost extends AndesRichTextToolbarHost {
  readonly findSession: AndesRichTextFindSession;
  /** The text can be changed: neither read only, disabled nor showing a preview. */
  readonly canReplace: Signal<boolean>;
  closeFind(): void;
  replaceCurrent(): void;
  replaceAll(): void;
}

export const ANDES_RICH_TEXT_HOST =
  new InjectionToken<AndesRichTextToolbarHost>('ANDES_RICH_TEXT_HOST');
