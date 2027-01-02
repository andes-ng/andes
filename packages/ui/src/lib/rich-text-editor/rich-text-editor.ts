import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  isDevMode,
  model,
  numberAttribute,
  output,
  signal,
  untracked,
  viewChild,
  type WritableSignal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBraces,
  lucideGitBranch,
  lucideImage,
  lucideRepeat,
  lucideTriangleAlert,
  lucideX,
} from '@ng-icons/lucide';
import clsx from 'clsx';

import { andesIdRefs, injectAndesFieldBinding } from '../form-field';
import { AndesAlert } from '../alert';
import { AndesAvatar, AndesAvatarFallback } from '../avatar';
import { AndesAnchor, type AndesAnchorItem } from '../anchor';
import { AndesButton } from '../button';
import { AndesLink } from '../typography';
import {
  AndesContextMenu,
  type AndesContextMenuClickEvent,
} from '../context-menu';
import {
  AndesCard,
  AndesCardContent,
  AndesCardDescription,
  AndesCardFooter,
  AndesCardHeader,
  AndesCardTitle,
} from '../card';
import { AndesScrollArea } from '../scroll-area';
import { AndesSplitter, AndesSplitterPanel } from '../splitter';
import { AndesFormField } from '../form-field';
import {
  AndesDrawer,
  AndesDrawerContent,
  AndesDrawerHeader,
  AndesDrawerTitle,
} from '../drawer';
import { AndesEmpty } from '../empty';
import { AndesProgress } from '../progress';
import { AndesSpinner } from '../spinner';
import { AndesPopconfirm } from '../popconfirm';
import { AndesPopconfirmTrigger } from '../popover';
import {
  AndesDialog,
  AndesDialogContent,
  AndesDialogContentTemplate,
  AndesDialogFooter,
  AndesDialogHeader,
  AndesDialogTitle,
} from '../dialog';
import { AndesInput } from '../input';
import { AndesPopover } from '../popover';
import { AndesSegmented } from '../segmented';
import { AndesTag } from '../tag';
import { AndesUpload } from '../upload';
import { AndesWatermark } from '../watermark';
import { AndesPopoverContent } from '../popover';
import { AndesPopoverTrigger } from '../popover';
import {
  activeMarks as activeMarksOf,
  AndesRichTextBlockKey,
  canIndent,
  clearFormatting,
  currentBlockKey,
  deleteBackward,
  deleteForward,
  deleteSelection,
  indentList,
  insertFragment,
  insertLineBreak,
  insertText,
  linkAtSelection,
  outdentList,
  removeLink,
  selectAll,
  setBlockKind,
  setBlocks,
  setChecked,
  setLink,
  splitBlock,
  toggleBlockKind,
  toggleMark,
} from './rich-text-commands';
import {
  addColumn,
  addRow,
  alignAt,
  atomAt,
  completeVariable,
  convertTypedToken,
  deleteColumn,
  deleteRow,
  hasHeaderRow,
  insertBlocks,
  insertColumns as insertColumnsCommand,
  insertElse,
  insertImage,
  insertTable as insertTableCommand,
  fontSizeAt,
  setFontSize,
  insertVariable as insertVariableCommand,
  logicDepths,
  moveCell,
  moveColumn,
  removeColumns,
  setColumnsLayout,
  setLayout,
  AndesRichTextColumnsPreset,
  AndesRichTextLayoutPatch,
  makeColumns,
  removeBlockById,
  removeTable,
  selectBlock,
  setAlign,
  setColor,
  setMarker,
  setRowEach,
  tableAt,
  tableFromTsv,
  toggleHeaderRow,
  unwrapLogic,
  updateBlock,
  updateVariable,
  variableQuery,
  wrapInLogic,
} from './rich-text-document';
import { ANDES_RICH_TEXT_HOST } from './rich-text-editor-types';
import type {
  AndesRichTextDocumentHost,
  AndesRichTextFindHost,
  AndesRichTextVersion,
  AndesRichTextVersionSave,
  AndesRichTextVersionsHost,
  AndesRichTextMode,
  AndesRichTextSnippet,
  AndesRichTextTemplate,
  AndesRichTextTemplateSave,
  AndesRichTextUpload,
  AndesRichTextUploadHandler,
  AndesRichTextVariableDisplay,
  AndesRichTextAction,
  AndesRichTextEditorSize,
  AndesRichTextEditorStatus,
  AndesRichTextEditorVariant,
  AndesRichTextFormat,
  AndesRichTextLabels,
  AndesRichTextToolbarHost,
  AndesRichTextToolbarItem,
  AndesRichTextToolbarLayout,
  AndesRichTextPreviewControls,
  AndesRichTextToolbarPosition,
} from './rich-text-editor-types';
import {
  ANDES_RICH_TEXT_BUBBLE_TOOLBAR,
  ANDES_RICH_TEXT_COMPACT_TOOLBAR,
  ANDES_RICH_TEXT_DEFAULT_TOOLBAR,
  ANDES_RICH_TEXT_LABELS,
} from './rich-text-editor-types';
import {
  domPointToModel,
  modelPointToDom,
  readDomSelection,
  readRunsFromDom,
  revealCaret,
  textElementOf,
  writeDomSelection,
  BLOCK_ATTRIBUTE,
} from './rich-text-dom';
import {
  andesRichTextBrandFooterHtml,
  andesRichTextBrandHeaderHtml,
  andesRichTextBrandTokens,
  AndesRichTextBrand,
  AndesRichTextPage,
  andesRichTextPageMargins,
  andesRichTextPageSize,
  andesRichTextToEmailHtml,
  andesRichTextToInlineHtml,
  andesRichTextToCompareText,
  andesRichTextToPlainText,
  andesRichTextEmailDarkRules,
  andesRichTextToPrintHtml,
} from './rich-text-export';
import {
  andesRichTextFromHtml,
  andesRichTextToHtml,
  spacerHeight,
} from './rich-text-html';
import {
  ANDES_APP_CHANNEL_PROFILES,
  ANDES_CHANNEL_PROFILES,
  andesChannelPolicy,
  andesChannelWrite,
  type AndesChannelMessage,
  type AndesChannelProfile,
} from './rich-text-channel';
import {
  AndesRichTextChannelFrame,
  AndesRichTextChannelPreview,
} from './rich-text-channel-preview';
import {
  AndesRichTextHistory,
  type AndesRichTextChangeKind,
} from './rich-text-history';
import { andesRichTextFromJson, andesRichTextToJson } from './rich-text-json';
import { AndesRichTextLinkPreview } from './rich-text-link-preview';
import { AndesRichTextLinkForm } from './rich-text-link-form';
import {
  andesRichTextFromMarkdown,
  andesRichTextToMarkdown,
} from './rich-text-markdown';
import {
  runsLength,
  normalizeRuns,
  mapRuns,
  AndesRichTextAlign,
  AndesRichTextAtom,
  AndesRichTextBlock,
  AndesRichTextBlockExtra,
  AndesRichTextImage,
  AndesRichTextMark,
  AndesRichTextPolicy,
  AndesRichTextRegion,
  AndesRichTextRun,
  AndesRichTextState,
  AndesRichTextTemplateMarker,
  ANDES_RICH_TEXT_MARKS,
  applyPolicy,
  atomToken,
  isCell,
  isTextBlock,
  makeBlock,
  makeRun,
  blockLength,
  caret,
  createState,
  endOfDocument,
  isCollapsed,
  isDocumentEmpty,
  orderedSelection,
  paragraph,
  plainText,
  plainTextOfSelection,
  plainTextToBlocks,
  runsTemplateText,
  sliceBlocks,
  truncateBlocks,
  blockText,
  tableGrid,
  tableSize,
  tableWidths,
} from './rich-text-model';
import {
  canMergeCells,
  canSplitCell,
  copyCells,
  extendCellSelection,
  mergeCells,
  selectedCells,
  splitCell,
} from './rich-text-table';
import {
  AndesRichTextFloatingPlace,
  andesRichTextPlaceFloating,
} from './rich-text-floating';
import {
  andesRichTextReplaceAll,
  andesRichTextReplaceOne,
  AndesRichTextFindSession,
  type AndesRichTextMatch,
} from './rich-text-find';
import { AndesRichTextFindBar } from './rich-text-find-bar';
import { AndesRichTextHighlighter } from './rich-text-highlight';
import {
  autoLinkWord,
  blockShortcutOnEnter,
  blockShortcutOnSpace,
  inlineShortcut,
} from './rich-text-shortcuts';
import { andesSystemVariables } from '../template-engine';
import {
  AndesRichTextObjectBar,
  AndesRichTextTableAction,
} from './rich-text-object-bar';
import {
  ANDES_TEMPLATE_RENDERER,
  andesTemplateEngineRenderer,
  AndesTemplateRenderer,
} from './rich-text-renderer';
import { AndesRichTextTaskBox } from './rich-text-task-box';
import {
  ANDES_TEMPLATE_CHECK_LABELS,
  ANDES_TEMPLATE_FORMATTERS,
  ANDES_TEMPLATE_SYSTEM_VARIABLES,
  andesTemplateCheck,
  andesTemplateClosers,
  andesTemplateEachParts,
  andesTemplateFlatten,
  andesTemplateIsPath,
  andesTemplateSampleData,
  andesTemplateParseVariable,
  andesTemplateShortPath,
  andesTemplateTokens,
  AndesTemplateFormatter,
  AndesTemplateIssue,
  AndesTemplateVariable,
  AndesTemplateVariableEntry,
} from './rich-text-template';
import { AndesRichTextTemplateForm } from './rich-text-template-form';
import { AndesRichTextFloatingLayer } from './rich-text-floating-layer';
import { AndesRichTextToolbar } from './rich-text-toolbar';
import { AndesRichTextVersions } from './rich-text-versions';
import {
  AndesRichTextConverters,
  AndesRichTextDownloadFormat,
  AndesRichTextDownloadRequest,
  RichTextDownloads,
  RichTextDownloadSource,
  richTextDownloadRequest,
} from './rich-text-download';
import { AndesRichTextVariableList } from './rich-text-variable-list';
import type { AndesCommandItem } from '../command';
import {
  andesRichTextSlashAtCaret,
  andesRichTextSlashBlockOf,
  andesRichTextSlashEntries,
  type AndesRichTextSlashBlock,
  type AndesRichTextSlashMenu,
} from './rich-text-slash';
import {
  AndesRichTextSlashPanel,
  type AndesRichTextSlashDismissal,
} from './rich-text-slash-menu';
import {
  andesRichTextEscapeHtml,
  andesRichTextNormalizeLinkInput,
  andesRichTextSanitizeColor,
  andesRichTextSanitizeImageSrc,
  andesRichTextSanitizeUrl,
} from './rich-text-url';
import { present } from './present';
import { injectAndesRichTextNarrow } from './rich-text-narrow';
import {
  andesRichTextActions,
  type AndesRichTextObjectActions,
} from './rich-text-object-actions';

export interface AndesRichTextCountInfo {
  value: string;
  count: number;
  maxLength: number | undefined;
}

export type AndesRichTextCountFormatter = (
  info: AndesRichTextCountInfo,
) => string;
export type AndesRichTextCountStrategy = (text: string) => number;

export interface AndesRichTextFocusOptions extends FocusOptions {
  cursor?: 'start' | 'end' | 'all' | undefined;
}

/** What `formatChange` reports when the caret or the formats under it change. */
export interface AndesRichTextFormatState {
  readonly marks: readonly AndesRichTextMark[];
  readonly block: AndesRichTextBlockKey;
  readonly link: string | null;
}

interface RenderItem {
  readonly block: AndesRichTextBlock;
  readonly marker: string;
  /** The block id and its revision: a new key makes the view start from scratch. */
  readonly key: string;
}

interface RenderGroup {
  readonly key: string;
  readonly kind: 'list' | 'quote' | 'single' | 'table' | 'columns';
  readonly ordered: boolean;
  readonly blocks: readonly AndesRichTextBlock[];
  readonly items: readonly RenderItem[];
  /** How deep the group sits in logic blocks. */
  readonly logic: number;
  /** A table's rows (cells in order), column widths and number of columns. */
  readonly cols?: number | undefined;
  readonly rows?:
    | readonly {
        readonly key: string;
        readonly each: string | null;
        readonly cells: readonly RenderItem[];
      }[]
    | undefined;
  readonly widths?: readonly (number | null)[] | undefined;
  /** A columns row: its layout and each column's own groups. */
  readonly region?: AndesRichTextRegion | undefined;
  readonly columns?: readonly (readonly RenderGroup[])[] | undefined;
}

/** What `getHtml()` can write besides the plain stored HTML. */
export interface AndesRichTextGetHtmlOptions {
  /** Styles written inline on every element (no classes), with the brand's colours and fonts. */
  readonly inlineStyles?: boolean | undefined;
  /** A whole email: doctype, head, preheader, a centred table layout and inline styles. */
  readonly emailSafe?: boolean | undefined;
  /** Merges this data first (through the renderer), so the result is the final message. */
  readonly data?: unknown | undefined;
  readonly title?: string | undefined;
  readonly preheader?: string | undefined;
  readonly darkMode?: boolean | undefined;
  /** Rewrites every image source (an absolute address, or a `cid:` reference). */
  readonly imageUrl?: ((src: string) => string) | undefined;
}

const DEFAULT_SWATCHES: readonly { color: string; label: string }[] = [
  { color: '#1f2937', label: 'Ink' },
  { color: '#4b5563', label: 'Slate' },
  { color: '#9ca3af', label: 'Grey' },
  { color: '#b91c1c', label: 'Red' },
  { color: '#c2410c', label: 'Orange' },
  { color: '#a16207', label: 'Amber' },
  { color: '#15803d', label: 'Green' },
  { color: '#0f766e', label: 'Teal' },
  { color: '#1d4ed8', label: 'Blue' },
  { color: '#6d28d9', label: 'Violet' },
  { color: '#be185d', label: 'Pink' },
  { color: '#fef3c7', label: 'Light yellow' },
  { color: '#dcfce7', label: 'Light green' },
  { color: '#dbeafe', label: 'Light blue' },
  { color: '#fce7f3', label: 'Light pink' },
  { color: '#f3f4f6', label: 'Light grey' },
];

const TEXT_TOOLBAR_EXTRAS = {
  image: ['image'],
  table: ['table'],
  variables: ['variable', 'logic', 'variableDisplay'],
} as const;

/** The toolbar of the document mode. */
export const ANDES_RICH_TEXT_DOCUMENT_TOOLBAR: readonly AndesRichTextToolbarItem[] =
  [
    'undo',
    'redo',
    'separator',
    'blockType',
    'fontSize',
    'separator',
    'bold',
    'italic',
    'underline',
    'strike',
    'link',
    'textColor',
    'highlight',
    'separator',
    'align',
    'paragraph',
    'bulletList',
    'orderedList',
    'quote',
    'separator',
    'image',
    'table',
    'columns',
    'signature',
    'divider',
    'pageBreak',
    'separator',
    'variable',
    'logic',
    'separator',
    'templates',
    'snippets',
    'variableDisplay',
    'preview',
    'separator',
    'find',
  ];

/** The toolbar of the email mode. */
export const ANDES_RICH_TEXT_EMAIL_TOOLBAR: readonly AndesRichTextToolbarItem[] =
  [
    'undo',
    'redo',
    'separator',
    'blockType',
    'fontSize',
    'separator',
    'bold',
    'italic',
    'underline',
    'link',
    'textColor',
    'separator',
    'align',
    'bulletList',
    'orderedList',
    'separator',
    'image',
    'table',
    'columns',
    'paragraph',
    'brand',
    'separator',
    'variable',
    'logic',
    'separator',
    'templates',
    'snippets',
    'variableDisplay',
    'preview',
    'separator',
    'find',
  ];

const BULLETS = ['•', '◦', '▪'];

function letters(n: number): string {
  let out = '';
  let rest = n;
  while (rest > 0) {
    rest -= 1;
    out = String.fromCharCode(97 + (rest % 26)) + out;
    rest = Math.floor(rest / 26);
  }
  return out;
}

function roman(n: number): string {
  const table: [number, string][] = [
    [1000, 'm'],
    [900, 'cm'],
    [500, 'd'],
    [400, 'cd'],
    [100, 'c'],
    [90, 'xc'],
    [50, 'l'],
    [40, 'xl'],
    [10, 'x'],
    [9, 'ix'],
    [5, 'v'],
    [4, 'iv'],
    [1, 'i'],
  ];
  let rest = n;
  let out = '';
  for (const [value, text] of table) {
    while (rest >= value) {
      out += text;
      rest -= value;
    }
  }
  return out;
}

function headingEntries(blocks: readonly AndesRichTextBlock[]) {
  return blocks
    .filter((b) => b.type === 'heading')
    .map((b) => ({
      id: b.id,
      level: b.level ?? 1,
      text: runsTemplateText(b.runs),
    }));
}

function orderedMarker(depth: number, n: number): string {
  const style = depth % 3;
  return `${style === 0 ? n : style === 1 ? letters(n) : roman(n)}.`;
}

function isMac(view: Window | null): boolean {
  const agent = view?.navigator;
  return (
    !!agent && /Mac|iPhone|iPad|iPod/.test(agent.platform || agent.userAgent)
  );
}

/** A no-break space: tells a repeated announcement from the one before it. */
const NBSP = String.fromCharCode(0xa0);

let nextId = 0;

const SHORTCUTS: Readonly<Record<string, string>> = {
  undo: 'Z',
  redo: 'Shift+Z',
  bold: 'B',
  italic: 'I',
  underline: 'U',
  strike: 'Shift+X',
  code: 'E',
  link: 'K',
  bulletList: 'Shift+8',
  orderedList: 'Shift+7',
  taskList: 'Shift+9',
  quote: 'Alt+Q',
  codeBlock: 'Alt+C',
  find: 'F',
};

function formatBytes(bytes: number): string {
  return bytes >= 1024 * 1024
    ? `${Math.round((bytes / (1024 * 1024)) * 10) / 10} MB`
    : `${Math.round(bytes / 1024)} KB`;
}

/** A file as a data URL; rejects when aborted. */
function readAsDataUrl(file: File, signal: AbortSignal): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    const abort = () => {
      reader.abort();
      reject(new Error('aborted'));
    };
    signal.addEventListener('abort', abort);
    reader.onloadend = () => signal.removeEventListener('abort', abort);
    reader.readAsDataURL(file);
  });
}

function numberOrString(
  value: number | string | null | undefined,
): string | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  return typeof value === 'number' ? `${value}px` : value;
}

/**
 * A rich text editor: a multiline textbox with a formatting toolbar, built on `contenteditable`
 * over its own small document model (blocks of marked-up text) and a tested command layer. The
 * browser never edits the content: every key press, paste and drop is turned into a command, the
 * model is rendered, and the caret is put back, so what is stored is exactly what the model holds
 * and nothing the browser (or a pasted page) invents can get into it.
 *
 * Content: paragraphs, headings (1-3), quotes, bulleted / numbered / task lists (nested), code
 * blocks, dividers, and bold, italic, underline, strikethrough, inline code and links. The value
 * is HTML, Markdown or JSON (`format`); HTML and Markdown are written from the model, with the tags
 * and attributes listed in `rich-text-html.ts`, and pasted HTML is reduced to the same model.
 *
 * It is a form control (`ngModel`, `formControl`, `andes-form-field`): the value is `''` while the
 * document is empty. Keyboard: the usual Ctrl/Cmd+B, I, U, K, Z and Shift+Z shortcuts, Markdown
 * shortcuts while typing (`# `, `- `, `1. `, `> `, `[] `, three backticks, `---`, `**bold**`),
 * Tab in lists, Alt+F10 to reach the toolbar and Escape then Tab to leave the editor.
 */
/** The options a control offers: the ones asked for, in their own order. */
function offered<T extends { readonly value: string }>(
  asked: readonly string[] | undefined,
  all: T[],
): T[] {
  const chosen = asked
    ? all.filter((option) => asked.includes(option.value))
    : all;
  return chosen.length > 0 ? chosen : all;
}

function shown<T extends string>(
  value: T,
  options: readonly { readonly value: string }[],
): T {
  return options.some((option) => option.value === value)
    ? value
    : (options[0]?.value as T);
}

@Component({
  selector: 'andes-rich-text-editor',
  imports: [
    AndesAlert,
    AndesLink,
    AndesAvatar,
    AndesAvatarFallback,
    AndesEmpty,
    AndesFormField,
    AndesPopconfirm,
    AndesPopconfirmTrigger,
    AndesRichTextChannelPreview,
    AndesRichTextFindBar,
    AndesRichTextVersions,
    AndesRichTextFloatingLayer,
    AndesButton,
    AndesDialog,
    AndesDialogContent,
    AndesDialogContentTemplate,
    AndesDialogFooter,
    AndesDialogHeader,
    AndesDialogTitle,
    AndesInput,
    AndesCard,
    AndesCardContent,
    AndesCardDescription,
    AndesCardFooter,
    AndesCardHeader,
    AndesCardTitle,
    AndesScrollArea,
    AndesContextMenu,
    AndesDrawer,
    AndesDrawerContent,
    AndesDrawerHeader,
    AndesDrawerTitle,
    AndesAnchor,
    AndesSplitter,
    AndesSplitterPanel,
    AndesWatermark,
    AndesProgress,
    AndesSpinner,
    AndesPopover,
    AndesPopoverContent,
    AndesPopoverTrigger,
    AndesRichTextLinkForm,
    AndesRichTextLinkPreview,
    AndesRichTextObjectBar,
    AndesRichTextTaskBox,
    AndesRichTextTemplateForm,
    AndesRichTextToolbar,
    AndesRichTextSlashPanel,
    AndesRichTextVariableList,
    AndesSegmented,
    AndesTag,
    AndesUpload,
    NgIcon,
    NgTemplateOutlet,
  ],
  viewProviders: [
    provideIcons({
      lucideBraces,
      lucideGitBranch,
      lucideImage,
      lucideRepeat,
      lucideTriangleAlert,
      lucideX,
    }),
  ],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AndesRichTextEditor),
      multi: true,
    },
    {
      provide: ANDES_RICH_TEXT_HOST,
      useExisting: forwardRef(() => AndesRichTextEditor),
    },
  ],
  templateUrl: './rich-text-editor.html',
  styleUrl: './rich-text-editor.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-slot': 'rich-text-editor',
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
    '[attr.aria-invalid]': 'null',
    '[attr.data-size]': 'resolvedSize()',
    '[attr.data-variant]': 'resolvedVariant()',
    '[attr.data-status]': 'resolvedStatus() ?? null',
    '[attr.data-disabled]': "isDisabled() ? '' : null",
    '[attr.data-readonly]': "readonly() ? '' : null",
    '[attr.data-focused]': "hasFocus() ? '' : null",
    '[attr.data-empty]': "isEmpty() ? '' : null",
    '[attr.data-sticky]': "toolbarSticky() ? '' : null",
    '[attr.data-mode]': 'shownMode()',
    // Heard on the host, so Ctrl/Cmd+F is taken only while the focus is somewhere in the editor.
    '(keydown)': 'onHostKeydown($event)',
  },
})
export class AndesRichTextEditor
  implements
    ControlValueAccessor,
    AndesRichTextToolbarHost,
    AndesRichTextDocumentHost,
    AndesRichTextFindHost,
    AndesRichTextVersionsHost
{
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly pending = new Set<ReturnType<typeof setTimeout>>();
  private readonly destroyRef = inject(DestroyRef);
  private readonly surfaceRef =
    viewChild.required<ElementRef<HTMLElement>>('surface');
  private readonly frameRef =
    viewChild.required<ElementRef<HTMLElement>>('frame');

  /** The content, written in `format`. `''` while the document is empty. */
  readonly value = model('');
  readonly format = input<AndesRichTextFormat>('html');
  readonly placeholder = input<string | undefined>(undefined);
  /** `md` unless set, or the enclosing `andesForm`'s `size`. */
  readonly size = input<AndesRichTextEditorSize | undefined>(undefined);
  /** `outlined` unless set, or the enclosing `andesForm`'s `variant`. */
  readonly variant = input<AndesRichTextEditorVariant | undefined>(undefined);
  readonly status = input<AndesRichTextEditorStatus | undefined>(undefined);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly id = input<string | undefined>(undefined);
  readonly autoFocus = input(false, { transform: booleanAttribute });
  readonly spellcheck = input(true, { transform: booleanAttribute });

  /** Smallest height of the writing area (a number is pixels). */
  readonly minHeight = input<number | string>('6rem');
  /** Height at which the writing area stops growing and scrolls. */
  readonly maxHeight = input<number | string | undefined>(undefined);
  /** A fixed height; the area scrolls instead of growing. */
  readonly height = input<number | string | undefined>(undefined);

  /** The toolbar: `true` for the default bar, `false` for none, or the items to show. */
  readonly toolbar = input<boolean | readonly AndesRichTextToolbarItem[]>(true);
  readonly toolbarPosition = input<AndesRichTextToolbarPosition>('top');
  /** Keeps the toolbar in view while the page scrolls past a tall editor. */
  readonly toolbarSticky = input(false, { transform: booleanAttribute });
  readonly toolbarSize = input<'sm' | 'md'>('sm');
  /**
   * `collapse` (default): one row, and what does not fit goes behind "More"; `wrap`: more rows;
   * `scroll`: one sideways row.
   */
  readonly toolbarLayout = input<AndesRichTextToolbarLayout>('collapse');
  /** Tools that never move behind "More", such as `table` in an editor made for tables. */
  readonly toolbarPinned = input<readonly AndesRichTextToolbarItem[]>([]);
  /** A shorter, tighter bar (bold, italic, underline, link, lists, undo and redo). */
  readonly compact = input(false, { transform: booleanAttribute });
  /** A small bar of inline formats that floats over a selection. */
  readonly bubbleToolbar = input<boolean | readonly AndesRichTextToolbarItem[]>(
    false,
  );

  /** The most characters allowed: typing and pasting stop at it. */
  readonly maxLength = input<number | undefined, unknown>(undefined, {
    transform: (value: unknown) =>
      value === undefined || value === null || value === ''
        ? undefined
        : numberAttribute(value),
  });
  /** A soft limit: the counter shows it and the field is flagged invalid past it. */
  readonly countMax = input<number | undefined, unknown>(undefined, {
    transform: (value: unknown) =>
      value === undefined || value === null || value === ''
        ? undefined
        : numberAttribute(value),
  });
  readonly showCount = input(false, { transform: booleanAttribute });
  readonly countFormatter = input<AndesRichTextCountFormatter | undefined>(
    undefined,
  );
  /** How the counter measures the text; defaults to its length in UTF-16 units. */
  readonly countStrategy = input<AndesRichTextCountStrategy | undefined>(
    undefined,
  );

  /** The marks the editor allows. */
  readonly marks = input<readonly AndesRichTextMark[]>(ANDES_RICH_TEXT_MARKS);
  /** The block kinds the editor allows (paragraphs are always allowed). */
  readonly blocks = input<readonly AndesRichTextBlockKey[]>([
    'h1',
    'h2',
    'h3',
    'quote',
    'bullet',
    'ordered',
    'task',
    'code',
    'divider',
  ]);
  /**
   * The text sizes offered, in pixels, such as `[12, 14, 18, 24]`. None, the default, offers
   * no size control.
   */
  readonly fontSizes = input<readonly number[]>([]);
  /** Whether links are allowed. */
  readonly links = input(true, { transform: booleanAttribute });
  /** Markdown shortcuts while typing (`# `, `- `, `**bold**`...). */
  readonly markdownShortcuts = input(true, { transform: booleanAttribute });
  /** Turns a typed address into a link when Space or Enter follows it. */
  readonly autoLink = input(true, { transform: booleanAttribute });
  /** Links open in a new tab (`target="_blank"`, written into HTML output as well). */
  readonly newTabLinks = input(true, { transform: booleanAttribute });
  /**
   * The menu a "/" opens at the start of a line or after a space, with the blocks the editor
   * allows. `false` turns it off; a function adds or removes entries.
   */
  readonly slashMenu = input<AndesRichTextSlashMenu>(true);
  /** Pasting keeps only the text. */
  readonly pastePlainText = input(false, { transform: booleanAttribute });

  /** Replaces any of the editor's texts (a partial object is merged over the English ones). */
  readonly labels = input<Partial<AndesRichTextLabels>>({});

  // ---------------------------------------------------------------- documents and templates

  /** `text` (a field), `document` (a page canvas) or `email` (a centred email column). */
  readonly mode = input<AndesRichTextMode>('text');
  /**
   * The channel written for, as a profile or the id of a built-in or provided one. It decides
   * what the content may hold, the toolbar, the fields, the limits and the previews, and takes
   * the place of `mode`.
   */
  readonly channel = input<AndesChannelProfile | string | undefined>(undefined);
  /** The plain-text fields of the channel: a subject, a title. */
  readonly channelFields = model<Readonly<Record<string, string>>>({});
  /** Who the previews show as sending; the brand's name when unset. */
  readonly channelSender = input<string | undefined>(undefined);
  /** The id of the preview shown; the first of the profile when unset. */
  readonly channelPreview = model('');
  protected readonly channelFrames = contentChildren(AndesRichTextChannelFrame);

  private readonly appChannels = inject(ANDES_APP_CHANNEL_PROFILES, {
    optional: true,
  });
  readonly channelProfile = computed<AndesChannelProfile | undefined>(() => {
    const channel = this.channel();
    if (typeof channel !== 'string') return channel;
    const named = (profile: AndesChannelProfile) => profile.id === channel;
    return (
      [...(this.appChannels ?? [])].reverse().find(named) ??
      ANDES_CHANNEL_PROFILES.find(named)
    );
  });
  protected readonly shownMode = computed<AndesRichTextMode>(() => {
    const surface = this.channelProfile()?.surface;
    if (!surface) return this.mode();
    return ({ page: 'document', column: 'email', plain: 'text' } as const)[
      surface
    ];
  });
  /** Allows images (on by default in the document and email modes). */
  /** A list of the headings of a document beside it, which takes the reader to one. */
  readonly showOutline = input(false, { transform: booleanAttribute });

  /**
   * A mark over the preview of a document, such as a draft or a confidentiality notice, in the
   * application's own words. It is on screen only: `print()` writes the document without it.
   */
  readonly watermark = input<string | readonly string[] | undefined>(undefined);

  readonly images = input<boolean | undefined, unknown>(undefined, {
    transform: (v: unknown) =>
      v === undefined ? undefined : booleanAttribute(v),
  });
  /** Allows tables (on by default in the document and email modes). */
  readonly tables = input<boolean | undefined, unknown>(undefined, {
    transform: (v: unknown) =>
      v === undefined ? undefined : booleanAttribute(v),
  });
  /**
   * The variables a template may use (a tree of groups and fields). Setting it - even to `[]` -
   * turns the template tools on: chips, `{{` suggestions, logic blocks, checks and previews.
   */
  readonly variables = input<readonly AndesTemplateVariable[] | null>(null);
  /** The formatters the chip editor offers. */
  readonly formatters = input<readonly AndesTemplateFormatter[]>(
    ANDES_TEMPLATE_FORMATTERS,
  );
  /** Data for the previews and for chips showing values (the catalogue's samples when unset). */
  readonly previewData = input<unknown>(undefined);
  /** Chips show variable names or their sample values. */
  readonly variableDisplay = model<AndesRichTextVariableDisplay>('name');
  /** Shows the document merged with `previewData`, read only. */
  readonly preview = model(false);
  /** The email preview's width: a desktop column or a phone. */
  readonly previewDevice = model<'desktop' | 'mobile'>('desktop');
  /** The email preview in a light or dark mail client. */
  readonly previewTheme = model<'light' | 'dark'>('light');
  /** The email preview as HTML or as its plain-text alternative. */
  readonly previewFormat = model<'html' | 'text'>('html');
  /** Which widths, themes and formats the email preview offers. */
  readonly previewControls = input<AndesRichTextPreviewControls>({});
  /** The template engine (the library's own one unless set here or by `ANDES_TEMPLATE_RENDERER`). */
  readonly renderer = input<AndesTemplateRenderer | undefined>(undefined);
  /** The locale previews format dates, numbers and currencies in. */
  readonly locale = input<string | undefined>(undefined);
  /** Uploads a chosen, dropped or pasted image; without it images are embedded as data URLs. */
  readonly uploadHandler = input<AndesRichTextUploadHandler | undefined>(
    undefined,
  );
  /** The largest image file accepted, in bytes. */
  readonly imageMaxSize = input(10 * 1024 * 1024);
  /** The largest image embedded as a data URL when there is no `uploadHandler`, in bytes. */
  readonly dataUrlMaxSize = input(512 * 1024);
  /** The image types accepted. */
  readonly imageTypes = input<readonly string[]>([
    'image/png',
    'image/jpeg',
    'image/gif',
    'image/webp',
  ]);
  /** Starter documents for the template gallery. */
  readonly templates = input<readonly AndesRichTextTemplate[]>([]);
  /** Reusable pieces (signature, footer, legal text) for the "Insert block" menu. */
  readonly snippets = input<readonly AndesRichTextSnippet[]>([]);
  /** Logo, colours, fonts, button style, footer and social links. */
  readonly brand = input<AndesRichTextBrand | null>(null);
  /** The page of the document mode (size, margins, header and footer). */
  readonly page = input<AndesRichTextPage | null>(null);
  /** The email column's width in pixels. */
  readonly emailWidth = input(600);
  /** The subject shown on the email preview's inbox card. */
  readonly emailSubject = input<string | undefined>(undefined);
  /** The preview text shown after the subject (and hidden in the message). */
  readonly emailPreheader = input<string | undefined>(undefined);
  /** The sender shown on the email preview's inbox card. */
  readonly emailFrom = input<string | undefined>(undefined);

  /**
   * The header region (HTML): every printed page's header in the document mode, the logo bar
   * and "view in browser" link of the email mode. Rich content with variables and the page
   * tokens `{{ system.page }}` and `{{ system.pages }}`.
   */
  readonly header = model('');
  /** The footer region (HTML): page numbers and legal text, or the email's footer. */
  readonly footer = model('');
  /** A different header and footer on the first page (document mode, printed as text). */
  readonly differentFirstPage = input(false, { transform: booleanAttribute });
  readonly firstPageHeader = model('');
  readonly firstPageFooter = model('');
  /** Shows the header and footer regions (on by default in the document and email modes). */
  readonly showHeader = input<boolean | undefined, unknown>(undefined, {
    transform: (v: unknown) =>
      v === undefined ? undefined : booleanAttribute(v),
  });
  readonly showFooter = input<boolean | undefined, unknown>(undefined, {
    transform: (v: unknown) =>
      v === undefined ? undefined : booleanAttribute(v),
  });
  /** In the email mode, an empty header and footer start from the brand's (default on). */
  readonly brandRegions = input(true, { transform: booleanAttribute });

  readonly ariaLabel = input<string | undefined>(undefined, {
    alias: 'aria-label',
  });
  readonly ariaLabelledby = input<string | undefined>(undefined, {
    alias: 'aria-labelledby',
  });
  readonly ariaDescribedby = input<string | undefined>(undefined, {
    alias: 'aria-describedby',
  });
  readonly ariaInvalid = input(false, {
    alias: 'aria-invalid',
    transform: booleanAttribute,
  });

  /**
   * What writes the Word and PDF files, usually a call to the application's server. A download
   * is offered for each format given; the editor requests nothing itself.
   */
  readonly converters = input<AndesRichTextConverters | null>(null);

  /**
   * The saved versions of the text, which the application keeps. `null` (the default) leaves the
   * whole feature out; `[]` offers it with nothing saved yet.
   */
  readonly versions = input<readonly AndesRichTextVersion[] | null>(null);
  /** The application is still fetching `versions`. */
  readonly versionsLoading = input(false, { transform: booleanAttribute });
  /** The user asks to keep the text as a version; the application stores it. */
  readonly versionSave = output<AndesRichTextVersionSave>();
  /** A version has replaced the text. */
  readonly versionRestore = output<AndesRichTextVersion>();

  readonly focused = output<FocusEvent>();
  readonly blurred = output<FocusEvent>();
  /** Ctrl/Cmd+Enter, for a composer that sends on it. */
  readonly submitted = output<string>();
  /** The caret moved to other formatting (bold on, another block kind, in a link...). */
  readonly formatChange = output<AndesRichTextFormatState>();
  /** The variable paths the document uses (loop fields as `items[].price`), when they change. */
  readonly usedVariables = output<readonly string[]>();
  /** What is wrong with the template (unknown variables, unclosed blocks...), when it changes. */
  readonly variableIssues = output<readonly AndesTemplateIssue[]>();
  /** "Save as template" was chosen in the template gallery. */
  readonly templateSave = output<AndesRichTextTemplateSave>();
  /** A template from the gallery was applied. */
  readonly templateApplied = output<AndesRichTextTemplate>();
  /** An image was refused (type, size) or its upload failed. */
  readonly imageError = output<string>();

  // ---------------------------------------------------------------- state

  private readonly state = signal<AndesRichTextState>(createState());
  private readonly history = new AndesRichTextHistory();
  private readonly historyVersion = signal(0);
  private readonly selectionRequest = signal(0);
  private readonly cvaDisabled = signal(false);
  protected readonly hasFocus = signal(false);
  private readonly composing = signal(false);
  /** Blocks whose DOM must be built again (after the browser edited them in place). */
  private readonly revisions = signal<Readonly<Record<string, number>>>({});
  private readonly announcement = signal('');
  private readonly hintId = `andes-rich-text-hint-${nextId}`;
  protected readonly countId = `andes-rich-text-count-${nextId}`;
  private readonly surfaceId = `andes-rich-text-editor-${nextId++}`;

  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;
  private lastValue = '';
  private tabReleased = false;
  private requestFocus = false;
  private lastAnnounced = '';
  private lastFormat = '';

  /** The enclosing form field and form: id, ARIA, status, size, variant and disabled. */
  protected readonly field = injectAndesFieldBinding();

  readonly linkOpen = signal(false);
  protected readonly bubbleAt = signal<{ left: number; top: number } | null>(
    null,
  );
  private readonly bubbleHot = signal(false);

  /** The texts in effect: the English ones with `labels` merged over them. */
  readonly labelStrings = computed<AndesRichTextLabels>(() => ({
    ...ANDES_RICH_TEXT_LABELS,
    ...this.labels(),
  }));
  protected readonly resolvedLabels = this.labelStrings;

  readonly resolvedSize = computed<AndesRichTextEditorSize>(
    () => this.size() ?? this.field.size() ?? 'md',
  );
  readonly resolvedVariant = computed<AndesRichTextEditorVariant>(() => {
    const variant = this.variant() ?? this.field.variant();
    return variant === 'filled' || variant === 'borderless'
      ? variant
      : 'outlined';
  });
  readonly resolvedStatus = computed<AndesRichTextEditorStatus | undefined>(
    () => this.status() ?? this.field.status(),
  );
  protected readonly controlId = computed(
    () => this.id() ?? this.field.id() ?? this.surfaceId,
  );
  protected readonly labelledBy = computed(
    () =>
      this.ariaLabelledby() ??
      (this.ariaLabel() ? undefined : this.field.labelledBy()),
  );
  protected readonly isRequired = computed(
    () => this.required() || this.field.required(),
  );
  readonly isDisabled = computed(
    () => this.disabled() || this.cvaDisabled() || this.field.disabled(),
  );
  /** The document can be changed. */
  readonly editable = computed(() => !this.isDisabled() && !this.readonly());

  readonly policy = computed<AndesRichTextPolicy>(() => {
    const blocks = this.blocks();
    return andesChannelPolicy(this.channelProfile()?.content, {
      marks: this.marks(),
      headingLevels: ([1, 2, 3] as const).filter((level) =>
        blocks.includes(`h${level}` as AndesRichTextBlockKey),
      ),
      quote: blocks.includes('quote'),
      bullet: blocks.includes('bullet'),
      ordered: blocks.includes('ordered'),
      task: blocks.includes('task'),
      code: blocks.includes('code'),
      divider: blocks.includes('divider'),
      links: this.links(),
      images: this.imagesOn(),
      tables: this.tablesOn(),
      variables: this.variables() !== null,
      layout:
        this.shownMode() !== 'text' ||
        this.brand() !== null ||
        this.variables() !== null,
      colors: true,
      fontSize: true,
      align: true,
    });
  });

  protected readonly imagesOn = computed(
    () => this.images() ?? this.shownMode() !== 'text',
  );
  protected readonly tablesOn = computed(
    () => this.tables() ?? this.shownMode() !== 'text',
  );
  readonly variablesEnabled = computed(() => this.variables() !== null);

  // The document, for the template: the edited blocks, or the merged ones while previewing.
  protected readonly documentBlocks = computed(() =>
    this.previewLocked() ? this.mergedBlocks() : this.state().blocks,
  );
  readonly isEmpty = computed(() => isDocumentEmpty(this.state().blocks));
  protected readonly showPlaceholder = computed(
    () => this.isEmpty() && !!this.placeholder() && !this.composing(),
  );

  protected readonly groups = computed<RenderGroup[]>(() => {
    const blocks = this.documentBlocks();
    return this.buildGroups(
      blocks,
      this.revisions(),
      logicDepths(blocks),
      true,
    );
  });

  /** The blocks as render groups: lists, quotes, tables, columns rows and single blocks. */
  private buildGroups(
    blocks: readonly AndesRichTextBlock[],
    revisions: Readonly<Record<string, number>>,
    depths: Map<string, number>,
    top: boolean,
  ): RenderGroup[] {
    const out: RenderGroup[] = [];
    const counters: number[] = [];
    for (let index = 0; index < blocks.length; index++) {
      const block = present(blocks[index]);
      const last = out[out.length - 1];
      const key = `${block.id}:${revisions[block.id] ?? 0}`;
      const logic = depths.get(block.id) ?? 0;
      if (top && block.region) {
        const region = block.region;
        let end = index;
        while (
          end < blocks.length &&
          present(blocks[end]).region?.id === region.id
        )
          end += 1;
        const row = blocks.slice(index, end);
        out.push({
          key: `region:${region.id}`,
          kind: 'columns',
          ordered: false,
          blocks: row,
          items: [],
          logic,
          region,
          columns: Array.from({ length: region.cols }, (_, c) =>
            this.buildGroups(
              row.filter((b) => b.region?.col === c),
              revisions,
              depths,
              false,
            ),
          ),
        });
        index = end - 1;
        counters.length = 0;
        continue;
      }
      if (block.type === 'table-cell' && block.cell) {
        const table = block.cell.table;
        let end = index;
        while (
          end < blocks.length &&
          present(blocks[end]).cell?.table === table
        ) {
          end += 1;
        }
        const cells = blocks.slice(index, end);
        // A row that holds only covered places is still a row of the table.
        const rows = tableGrid(cells).map((row, r) => ({
          key: `${table}:${r}`,
          each: row.find((cell) => cell?.cell?.each)?.cell?.each ?? null,
          cells: row.flatMap((cell) =>
            cell
              ? [
                  {
                    block: cell,
                    marker: '',
                    key: `${cell.id}:${revisions[cell.id] ?? 0}`,
                  },
                ]
              : [],
          ),
        }));
        const widths = tableWidths(cells).map((width) => width ?? null);
        out.push({
          key: `table:${table}`,
          kind: 'table',
          ordered: false,
          blocks: cells,
          items: [],
          logic,
          rows,
          widths,
          cols: tableSize(cells).cols,
        });
        index = end - 1;
        counters.length = 0;
        continue;
      }
      if (block.type === 'list-item') {
        const depth = block.depth ?? 0;
        counters.length = depth + 1;
        let marker: string;
        if (block.list === 'ordered') {
          counters[depth] = (counters[depth] ?? 0) + 1;
          marker = orderedMarker(depth, counters[depth]);
        } else {
          counters[depth] = 0;
          marker =
            block.list === 'task'
              ? ''
              : present(BULLETS[depth % BULLETS.length]);
        }
        const item: RenderItem = { block, marker, key };
        if (last?.kind === 'list' && last.logic === logic) {
          out[out.length - 1] = {
            ...last,
            blocks: [...last.blocks, block],
            items: [...last.items, item],
          };
        } else {
          out.push({
            key,
            kind: 'list',
            ordered: block.list === 'ordered',
            blocks: [block],
            items: [item],
            logic,
          });
        }
        continue;
      }
      counters.length = 0;
      const item: RenderItem = { block, marker: '', key };
      if (
        block.type === 'quote' &&
        last?.kind === 'quote' &&
        last.logic === logic
      ) {
        out[out.length - 1] = {
          ...last,
          blocks: [...last.blocks, block],
          items: [...last.items, item],
        };
      } else {
        out.push({
          key,
          kind: block.type === 'quote' ? 'quote' : 'single',
          ordered: false,
          blocks: [block],
          items: [item],
          logic,
        });
      }
    }
    return out;
  }

  readonly activeMarks = computed(() => activeMarksOf(this.state()));
  readonly blockKey = computed(() => currentBlockKey(this.state()));
  readonly canUndo = computed(
    () => (this.historyVersion(), this.history.canUndo),
  );
  readonly canRedo = computed(
    () => (this.historyVersion(), this.history.canRedo),
  );
  readonly canIndent = computed(() => canIndent(this.state()));
  readonly fontSize = computed(() => fontSizeAt(this.state()));
  readonly link = computed(() => linkAtSelection(this.state()));
  protected readonly selectionCollapsed = computed(() =>
    isCollapsed(this.state().selection),
  );

  // Counter.
  private readonly plainContent = computed(() =>
    plainText(this.documentBlocks()),
  );
  /** The message the channel would send, merged with the preview data. */
  private readonly channelDraft = computed(() => {
    const profile = this.channelProfile();
    if (!profile) return undefined;
    return andesChannelWrite(
      profile,
      { ...this.channelFields(), body: this.templateSource() },
      {
        data: this.sampleData(),
        renderer: this.engine(),
        locale: this.locale(),
      },
    );
  });
  private readonly bodyMeasures = computed(
    () => this.channelDraft()?.measures['body'] ?? [],
  );
  protected readonly counterOn = computed(
    () => this.showCount() || this.bodyMeasures().length > 0,
  );
  protected readonly channelFieldViews = computed(() =>
    (this.channelProfile()?.fields ?? []).map((field) => {
      const measures = this.channelDraft()?.measures[field.key] ?? [];
      return {
        ...field,
        value: this.channelFields()[field.key] ?? '',
        count: measures.map((m) => `${m.count}/${m.max}`).join(' · '),
        over: measures.some((m) => m.over),
        invalid: measures.some((m) => m.over && m.severity === 'error'),
      };
    }),
  );
  readonly characterCount = computed(() => {
    const strategy = this.countStrategy();
    const text = this.plainContent();
    return strategy ? strategy(text) : text.length;
  });
  protected readonly countLimit = computed(
    () => this.countMax() ?? this.maxLength(),
  );
  protected readonly countExceeded = computed(() => {
    if (this.bodyMeasures().some((measure) => measure.over)) return true;
    const limit = this.countLimit();
    return limit !== undefined && this.characterCount() > limit;
  });
  private readonly channelCount = computed(() => {
    const body = this.channelDraft()?.fields['body'] ?? '';
    const measures = this.bodyMeasures();
    // A size limit beside a length limit reads as the same figure twice: it is only news once
    // it is broken.
    return measures
      .filter(
        (measure) =>
          measure.unit !== 'bytes' || measure.over || measures.length === 1,
      )
      .map((measure) =>
        measure.segments
          ? this.resolvedLabels()
              .smsCount.replace('{count}', String([...body].length))
              .replace('{segments}', String(measure.segments.segments))
              .replace('{encoding}', measure.segments.encoding)
          : `${measure.count}/${measure.max}`,
      )
      .join(' · ');
  });
  protected readonly countText = computed(() => {
    if (this.bodyMeasures().length > 0 && !this.countFormatter()) {
      return this.channelCount();
    }
    const info: AndesRichTextCountInfo = {
      value: this.plainContent(),
      count: this.characterCount(),
      maxLength: this.countLimit(),
    };
    const formatter = this.countFormatter();
    if (formatter) {
      return formatter(info);
    }
    return info.maxLength !== undefined
      ? `${info.count}/${info.maxLength}`
      : `${info.count}`;
  });
  protected readonly countLabel = computed(() => {
    if (this.bodyMeasures().length > 0) return this.channelCount();
    const max = this.countLimit();
    return this.resolvedLabels()
      .count.replace('{count}', String(this.characterCount()))
      .replace('{max}', max === undefined ? '∞' : String(max));
  });

  protected readonly isInvalid = computed(
    () =>
      this.ariaInvalid() ||
      this.resolvedStatus() === 'error' ||
      // A channel's warning limit only shows; its error limit marks the field.
      (this.channelProfile()
        ? this.bodyMeasures().some((m) => m.over && m.severity === 'error')
        : this.countExceeded()),
  );

  protected readonly describedBy = computed(() =>
    andesIdRefs(
      this.ariaDescribedby(),
      this.field.describedBy(),
      this.editable() ? this.hintId : undefined,
      this.counterOn() ? this.countId : undefined,
    ),
  );

  // Search and replace.
  readonly findSession = new AndesRichTextFindSession(
    computed(() => this.documentBlocks()),
  );
  readonly canReplace = computed(
    () => this.editable() && !this.previewLocked(),
  );
  private readonly findBar = viewChild(AndesRichTextFindBar);
  private readonly highlighter = new AndesRichTextHighlighter();
  /** The current match last scrolled to, so typing elsewhere does not pull the page back. */
  private revealed = '';

  // Toolbar.
  protected readonly toolbarItems = computed<
    readonly AndesRichTextToolbarItem[]
  >(() => {
    const items = this.barItems();
    // A list the application spelled out is left as it is.
    const own = Array.isArray(this.toolbar()) || items.length === 0;
    if (own) return items;
    const offered = this.downloadFormats();
    const downloads: AndesRichTextToolbarItem[] = [];
    if (offered.includes('docx')) downloads.push('downloadWord');
    if (offered.includes('pdf')) downloads.push('downloadPdf');
    const extra: AndesRichTextToolbarItem[] = [
      ...(this.versions() === null ? [] : (['versions'] as const)),
      ...downloads,
    ];
    return extra.length === 0 ? items : [...items, ...extra];
  });
  private readonly barItems = computed<readonly AndesRichTextToolbarItem[]>(
    () => {
      const toolbar = this.toolbar();
      if (toolbar === false) {
        return [];
      }
      if (Array.isArray(toolbar)) {
        return toolbar;
      }
      const channelToolbar = this.channelProfile()?.toolbar;
      if (channelToolbar !== undefined) {
        return channelToolbar || [];
      }
      if (this.shownMode() === 'document') {
        return ANDES_RICH_TEXT_DOCUMENT_TOOLBAR;
      }
      if (this.shownMode() === 'email') {
        return ANDES_RICH_TEXT_EMAIL_TOOLBAR;
      }
      const base = this.compact()
        ? ANDES_RICH_TEXT_COMPACT_TOOLBAR
        : ANDES_RICH_TEXT_DEFAULT_TOOLBAR;
      const extra: AndesRichTextToolbarItem[] = [];
      if (this.images()) extra.push(...TEXT_TOOLBAR_EXTRAS.image);
      if (this.tables()) extra.push(...TEXT_TOOLBAR_EXTRAS.table);
      if (this.variablesEnabled()) extra.push(...TEXT_TOOLBAR_EXTRAS.variables);
      if (this.templates().length > 0) extra.push('templates');
      if (this.snippets().length > 0) extra.push('snippets');
      if (this.variablesEnabled()) extra.push('preview');
      const items = extra.length > 0 ? [...base, 'separator', ...extra] : base;
      if (this.fontSizes().length === 0) return items;
      // Beside the block style, so a narrow bar folds it away last among the text controls.
      const after = items.indexOf('blockType') + 1;
      return [...items.slice(0, after), 'fontSize', ...items.slice(after)];
    },
  );
  protected readonly bubbleItems = computed<
    readonly AndesRichTextToolbarItem[]
  >(() => {
    const bubble = this.bubbleToolbar();
    if (bubble === false) {
      return [];
    }
    return Array.isArray(bubble) ? bubble : ANDES_RICH_TEXT_BUBBLE_TOOLBAR;
  });
  protected readonly toolbarSizeResolved = computed(() =>
    this.compact() ? 'sm' : this.toolbarSize(),
  );
  protected readonly hasLinkTool = computed(
    () => this.toolbarItems().includes('link') && this.policy().links,
  );
  protected readonly bubbleVisible = computed(
    () =>
      this.bubbleItems().length > 0 &&
      this.editable() &&
      !this.selectionCollapsed() &&
      this.bubbleAt() !== null &&
      (this.hasFocus() || this.bubbleHot()),
  );

  /**
   * The height goes on whatever scrolls. A sheet of the document mode grows with its text, so
   * there the limit is on the backdrop around it: written on the sheet, the text would run out
   * of it and over the footer.
   */
  private readonly paged = computed(() => this.shownMode() === 'document');
  protected readonly surfaceStyle = computed(() => {
    const height = this.paged() ? undefined : this.height();
    return {
      minHeight: numberOrString(height ?? this.minHeight()),
      maxHeight: numberOrString(
        this.paged() ? undefined : (height ?? this.maxHeight()),
      ),
      height: numberOrString(height),
    };
  });
  protected readonly bodyStyle = computed(() => {
    if (!this.paged()) return { maxHeight: null, height: null };
    return {
      maxHeight: numberOrString(this.height() ?? this.maxHeight()),
      height: numberOrString(this.height()),
    };
  });

  // ---------------------------------------------------------------- template, images, layout

  private readonly injectedRenderer = inject(ANDES_TEMPLATE_RENDERER, {
    optional: true,
  });
  /** The renderer in effect. */
  readonly engine = computed<AndesTemplateRenderer>(
    () =>
      this.renderer() ?? this.injectedRenderer ?? andesTemplateEngineRenderer,
  );
  readonly variableCatalogue = computed<readonly AndesTemplateVariableEntry[]>(
    () =>
      andesTemplateFlatten([
        ...(this.variables() ?? []),
        ANDES_TEMPLATE_SYSTEM_VARIABLES,
      ]),
  );

  protected readonly headerOn = computed(
    () => this.showHeader() ?? this.shownMode() !== 'text',
  );
  protected readonly footerOn = computed(
    () => this.showFooter() ?? this.shownMode() !== 'text',
  );

  private regionBlocks(html: string): AndesRichTextBlock[] {
    return html.trim() === ''
      ? []
      : applyPolicy(andesRichTextFromHtml(html), this.policy());
  }
  private readonly catalogueByPath = computed(
    () => new Map(this.variableCatalogue().map((entry) => [entry.path, entry])),
  );
  readonly formatterList = computed(() => this.formatters());
  readonly variableDisplayMode = computed(() => this.variableDisplay());
  readonly previewOn = computed(() => this.preview());
  /** A preview of what is sent, which sits beside the text instead of taking its place. */
  protected readonly splitPreview = computed(
    () =>
      this.previewOn() &&
      (!!this.framedPreview() || this.shownMode() === 'email'),
  );
  /** The writing area itself shows the preview, so nothing in it can be changed. */
  readonly previewLocked = computed(
    () => this.previewOn() && !this.splitPreview(),
  );
  readonly alignment = computed<AndesRichTextAlign>(() =>
    alignAt(this.state()),
  );
  readonly brandValue = computed(() => this.brand());
  readonly templateList = computed(() => this.templates());
  readonly snippetList = computed(() => this.snippets());
  readonly pinnedTools = computed(() => this.toolbarPinned());
  readonly templatesOpen = signal(false);
  readonly variablePopupOpen = signal(false);

  /** The data previews and value chips use. */
  readonly sampleData = computed<unknown>(() => {
    const given = this.previewData();
    if (given !== undefined && given !== null) {
      return given;
    }
    const tree = this.variables() ?? [];
    const fromEngine = this.engine().sampleData?.(tree) ?? {};
    return {
      ...fromEngine,
      ...andesTemplateSampleData(tree),
      system: {
        ...andesSystemVariables({
          locale: this.locale() ?? 'en',
          recipientEmail: 'recipient@example.com',
          viewInBrowserUrl: 'https://example.com/view',
          unsubscribeUrl: 'https://example.com/unsubscribe',
          preferencesUrl: 'https://example.com/preferences',
        }),
        page: 1,
        pages: 1,
      },
    };
  });

  /** The colours of the colour menus: the brand's first, then a calm default set. */
  readonly swatches = computed(() => {
    const brand = this.brand();
    const out: { color: string; label: string; brand: boolean }[] = [];
    const add = (
      value: string | undefined,
      label: string,
      isBrand: boolean,
    ) => {
      const color = andesRichTextSanitizeColor(value);
      if (color && !out.some((s) => s.color === color))
        out.push({ color, label, brand: isBrand });
    };
    const colors = brand?.colors;
    add(colors?.primary, 'Primary', true);
    add(colors?.secondary, 'Secondary', true);
    add(colors?.text, 'Text', true);
    add(colors?.muted, 'Muted', true);
    add(colors?.link, 'Link', true);
    (colors?.palette ?? []).forEach((color, i) =>
      add(color, `Brand ${i + 1}`, true),
    );
    DEFAULT_SWATCHES.forEach((swatch) =>
      add(swatch.color, swatch.label, false),
    );
    return out;
  });

  /** The brand as CSS custom properties on the editor (and literal values in the exports). */
  protected readonly brandStyle = computed<Record<string, string>>(() => {
    const brand = this.brand();
    if (!brand) return {};
    const t = andesRichTextBrandTokens(brand);
    return {
      '--andes-rte-brand-primary': t.primary,
      '--andes-rte-brand-text': t.text,
      '--andes-rte-brand-muted': t.muted,
      '--andes-rte-brand-link': t.link,
      '--andes-rte-brand-background': t.background,
      '--andes-rte-brand-canvas': t.canvas,
      '--andes-rte-brand-font': t.bodyFont,
      '--andes-rte-brand-heading-font': t.headingFont,
      '--andes-rte-button-background': t.buttonBackground,
      '--andes-rte-button-color': t.buttonColor,
      '--andes-rte-button-radius': `${t.buttonRadius}px`,
    };
  });

  /** The sheet of the document mode, in millimetres. */
  protected readonly pageStyle = computed<Record<string, string>>(() => {
    if (this.shownMode() === 'email') {
      return {
        '--andes-rte-email-width': `${Math.max(320, Math.min(this.emailWidth(), 1200))}px`,
      };
    }
    if (this.shownMode() !== 'document') return {};
    const size = andesRichTextPageSize(this.page());
    const m = andesRichTextPageMargins(this.page());
    return {
      '--andes-rte-page-width': `${size.width}mm`,
      '--andes-rte-page-height': `${size.height}mm`,
      '--andes-rte-page-margin': `${m.top}mm ${m.right}mm ${m.bottom}mm ${m.left}mm`,
      '--andes-rte-page-margin-top': `${m.top}mm`,
      '--andes-rte-page-margin-inline': `${m.left}mm ${m.right}mm`,
      '--andes-rte-region-padding': `0.5rem ${m.right}mm 0.5rem ${m.left}mm`,
    };
  });
  protected readonly pageHeader = computed(() => this.page()?.header ?? '');
  protected readonly pageFooter = computed(() =>
    (this.page()?.footer ?? '')
      .split('{page}')
      .join('1')
      .split('{pages}')
      .join('1'),
  );

  /** The template the engine merges: the stored HTML (tokens as text, logic as comments). */
  readonly templateSource = computed(() =>
    andesRichTextToHtml(this.state().blocks, {
      newTabLinks: this.newTabLinks(),
    }),
  );

  /** The document merged with the preview data, read back into blocks (so it is sanitised). */
  protected readonly mergedBlocks = computed(() => {
    let html: string;
    try {
      html = this.engine().render(this.templateSource(), this.sampleData(), {
        escape: 'html',
        locale: this.locale(),
      });
    } catch {
      html = this.templateSource();
    }
    return applyPolicy(andesRichTextFromHtml(html), {
      ...this.policy(),
      variables: false,
    });
  });

  /** The email preview: the merged message as email-safe HTML, or its plain text. */
  protected readonly emailPreview = computed(() => {
    if (!this.previewOn() || this.shownMode() !== 'email') return '';
    if (this.shownFormat() === 'text') return '';
    return this.getHtml({
      emailSafe: true,
      data: this.sampleData(),
      title: this.shownSubject(),
      preheader: this.shownPreheader(),
      darkMode: this.shownTheme() === 'dark',
    }).replace(
      '</head>',
      this.shownTheme() === 'dark'
        ? `<style>${andesRichTextEmailDarkRules()}</style></head>`
        : '</head>',
    );
  });
  protected readonly emailPreviewText = computed(() =>
    this.previewOn() &&
    this.shownMode() === 'email' &&
    this.shownFormat() === 'text'
      ? this.getPlainText(this.sampleData())
      : '',
  );
  private readonly shownSubject = computed(
    () => this.emailSubject() ?? this.channelFields()['subject'],
  );
  private readonly shownPreheader = computed(
    () => this.emailPreheader() ?? this.channelFields()['preheader'],
  );
  protected readonly senderName = computed(
    () => this.emailFrom() ?? this.channelSender() ?? this.brand()?.name,
  );
  protected readonly channelPreviews = computed(
    () => this.channelProfile()?.previews ?? [],
  );
  protected readonly shownChannelPreview = computed(
    () =>
      this.channelPreviews().find((p) => p.id === this.channelPreview()) ??
      this.channelPreviews()[0],
  );
  protected readonly channelPreviewOptions = computed(() =>
    this.channelPreviews().map((p) => ({ value: p.id, label: p.label })),
  );
  /** The preview drawn from the message, in place of the page or the inbox. */
  protected readonly framedPreview = computed(() => {
    const preview = this.shownChannelPreview();
    return this.previewOn() &&
      preview &&
      preview.frame !== 'page' &&
      preview.frame !== 'email'
      ? preview
      : undefined;
  });
  protected readonly framedMessage = computed(() => this.channelDraft());

  /**
   * The message of the `channel`, ready for the application to send; `undefined` without one.
   * Nothing is sent from here.
   */
  channelMessage(data?: unknown): AndesChannelMessage | undefined {
    const profile = this.channelProfile();
    if (!profile) return undefined;
    return andesChannelWrite(
      profile,
      { ...this.channelFields(), body: this.templateSource() },
      { data, renderer: this.engine(), locale: this.locale() },
    );
  }

  protected setChannelField(key: string, value: string): void {
    this.channelFields.set({ ...this.channelFields(), [key]: value });
  }

  protected chooseChannelPreview(value: unknown): void {
    if (typeof value === 'string') this.channelPreview.set(value);
  }

  protected readonly mergedPreheader = computed(() => {
    const text = this.shownPreheader() ?? '';
    return text ? this.mergeText(text) : '';
  });
  protected readonly mergedSubject = computed(() => {
    const text = this.shownSubject() ?? '';
    return text ? this.mergeText(text) : '';
  });

  /** Variables used and problems found, from the editor's checks and the engine's. */
  readonly usage = computed(() => {
    if (!this.variablesEnabled()) {
      return {
        variables: [] as readonly string[],
        issues: [] as readonly AndesTemplateIssue[],
      };
    }
    const tree = this.variables() ?? [];
    const own = andesTemplateCheck(
      this.state().blocks,
      tree.length > 0 ? tree : null,
      this.formatters(),
      { ...ANDES_TEMPLATE_CHECK_LABELS },
    );
    const engine = this.engine();
    let variables: readonly string[] = own.variables;
    const issues: AndesTemplateIssue[] = [...own.issues];
    try {
      variables = engine.variables?.(this.templateSource()) ?? own.variables;
      const handled = new Set<string>([
        'unknown-variable',
        'unclosed-block',
        'unexpected-block',
        'unknown-formatter',
        'missing-variable',
        'required-variable',
      ]);
      for (const issue of engine.validate?.(this.templateSource(), tree) ??
        []) {
        if (
          handled.has(issue.kind) ||
          (tree.length === 0 && issue.kind.startsWith('unknown'))
        )
          continue;
        issues.push({
          ...issue,
          kind: issue.kind as AndesTemplateIssue['kind'],
          blockId: '',
        });
      }
    } catch {
      // A template the engine cannot read: the editor's own checks still apply.
    }
    return { variables, issues };
  });
  readonly issueList = computed(() => this.usage().issues);
  /** `blockId|path` of every chip with an error, and of every one with a warning. */
  private readonly chipStates = computed(() => {
    const errors = new Set<string>();
    const warnings = new Set<string>();
    for (const issue of this.issueList()) {
      if (!issue.path) continue;
      (issue.severity === 'error' ? errors : warnings).add(
        `${issue.blockId}|${issue.path}`,
      );
    }
    return { errors, warnings };
  });

  // The "/" menu: open where `slashAt` points, under the caret.
  private readonly slashOpen = signal(false);
  protected readonly slashAt = signal<{ left: number; top: number } | null>(
    null,
  );
  protected readonly slashEntries = computed(() => {
    const setting = this.slashMenu();
    if (setting === false) return [];
    const own = andesRichTextSlashEntries(
      this.policy(),
      this.toolbarItems(),
      this.resolvedLabels(),
    );
    return typeof setting === 'function' ? setting(own) : own;
  });

  // The `{{` suggestions.
  protected readonly suggest = signal<{
    index: number;
    from: number;
    query: string;
  } | null>(null);
  protected readonly suggestAt = signal<{ left: number; top: number } | null>(
    null,
  );
  private readonly formattingBar =
    viewChild<AndesRichTextToolbar>('formattingBar');
  private readonly selectionBar =
    viewChild<AndesRichTextToolbar>('selectionBar');
  private readonly suggestList =
    viewChild<AndesRichTextVariableList>('suggestList');

  // The chip and logic forms.
  readonly formOpen = signal(false);
  protected readonly formKind = signal<'variable' | 'logic'>('variable');
  protected readonly formAt = signal<{ left: number; top: number }>({
    left: 0,
    top: 0,
  });
  private readonly editingAtomState = signal<{
    blockId: string;
    offset: number;
    atom: AndesRichTextAtom;
  } | null>(null);
  private readonly editingMarkerState = signal<{
    id: string;
    marker: AndesRichTextTemplateMarker;
  } | null>(null);
  readonly editingAtom = this.editingAtomState.asReadonly();
  readonly editingMarker = this.editingMarkerState.asReadonly();

  // Objects, tables, uploads.
  readonly selectedObject = computed<AndesRichTextBlock | null>(() => {
    if (this.previewLocked()) return null;
    const state = this.state();
    if (!isCollapsed(state.selection)) return null;
    const block = state.blocks[state.selection.focus.index];
    return block && !isTextBlock(block) && block.type !== 'template'
      ? block
      : null;
  });
  protected readonly inTable = computed(
    () =>
      !this.previewLocked() &&
      isCell(this.state().blocks[this.state().selection.focus.index]),
  );
  /** The cells selected as a block, which the table marks. */
  protected readonly selectedCellIds = computed<ReadonlySet<string>>(
    () => new Set(this.previewLocked() ? [] : selectedCells(this.state())?.ids),
  );
  /** The editor has had the focus once: from then on the object and table bars show. */
  protected readonly touched = signal(false);
  protected readonly objectBarAt = signal<AndesRichTextFloatingPlace | null>(
    null,
  );
  private readonly objectBarBox =
    viewChild<ElementRef<HTMLElement>>('objectBarBox');
  private readonly bubbleBox = viewChild<ElementRef<HTMLElement>>('bubbleBox');
  private bubbleRange: Range | null = null;
  protected readonly bubblePlace = signal({ left: 0, top: 0 });
  private objectTarget: Element | null = null;
  protected readonly resizing = signal<{ id: string; width: number } | null>(
    null,
  );
  readonly uploads = signal<readonly AndesRichTextUpload[]>([]);
  private readonly uploadControllers = new Map<string, AbortController>();
  private uploadCount = 0;
  private readonly picker = viewChild<AndesUpload>('picker');
  protected readonly onPhone = injectAndesRichTextNarrow();
  private replacing: string | undefined;
  private readonly objectBar = viewChild(AndesRichTextObjectBar);
  private readonly objectMenu = viewChild<AndesContextMenu>('objectMenu');
  /** A context menu waiting for the bar of the object it was asked over. */
  private readonly menuRequest = signal<{
    readonly x: number;
    readonly y: number;
    readonly source: 'context-menu' | 'keyboard';
    readonly variable?: AndesRichTextObjectActions;
  } | null>(null);
  protected readonly templateQuery = signal('');
  protected readonly templateCategory = signal<string>('');
  protected readonly templateName = signal('');
  protected readonly templateCategories = computed(() => {
    const all = [
      ...new Set(
        this.templates()
          .map((t) => t.category)
          .filter((c): c is string => !!c),
      ),
    ];
    return [
      { value: '', label: this.resolvedLabels().templatesAll },
      ...all.map((c) => ({ value: c, label: c })),
    ];
  });
  protected readonly visibleTemplates = computed(() => {
    const query = this.templateQuery().trim().toLowerCase();
    const category = this.templateCategory();
    return this.templates().filter(
      (t) =>
        (!category || t.category === category) &&
        (!query ||
          t.name.toLowerCase().includes(query) ||
          (t.description ?? '').toLowerCase().includes(query) ||
          (t.category ?? '').toLowerCase().includes(query)),
    );
  });
  protected readonly printHtml = signal<string | null>(null);
  private readonly printFrame =
    viewChild<ElementRef<HTMLIFrameElement>>('printFrame');
  private readonly emailFrame =
    viewChild<ElementRef<HTMLIFrameElement>>('emailFrame');

  constructor() {
    // A converted file is saved by following a link that exists only for that.
    afterRenderEffect(() => {
      const anchor = this.saveLink()?.nativeElement.querySelector('a');
      if (!anchor) return;
      anchor.click();
      untracked(() => this.savingFile.set(null));
    });
    this.destroyRef.onDestroy(() => {
      this.downloads.destroy();
      for (const timer of this.pending) {
        clearTimeout(timer);
      }
    });
    // The value was set from outside (a binding or a form): load it, unless it is what the
    // editor itself just wrote.
    effect(() => {
      const value = this.value();
      this.format();
      untracked(() => {
        if (value !== this.lastValue) {
          this.load(value);
        }
      });
    });

    // The policy narrowed: cut the document down to it.
    effect(() => {
      const policy = this.policy();
      untracked(() => {
        const state = this.state();
        const cleaned = applyPolicy(state.blocks, policy);
        if (JSON.stringify(cleaned) !== JSON.stringify(state.blocks)) {
          this.state.set({ ...state, blocks: cleaned });
        }
      });
    });

    // Marks the search matches once the DOM shows the text they were found in.
    this.destroyRef.onDestroy(() => this.highlighter.clear());
    afterRenderEffect(() => {
      const matches = this.findSession.matches();
      const current = this.findSession.current();
      // Either of these builds the writing area again, with new text nodes.
      this.revisions();
      this.splitPreview();
      untracked(() => this.paintMatches(matches, current));
    });

    // Put the browser's selection where the model says, after the DOM shows the new text.
    afterRenderEffect(() => {
      this.selectionRequest();
      untracked(() => {
        this.writeSelection();
        this.revealSelection();
      });
    });

    // Tell listeners when the caret lands in other formatting.
    effect(() => {
      const format: AndesRichTextFormatState = {
        marks: this.activeMarks(),
        block: this.blockKey(),
        link: this.link()?.href ?? null,
      };
      const key = JSON.stringify(format);
      untracked(() => {
        if (key !== this.lastFormat) {
          this.lastFormat = key;
          this.formatChange.emit(format);
        }
      });
    });

    // The email mode starts an empty header and footer from the brand.
    effect(() => {
      const email = this.shownMode() === 'email' && this.brandRegions();
      const brand = this.brand();
      const header = this.headerOn();
      const footer = this.footerOn();
      untracked(() => {
        if (!email) return;
        const labels = this.resolvedLabels();
        if (header && this.header() === '') {
          this.header.set(andesRichTextBrandHeaderHtml(brand, labels));
        }
        if (footer && this.footer() === '') {
          this.footer.set(andesRichTextBrandFooterHtml(brand, labels));
        }
      });
    });

    // Tell the host which variables are used and what is wrong, when that changes.
    let lastUsage = '';
    effect(() => {
      const usage = this.usage();
      const key = JSON.stringify(usage);
      untracked(() => {
        if (key !== lastUsage && this.variablesEnabled()) {
          lastUsage = key;
          this.usedVariables.emit(usage.variables);
          this.variableIssues.emit(usage.issues);
        }
      });
    });

    // Opens the context menu once the object it was asked over has its bar.
    afterRenderEffect(() => {
      const request = this.menuRequest();
      const bar = this.objectBar();
      const menu = this.objectMenu();
      if (!request || !menu) return;
      const actions = request.variable ?? bar?.actions();
      if (!actions) return;
      untracked(() => {
        this.menuRequest.set(null);
        menu.openAt(request.x, request.y, {
          source: request.source,
          context: actions,
        });
      });
    });

    // Place the floating parts (object bar, suggestions) and fill the preview frames.
    afterRenderEffect(() => {
      const object = this.selectedObject();
      const table = this.inTable() || !!this.regionInfo();
      this.state();
      const suggest = this.suggest();
      const slash = this.slashOpen();
      const email = this.emailPreview();
      const frame = this.emailFrame()?.nativeElement;
      const print = this.printHtml();
      // The bar is measured once it exists.
      this.objectBarBox();
      this.bubbleBox();
      untracked(() => {
        if (this.bubbleAt()) this.positionBubble();
        this.placeObjectBar(object, table);
        if (suggest) this.placeAtCaret(this.suggestAt);
        if (slash && !this.slashAt()) this.placeAtCaret(this.slashAt);
        // The value was written from outside, or the editor locked: the "/" is gone.
        if (
          slash &&
          (!andesRichTextSlashAtCaret(this.state()) || !this.editable())
        )
          this.closeSlash();
        if (frame && frame.srcdoc !== email) frame.srcdoc = email;
        const printFrame = this.printFrame()?.nativeElement;
        if (printFrame && print !== null && printFrame.srcdoc !== print)
          printFrame.srcdoc = print;
      });
    });

    afterNextRender(() => {
      const doc = this.host.nativeElement.ownerDocument;
      const onSelection = () => this.onDocumentSelectionChange();
      doc.addEventListener('selectionchange', onSelection);
      this.destroyRef.onDestroy(() =>
        doc.removeEventListener('selectionchange', onSelection),
      );
      // The object moves with any scroll around it, and with the size of the window.
      const follow = () => {
        if (this.objectBarAt()) this.positionObjectBar();
        if (this.bubbleAt()) this.positionBubble();
      };
      doc.addEventListener('scroll', follow, true);
      doc.defaultView?.addEventListener('resize', follow);
      this.destroyRef.onDestroy(() => {
        doc.removeEventListener('scroll', follow, true);
        doc.defaultView?.removeEventListener('resize', follow);
      });
      if (isDevMode() && !this.ariaLabel() && !this.labelledBy()) {
        console.warn(
          '<andes-rich-text-editor> has no accessible name: set aria-label, aria-labelledby or place it in an <andes-form-field> with a label.',
        );
      }
      if (this.autoFocus()) {
        this.focus({ cursor: 'end' });
      }
    });
  }

  // ---------------------------------------------------------------- public API

  /** Focuses the writing area, optionally placing the caret at the start or end, or selecting all. */
  focus(options?: AndesRichTextFocusOptions): void {
    if (this.isDisabled()) {
      return;
    }
    this.requestFocus = true;
    const state = this.state();
    if (options?.cursor === 'start') {
      this.state.set({ ...state, selection: caret(0, 0) });
    } else if (options?.cursor === 'end') {
      this.state.set({ ...state, selection: endOfDocument(state.blocks) });
    } else if (options?.cursor === 'all') {
      this.state.set(selectAll(state));
    }
    this.surfaceRef().nativeElement.focus({
      preventScroll: options?.preventScroll ?? false,
    });
    this.writeSelection();
    this.requestFocus = false;
  }

  blur(): void {
    this.surfaceRef().nativeElement.blur();
  }

  /** Empties the document (one undo step). */
  clear(): void {
    if (!this.editable()) {
      return;
    }
    this.commit(setBlocks([paragraph()]), 'structure');
  }

  undo(): void {
    if (!this.editable()) {
      return;
    }
    const previous = this.history.undo(this.state());
    if (previous) {
      this.applyHistory(previous, this.resolvedLabels().undone);
    }
  }

  redo(): void {
    if (!this.editable()) {
      return;
    }
    const next = this.history.redo(this.state());
    if (next) {
      this.applyHistory(next, this.resolvedLabels().redone);
    }
  }

  getMarkdown(): string {
    return andesRichTextToMarkdown(this.state().blocks);
  }

  /** The content as a JSON string (`AndesRichTextJson`). */
  getJson(): string {
    return isDocumentEmpty(this.state().blocks)
      ? ''
      : JSON.stringify(andesRichTextToJson(this.state().blocks));
  }

  /** The text, one line per block, with each variable as its token. */
  getText(): string {
    return this.state()
      .blocks.map((block) => runsTemplateText(block.runs))
      .join('\n');
  }

  // ---------------------------------------------------------------- value in and out

  private serialize(blocks: readonly AndesRichTextBlock[]): string {
    if (isDocumentEmpty(blocks)) {
      return '';
    }
    switch (this.format()) {
      case 'markdown':
        return andesRichTextToMarkdown(blocks);
      case 'json':
        return JSON.stringify(andesRichTextToJson(blocks));
      default:
        return andesRichTextToHtml(blocks, { newTabLinks: this.newTabLinks() });
    }
  }

  private parse(value: string): AndesRichTextBlock[] {
    if (value.trim() === '') {
      return [paragraph()];
    }
    switch (this.format()) {
      case 'markdown':
        return andesRichTextFromMarkdown(value);
      case 'json':
        return andesRichTextFromJson(value) ?? plainTextToBlocks(value);
      default:
        return andesRichTextFromHtml(value);
    }
  }

  private load(value: string): void {
    const blocks = applyPolicy(this.parse(value), this.policy());
    this.lastValue = value;
    this.history.clear();
    this.historyVersion.update((n) => n + 1);
    this.state.set(
      createState(
        blocks,
        this.hasFocus() ? endOfDocument(blocks) : caret(0, 0),
      ),
    );
    this.selectionRequest.update((n) => n + 1);
  }

  private emit(): void {
    const value = this.serialize(this.state().blocks);
    if (value === this.lastValue) {
      return;
    }
    this.lastValue = value;
    this.value.set(value);
    this.onChange(value);
  }

  writeValue(value: string | null | undefined): void {
    this.value.set(value == null ? '' : String(value));
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  // ---------------------------------------------------------------- commits

  private commit(
    next: AndesRichTextState,
    kind: AndesRichTextChangeKind,
  ): void {
    const previous = this.state();
    if (next === previous) {
      return;
    }
    const changed = next.blocks !== previous.blocks;
    if (changed) {
      this.history.record(previous, kind, Date.now());
      this.historyVersion.update((n) => n + 1);
    }
    this.state.set(next);
    this.selectionRequest.update((n) => n + 1);
    if (changed) {
      this.emit();
    }
  }

  private applyHistory(next: AndesRichTextState, message: string): void {
    this.state.set(next);
    this.historyVersion.update((n) => n + 1);
    this.selectionRequest.update((n) => n + 1);
    this.emit();
    this.announce(message);
  }

  private announce(message: string): void {
    // Alternate a trailing no-break space so the same message is announced twice in a row.
    this.lastAnnounced =
      this.lastAnnounced === message ? `${message}${NBSP}` : message;
    this.announcement.set(this.lastAnnounced);
  }

  // ---------------------------------------------------------------- toolbar host

  shortcutHint(name: string): string {
    const key = SHORTCUTS[name];
    // `Mod` is drawn by the key cap as the platform's own command key.
    return key ? `Mod+${key}` : '';
  }

  // ---------------------------------------------------------------- downloads

  readonly downloadFormats = computed<readonly AndesRichTextDownloadFormat[]>(
    () => {
      const converters = this.converters();
      return (['docx', 'pdf'] as const).filter((key) => converters?.[key]);
    },
  );
  private readonly downloads = new RichTextDownloads(inject(DOCUMENT));
  protected readonly downloadState = this.downloads.state;
  protected readonly savingFile = this.downloads.saving;
  private readonly saveLink = viewChild<unknown, ElementRef<HTMLElement>>(
    'saveLink',
    { read: ElementRef },
  );

  /**
   * Converts the document with the application's converter for `format` and saves the file.
   * Variables are merged with `data`; without it, as the preview shows them when there is
   * `previewData` or the preview is on, and kept as tokens otherwise.
   */
  download(format: AndesRichTextDownloadFormat, data?: unknown): void {
    const convert = this.converters()?.[format];
    if (!convert || this.isDisabled()) return;
    let request: AndesRichTextDownloadRequest;
    try {
      request = richTextDownloadRequest(format, this.downloadSource(data));
    } catch {
      // A template the engine cannot merge.
      this.downloads.fail(format, data);
      return;
    }
    void this.downloads.start(request, convert, data);
  }

  protected cancelDownload(): void {
    this.downloads.cancel();
    this.focusEditor();
  }

  protected retryDownload(): void {
    const state = this.downloads.state();
    if (state) this.download(state.format, state.data);
  }

  private downloadSource(data: unknown): RichTextDownloadSource {
    const shown =
      this.variablesEnabled() &&
      (this.previewOn() || this.previewData() !== undefined)
        ? this.sampleData()
        : undefined;
    const merge = data ?? shown;
    const blocks =
      merge === undefined ? this.state().blocks : this.mergeBlocks(merge);
    const region = (html: string) =>
      this.regionBlocks(
        merge === undefined ? html : this.mergeHtml(html, merge),
      );
    // A page set up with plain header and footer texts keeps them when it has no rich ones.
    const plain = (text: string | undefined) =>
      text
        ? region(
            `<p>${andesRichTextEscapeHtml(text)
              .replaceAll('{page}', '{{ system.page }}')
              .replaceAll('{pages}', '{{ system.pages }}')}</p>`,
          )
        : [];
    const first = this.differentFirstPage();
    const watermark = this.watermark() ?? [];
    const owner = this.host.nativeElement.ownerDocument;
    return {
      blocks,
      header: this.headerOn()
        ? region(this.header())
        : plain(this.page()?.header),
      footer: this.footerOn()
        ? region(this.footer())
        : plain(this.page()?.footer),
      firstPage: first
        ? {
            header: region(this.firstPageHeader()),
            footer: region(this.firstPageFooter()),
          }
        : null,
      title: this.downloadTitle(blocks, merge),
      page: this.page(),
      brand: this.brand(),
      watermark: (typeof watermark === 'string'
        ? [watermark]
        : watermark
      ).filter((line) => line.trim() !== ''),
      lang: this.dateLocale(),
      dir: this.isRightToLeft() ? 'rtl' : 'ltr',
      base: owner.baseURI,
    };
  }

  /** The subject, the channel's title, the first heading or the editor's name, in that order. */
  private downloadTitle(
    blocks: readonly AndesRichTextBlock[],
    data: unknown,
  ): string {
    const fields = this.channelFields();
    let named = this.emailSubject() || fields['subject'] || fields['title'];
    if (named && data !== undefined) {
      named = this.engine().render(named, data, {
        escape: 'text',
        locale: this.locale(),
      });
    }
    const heading = blocks.find((block) => block.type === 'heading');
    return (
      named?.trim() ||
      (heading && blockText(heading).trim()) ||
      this.ariaLabel() ||
      this.resolvedLabels().downloadTitle
    );
  }

  // ---------------------------------------------------------------- versions

  readonly versionsOpen = signal(false);
  readonly versionsOffered = computed(() => this.versions() !== null);
  readonly versionList = computed(() => this.versions() ?? []);
  readonly versionsBusy = computed(() => this.versionsLoading());
  readonly dateLocale = computed(() => this.locale() ?? 'en');
  readonly canRestore = computed(() => this.canReplace());
  readonly currentText = computed(() =>
    andesRichTextToCompareText(this.state().blocks),
  );

  /** Shows the saved versions; nothing when there are none to offer (`versions` is `null`). */
  openVersions(): void {
    if (this.versions() === null || this.isDisabled()) return;
    this.versionsOpen.set(true);
  }

  versionText(version: AndesRichTextVersion): string {
    return andesRichTextToCompareText(this.versionBlocks(version));
  }

  saveVersion(name: string): void {
    this.versionSave.emit({
      name: name.trim() || undefined,
      content: this.serialize(this.state().blocks),
    });
  }

  restoreVersion(version: AndesRichTextVersion): void {
    if (!this.canRestore()) return;
    this.commit(setBlocks(this.versionBlocks(version)), 'structure');
    this.versionsOpen.set(false);
    this.versionRestore.emit(version);
    this.announce(this.resolvedLabels().versionsRestored);
  }

  private versionBlocks(version: AndesRichTextVersion): AndesRichTextBlock[] {
    return applyPolicy(this.parse(version.content), this.policy());
  }

  /** Opens search and replace, or goes back to its field when it is open. */
  openFind(): void {
    if (this.isDisabled()) {
      return;
    }
    if (this.findSession.open()) {
      this.findBar()?.focus();
      return;
    }
    this.revealed = '';
    this.findSession.start(orderedSelection(this.state().selection).start);
  }

  /** Closes the search and hands the focus and the selection back to the text. */
  closeFind(): void {
    this.findSession.close();
    this.focusEditor();
  }

  replaceCurrent(): void {
    const match = this.findSession.current();
    if (!match || !this.canReplace()) {
      return;
    }
    const state = this.state();
    const next = this.limit(
      state,
      andesRichTextReplaceOne(state, match, this.findSession.replacement(), {
        matchCase: this.findSession.matchCase(),
      }),
    );
    if (next === state) {
      return;
    }
    this.commit(next, 'structure');
    this.findSession.seek(next.selection.focus);
  }

  replaceAll(): void {
    const matches = this.findSession.matches();
    if (matches.length === 0 || !this.canReplace()) {
      return;
    }
    const state = this.state();
    const next = this.limit(
      state,
      andesRichTextReplaceAll(state, matches, this.findSession.replacement(), {
        matchCase: this.findSession.matchCase(),
      }),
    );
    if (next === state) {
      return;
    }
    this.commit(next, 'structure');
    this.announce(
      this.resolvedLabels().findReplaced.replace(
        '{count}',
        String(matches.length),
      ),
    );
  }

  private paintMatches(
    matches: readonly AndesRichTextMatch[],
    current: AndesRichTextMatch | null,
  ): void {
    const root = this.surfaceRef().nativeElement;
    const blocks = this.documentBlocks();
    const rangeOf = (match: AndesRichTextMatch): Range | null => {
      const from = modelPointToDom(root, blocks, {
        index: match.index,
        offset: match.from,
      });
      const to = modelPointToDom(root, blocks, {
        index: match.index,
        offset: match.to,
      });
      if (!from || !to) return null;
      const range = root.ownerDocument.createRange();
      range.setStart(from.node, from.offset);
      range.setEnd(to.node, to.offset);
      return range;
    };
    const others: Range[] = [];
    let active: Range | null = null;
    for (const match of matches) {
      const range = rangeOf(match);
      if (match === current) active = range;
      else if (range) others.push(range);
    }
    this.highlighter.paint(root.ownerDocument.defaultView, others, active);
    const key = current
      ? `${current.index}:${current.from}:${this.findSession.query()}`
      : '';
    if (active && key !== this.revealed) {
      // Centred, so a bar stuck to the top of the editor never covers it.
      active.startContainer.parentElement?.scrollIntoView?.({
        block: 'center',
        inline: 'nearest',
      });
    }
    this.revealed = key;
  }

  protected onHostKeydown(event: KeyboardEvent): void {
    if (
      event.defaultPrevented ||
      !(event.ctrlKey || event.metaKey) ||
      event.altKey ||
      event.shiftKey ||
      event.key.toLowerCase() !== 'f' ||
      this.isDisabled()
    ) {
      return;
    }
    event.preventDefault();
    this.openFind();
  }

  run(action: AndesRichTextAction): void {
    if (action.type === 'download') {
      this.download(action.format);
      return;
    }
    // Searching changes nothing, so a read-only editor searches too.
    if (action.type === 'versions') {
      this.openVersions();
      return;
    }
    if (action.type === 'find') {
      this.openFind();
      return;
    }
    if (!this.editable()) {
      return;
    }
    const labels = this.resolvedLabels();
    const state = this.state();
    switch (action.type) {
      case 'undo':
        this.undo();
        break;
      case 'redo':
        this.redo();
        break;
      case 'mark': {
        const next = toggleMark(state, action.mark);
        this.commitFormat(next, 'format');
        const on = activeMarksOf(next).includes(action.mark);
        this.announce(
          `${labels[this.markLabel(action.mark)]} ${on ? labels.on : labels.off}`,
        );
        break;
      }
      case 'block':
        this.commit(setBlockKind(state, action.key), 'structure');
        this.announce(this.blockLabel(action.key));
        break;
      case 'toggleBlock': {
        const next = toggleBlockKind(state, action.key);
        this.commit(next, 'structure');
        this.announce(this.blockLabel(currentBlockKey(next)));
        break;
      }
      case 'indent':
        this.commit(indentList(state), 'structure');
        break;
      case 'outdent':
        this.commit(outdentList(state), 'structure');
        break;
      case 'clearFormatting':
        this.commitFormat(clearFormatting(state), 'format');
        break;
      case 'align':
        this.commit(setAlign(state, action.align), 'format');
        break;
      case 'pageBreak':
        this.commit(
          insertBlocks(state, [makeBlock('page-break')]),
          'structure',
        );
        break;
    }
    // A press with the pointer leaves the focus in the text already; a press from the keyboard
    // keeps it on the toolbar button, as the toolbar pattern asks.
    if (!this.toolbarHasFocus()) {
      this.focusEditor();
    }
  }

  private toolbarHasFocus(): boolean {
    const active = this.host.nativeElement.ownerDocument.activeElement;
    return (
      !!active &&
      !!active.closest?.('[data-slot="rich-text-toolbar"]') &&
      this.host.nativeElement.contains(active)
    );
  }

  /** A change that may only move what typing will carry (no text changed). */
  private commitFormat(
    next: AndesRichTextState,
    kind: AndesRichTextChangeKind,
  ): void {
    if (next.blocks === this.state().blocks) {
      this.state.set(next);
      return;
    }
    this.commit(next, kind);
  }

  private markLabel(mark: AndesRichTextMark): keyof AndesRichTextLabels {
    return mark === 'bold'
      ? 'bold'
      : mark === 'italic'
        ? 'italic'
        : mark === 'underline'
          ? 'underline'
          : mark === 'strike'
            ? 'strike'
            : 'code';
  }

  private blockLabel(key: AndesRichTextBlockKey): string {
    const labels = this.resolvedLabels();
    switch (key) {
      case 'h1':
        return labels.heading1;
      case 'h2':
        return labels.heading2;
      case 'h3':
        return labels.heading3;
      case 'quote':
        return labels.quote;
      case 'bullet':
        return labels.bulletList;
      case 'ordered':
        return labels.orderedList;
      case 'task':
        return labels.taskList;
      case 'code':
        return labels.codeBlock;
      case 'divider':
        return labels.divider;
      default:
        return labels.paragraph;
    }
  }

  applyLink(address: string): boolean {
    const href = andesRichTextNormalizeLinkInput(address);
    if (href === null || !this.editable() || !this.policy().links) {
      return false;
    }
    const state = this.state();
    this.commit(setLink(state, href), 'format');
    this.announce(this.resolvedLabels().linkAdded);
    return true;
  }

  removeLink(): void {
    if (!this.editable()) {
      return;
    }
    this.commit(removeLink(this.state()), 'format');
    this.announce(this.resolvedLabels().linkRemoved);
  }

  focusEditor(): void {
    if (!this.isDisabled()) {
      this.focus();
    }
  }

  linkOpenChange(open: boolean): void {
    if (!open) {
      this.later(() => this.focusEditor());
    }
  }

  // ---------------------------------------------------------------- selection

  private writeSelection(): void {
    const root = this.surfaceRef().nativeElement;
    const doc = root.ownerDocument;
    if (doc.activeElement !== root && !this.requestFocus) {
      return;
    }
    if (this.composing()) {
      return;
    }
    writeDomSelection(root, this.state().blocks, this.state().selection);
  }

  /** Follows the caret while writing, as a text field does. */
  private revealSelection(): void {
    const root = this.surfaceRef().nativeElement;
    if (root.ownerDocument.activeElement === root && !this.composing()) {
      // A header or footer is an editor inside the editor, whose backdrop is what scrolls.
      let limit = this.host.nativeElement;
      let outer = limit.parentElement?.closest<HTMLElement>(limit.localName);
      while (outer) {
        limit = outer;
        outer = limit.parentElement?.closest<HTMLElement>(limit.localName);
      }
      revealCaret(root, limit);
    }
  }

  private onDocumentSelectionChange(): void {
    if (this.composing()) {
      return;
    }
    const root = this.surfaceRef().nativeElement;
    // While the toolbar (or a popover) has the focus the text is not being edited, and the
    // browser moving its selection because the DOM was re-rendered must not move the caret.
    if (root.ownerDocument.activeElement !== root) {
      return;
    }
    const live = root.ownerDocument.getSelection();
    if (!live || !live.anchorNode || !root.contains(live.anchorNode)) {
      this.bubbleAt.set(null);
      return;
    }
    const state = this.state();
    const selection = readDomSelection(root, state.blocks);
    if (!selection) {
      return;
    }
    const same =
      selection.anchor.index === state.selection.anchor.index &&
      selection.anchor.offset === state.selection.anchor.offset &&
      selection.focus.index === state.selection.focus.index &&
      selection.focus.offset === state.selection.focus.offset;
    if (!same) {
      this.history.breakCoalescing();
      this.state.set({
        ...state,
        selection,
        pending: null,
        pendingSize: undefined,
      });
      if (this.suggest()) this.updateSuggest();
    }
    this.updateBubble(live);
  }

  private updateBubble(live: Selection): void {
    if (
      this.bubbleItems().length === 0 ||
      live.isCollapsed ||
      live.rangeCount === 0
    ) {
      this.bubbleAt.set(null);
      return;
    }
    const range = live.getRangeAt(0);
    this.bubbleRange = range.cloneRange();
    const rect = this.selectionRect(range);
    const frame = this.frameRef().nativeElement.getBoundingClientRect();
    this.bubbleAt.set({
      left: rect.left + rect.width / 2 - frame.left,
      top: rect.top - frame.top,
    });
    this.positionBubble();
  }

  private selectionRect(range: Range): DOMRect {
    return typeof range.getBoundingClientRect === 'function'
      ? range.getBoundingClientRect()
      : this.surfaceRef().nativeElement.getBoundingClientRect();
  }

  /** Puts the selection toolbar next to the selected text, inside what is visible of the editor. */
  private positionBubble(): void {
    const range = this.bubbleRange;
    if (!range) return;
    const place = this.placeBar(
      this.selectionRect(range),
      this.surfaceRef().nativeElement,
      this.bubbleBox()?.nativeElement,
    );
    const current = this.bubblePlace();
    if (current.left !== place.left || current.top !== place.top) {
      this.bubblePlace.set(place);
    }
  }

  // ---------------------------------------------------------------- input

  protected onFocusIn(event: FocusEvent): void {
    this.touched.set(true);
    if (!this.hasFocus()) {
      this.hasFocus.set(true);
      this.focused.emit(event);
    }
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && this.host.nativeElement.contains(next)) {
      return;
    }
    // Focus moved into an overlay of this editor (the link popover or a menu): not a blur.
    if (this.linkOpen() || this.slashOpen()) {
      return;
    }
    this.hasFocus.set(false);
    this.bubbleHot.set(false);
    this.history.breakCoalescing();
    this.onTouched();
    this.blurred.emit(event);
  }

  protected onBeforeInput(event: Event): void {
    const input = event as InputEvent;
    if (this.composing()) {
      return;
    }
    if (!this.editable()) {
      event.preventDefault();
      return;
    }
    if (input.inputType === 'insertCompositionText') {
      return;
    }
    event.preventDefault();
    const type = input.inputType;
    const state = this.state();
    switch (type) {
      case 'insertText':
      case 'insertReplacementText': {
        if (type === 'insertReplacementText') {
          this.selectTargetRange(input);
        }
        const data =
          input.data ?? input.dataTransfer?.getData('text/plain') ?? '';
        this.typeText(data);
        break;
      }
      case 'insertParagraph':
        this.enter();
        break;
      case 'insertLineBreak':
        this.commit(this.limit(state, insertLineBreak(state)), 'structure');
        break;
      case 'deleteContentBackward':
        this.commit(deleteBackward(state), 'delete');
        break;
      case 'deleteContentForward':
        this.commit(deleteForward(state), 'delete');
        break;
      case 'deleteWordBackward':
        this.commit(deleteBackward(state, 'word'), 'delete');
        break;
      case 'deleteWordForward':
        this.commit(deleteForward(state, 'word'), 'delete');
        break;
      case 'deleteSoftLineBackward':
      case 'deleteHardLineBackward':
        this.commit(deleteBackward(state, 'line'), 'delete');
        break;
      case 'deleteSoftLineForward':
      case 'deleteHardLineForward':
        this.commit(deleteForward(state, 'line'), 'delete');
        break;
      case 'deleteByCut':
      case 'deleteByDrag':
      case 'deleteContent':
        this.commit(deleteSelection(state), 'delete');
        break;
      case 'historyUndo':
        this.undo();
        break;
      case 'historyRedo':
        this.redo();
        break;
      case 'formatBold':
        this.run({ type: 'mark', mark: 'bold' });
        break;
      case 'formatItalic':
        this.run({ type: 'mark', mark: 'italic' });
        break;
      case 'formatUnderline':
        this.run({ type: 'mark', mark: 'underline' });
        break;
      case 'formatStrikeThrough':
        this.run({ type: 'mark', mark: 'strike' });
        break;
      default:
        // Paste and drop have their own handlers; anything else is not supported.
        break;
    }
  }

  private selectTargetRange(event: InputEvent): void {
    const range = event.getTargetRanges?.()[0];
    if (!range) {
      return;
    }
    const root = this.surfaceRef().nativeElement;
    const blocks = this.state().blocks;
    const start = domPointToModel(
      root,
      blocks,
      range.startContainer,
      range.startOffset,
    );
    const end = domPointToModel(
      root,
      blocks,
      range.endContainer,
      range.endOffset,
    );
    if (start && end) {
      this.state.set({
        ...this.state(),
        selection: { anchor: start, focus: end },
      });
    }
  }

  /** The characters still free under `maxLength`. */
  private room(state: AndesRichTextState): number {
    const max = this.maxLength();
    if (max === undefined) {
      return Number.POSITIVE_INFINITY;
    }
    const { start, end } = orderedSelection(state.selection);
    const selected =
      start.index === end.index
        ? end.offset - start.offset
        : plainText(state.blocks.slice(start.index, end.index + 1)).length -
          start.offset -
          (blockLength(present(state.blocks[end.index])) - end.offset);
    return max - (plainText(state.blocks).length - selected);
  }

  /** Keeps `maxLength`: a change that would pass it (and grows the text) is refused. */
  private limit(
    from: AndesRichTextState,
    to: AndesRichTextState,
  ): AndesRichTextState {
    const max = this.maxLength();
    if (max === undefined) {
      return to;
    }
    const grown = plainText(to.blocks).length;
    return grown > max && grown > plainText(from.blocks).length ? from : to;
  }

  private typeText(data: string): void {
    if (data === '') {
      return;
    }
    let state = this.state();
    const policy = this.policy();
    let text = data;
    const room = this.room(state);
    if (text.length > room) {
      text = room > 0 ? text.slice(0, room) : '';
      if (text === '') {
        return;
      }
    }
    if (text === ' ' && this.markdownShortcuts()) {
      const converted = blockShortcutOnSpace(state, policy);
      if (converted) {
        this.commit(converted, 'structure');
        return;
      }
    }
    if (text === ' ' && this.autoLink()) {
      state = autoLinkWord(state, policy) ?? state;
    }
    const typed = insertText(state, text);
    if (this.variablesEnabled() && text.endsWith('}')) {
      const converted = convertTypedToken(typed);
      if (converted) {
        this.commit(typed, 'typing');
        this.commit(converted, 'structure');
        this.suggest.set(null);
        return;
      }
    }
    if (
      this.markdownShortcuts() &&
      text.length === 1 &&
      '*_~`)'.includes(text)
    ) {
      const converted = inlineShortcut(typed, policy);
      if (converted) {
        this.commit(typed, 'typing');
        this.commit(converted, 'structure');
        return;
      }
    }
    this.commit(typed, 'typing');
    this.updateSuggest();
    if (text === '/') this.openSlash();
  }

  // ---------------------------------------------------------------- the "/" menu

  private openSlash(): void {
    if (
      this.slashEntries().length === 0 ||
      !andesRichTextSlashAtCaret(this.state())
    ) {
      return;
    }
    // Placed once the "/" is on screen.
    this.slashOpen.set(true);
  }

  private closeSlash(): void {
    this.slashOpen.set(false);
    this.slashAt.set(null);
  }

  protected pickSlash(item: AndesCommandItem): void {
    if (!this.slashOpen()) return;
    this.closeSlash();
    this.commit(deleteBackward(this.state()), 'delete');
    this.focusEditor();
    const block = andesRichTextSlashBlockOf(item);
    if (block) {
      this.insertSlashBlock(block);
    } else {
      item.action?.(item);
    }
  }

  private insertSlashBlock(block: AndesRichTextSlashBlock): void {
    switch (block) {
      case 'table':
        this.insertTable(3, 3);
        break;
      case 'image':
        this.pickImageFiles();
        break;
      case 'pageBreak':
        this.run({ type: 'pageBreak' });
        break;
      case 'variable':
        this.typeText('{{');
        break;
      default:
        this.run({ type: 'block', key: block });
    }
  }

  /** Closes the menu without a pick: what was typed stays, unless it is taken back. */
  protected dismissSlash(dismissal: AndesRichTextSlashDismissal): void {
    if (!this.slashOpen()) return;
    this.closeSlash();
    const { reason, search, next } = dismissal;
    if (reason === 'backspace') {
      this.commit(deleteBackward(this.state()), 'delete');
    } else {
      const typed = reason === 'space' ? ' ' : search;
      if (typed) {
        const state = this.state();
        this.commit(this.limit(state, insertText(state, typed)), 'typing');
      }
    }
    if (next) {
      // The focus has already gone elsewhere: leaving the menu is leaving the editor.
      this.onFocusOut(next);
    } else {
      this.focusEditor();
    }
  }

  /** Opens, updates or closes the variable suggestions for what is typed after `{{`. */
  private updateSuggest(): void {
    if (!this.variablesEnabled()) {
      return;
    }
    const query = variableQuery(this.state());
    const current = this.suggest();
    if (!query) {
      if (current) this.suggest.set(null);
      return;
    }
    if (
      !current ||
      current.query !== query.query ||
      current.from !== query.from
    ) {
      this.suggest.set(query);
      this.suggestList()?.active.set(0);
    }
  }

  private enter(): void {
    let state = this.state();
    const policy = this.policy();
    if (this.markdownShortcuts()) {
      const converted = blockShortcutOnEnter(state, policy);
      if (converted) {
        this.commit(converted, 'structure');
        return;
      }
    }
    if (this.autoLink()) {
      state = autoLinkWord(state, policy) ?? state;
    }
    this.commit(this.limit(state, splitBlock(state)), 'structure');
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.defaultPrevented || this.composing() || event.isComposing) {
      return;
    }
    const mod = event.ctrlKey || event.metaKey;
    const key = event.key;
    const wasReleased = this.tabReleased;
    this.tabReleased = false;

    if (
      (key === 'ContextMenu' || (key === 'F10' && event.shiftKey && !mod)) &&
      this.openMenuFromKeyboard()
    ) {
      event.preventDefault();
      return;
    }
    if (this.extendCells(event)) {
      event.preventDefault();
      return;
    }
    if (key === 'F10' && event.altKey) {
      event.preventDefault();
      this.focusToolbar();
      return;
    }
    const list = this.suggest() ? this.suggestList() : undefined;
    if (this.suggest() && !list && (key === 'Enter' || key === 'Tab')) {
      // Typed faster than the list showed: take the first match, or the typed path itself.
      const query = this.suggest() as {
        index: number;
        from: number;
        query: string;
      };
      const lower = query.query.toLowerCase();
      const first = this.variableCatalogue().find(
        (entry) =>
          entry.path.toLowerCase().includes(lower) ||
          entry.label.toLowerCase().includes(lower),
      );
      const path =
        first?.path ?? (andesTemplateIsPath(query.query) ? query.query : null);
      if (path) {
        event.preventDefault();
        this.pickSuggestion({ path });
        return;
      }
    }
    if (list) {
      if (key === 'ArrowDown' || key === 'ArrowUp') {
        event.preventDefault();
        list.move(key === 'ArrowDown' ? 1 : -1);
        return;
      }
      if ((key === 'Enter' || key === 'Tab') && list.count() > 0) {
        event.preventDefault();
        list.choose();
        return;
      }
      if (key === 'Escape') {
        event.preventDefault();
        this.suggest.set(null);
        return;
      }
    }
    if (
      key === 'Tab' &&
      this.editable() &&
      !event.altKey &&
      !mod &&
      !wasReleased
    ) {
      const moved =
        moveCell(this.state(), event.shiftKey ? -1 : 1) ??
        (canIndent(this.state())
          ? null
          : moveColumn(this.state(), event.shiftKey ? -1 : 1));
      if (moved) {
        event.preventDefault();
        this.commit(
          moved,
          moved.blocks === this.state().blocks ? 'format' : 'structure',
        );
        this.selectionRequest.update((n) => n + 1);
        return;
      }
    }
    if (
      this.editable() &&
      !mod &&
      !event.shiftKey &&
      this.moveAroundObject(event)
    ) {
      return;
    }
    if (key === 'Escape' && this.findSession.open()) {
      event.preventDefault();
      this.closeFind();
      return;
    }
    if (key === 'Escape') {
      this.tabReleased = true;
      this.linkOpen.set(false);
      return;
    }
    if (key === 'Tab') {
      this.onTab(event, wasReleased);
      return;
    }
    if (!this.editable()) {
      return;
    }
    if (mod && key === 'Enter') {
      event.preventDefault();
      if (event.shiftKey) {
        const state = this.state();
        this.commit(
          setChecked(state, state.selection.focus.index),
          'structure',
        );
      } else {
        this.submitted.emit(this.value());
      }
      return;
    }
    const lower = key.toLowerCase();
    if (mod && !event.altKey) {
      const handled = this.onShortcut(event, lower);
      if (handled) {
        event.preventDefault();
      }
      return;
    }
    if (mod && event.altKey) {
      const action = this.onAltShortcut(event.code);
      if (action) {
        event.preventDefault();
        this.run(action);
      }
    }
  }

  /**
   * Arrow keys reach an object block (an image, a button...) as a whole: from the end of the
   * block before it, from the start of the block after it, and on to the next text.
   */
  private moveAroundObject(event: KeyboardEvent): boolean {
    const state = this.state();
    if (!isCollapsed(state.selection)) return false;
    const { index, offset } = state.selection.focus;
    const block = present(state.blocks[index]);
    const forward = event.key === 'ArrowDown' || event.key === 'ArrowRight';
    const backward = event.key === 'ArrowUp' || event.key === 'ArrowLeft';
    if (!forward && !backward) return false;
    let target: number | null = null;
    if (!isTextBlock(block)) {
      target = forward ? index + 1 : index - 1;
    } else if (
      forward &&
      offset === blockLength(block) &&
      state.blocks[index + 1] &&
      !isTextBlock(present(state.blocks[index + 1]))
    ) {
      if (event.key === 'ArrowRight' || this.onLastLine()) target = index + 1;
    } else if (
      backward &&
      offset === 0 &&
      state.blocks[index - 1] &&
      !isTextBlock(present(state.blocks[index - 1]))
    ) {
      if (event.key === 'ArrowLeft' || this.onFirstLine()) target = index - 1;
    }
    if (target === null || target < 0 || target >= state.blocks.length)
      return false;
    event.preventDefault();
    const next = present(state.blocks[target]);
    const at = isTextBlock(next) && backward ? blockLength(next) : 0;
    this.state.set({ ...state, selection: caret(target, at), pending: null });
    this.selectionRequest.update((n) => n + 1);
    return true;
  }

  private onLastLine(): boolean {
    return true;
  }

  private onFirstLine(): boolean {
    return true;
  }

  private onShortcut(event: KeyboardEvent, lower: string): boolean {
    const shift = event.shiftKey;
    const marks = this.policy().marks;
    const markAction = (mark: AndesRichTextMark): boolean => {
      if (marks.includes(mark)) {
        this.run({ type: 'mark', mark });
      }
      return true;
    };
    if (!shift) {
      switch (lower) {
        case 'b':
          return markAction('bold');
        case 'i':
          return markAction('italic');
        case 'u':
          return markAction('underline');
        case 'e':
          return markAction('code');
        case 'k':
          if (this.policy().links) {
            this.openLink();
          }
          return true;
        case 'z':
          this.undo();
          return true;
        case 'y':
          if (!isMac(this.host.nativeElement.ownerDocument.defaultView)) {
            this.redo();
            return true;
          }
          return false;
      }
      return false;
    }
    switch (event.code) {
      case 'KeyZ':
        this.redo();
        return true;
      case 'KeyX':
        return markAction('strike');
      case 'Digit7':
        this.run({ type: 'toggleBlock', key: 'ordered' });
        return true;
      case 'Digit8':
        this.run({ type: 'toggleBlock', key: 'bullet' });
        return true;
      case 'Digit9':
        this.run({ type: 'toggleBlock', key: 'task' });
        return true;
    }
    return false;
  }

  private onAltShortcut(code: string): AndesRichTextAction | null {
    switch (code) {
      case 'Digit0':
        return { type: 'block', key: 'paragraph' };
      case 'Digit1':
        return { type: 'block', key: 'h1' };
      case 'Digit2':
        return { type: 'block', key: 'h2' };
      case 'Digit3':
        return { type: 'block', key: 'h3' };
      case 'KeyQ':
        return { type: 'toggleBlock', key: 'quote' };
      case 'KeyC':
        return { type: 'toggleBlock', key: 'code' };
    }
    return null;
  }

  private onTab(event: KeyboardEvent, released: boolean): void {
    if (
      released ||
      !this.editable() ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    ) {
      return;
    }
    const state = this.state();
    const block = present(state.blocks[state.selection.focus.index]);
    if (block.type === 'code') {
      event.preventDefault();
      if (event.shiftKey) {
        return;
      }
      this.commit(insertText(state, '  '), 'typing');
      return;
    }
    if (canIndent(state)) {
      event.preventDefault();
      this.commit(
        event.shiftKey ? outdentList(state) : indentList(state),
        'structure',
      );
    }
    // Anywhere else Tab leaves the editor, so the text is never a keyboard trap.
  }

  /**
   * Shift and an arrow select whole cells once the caret is at the edge of its cell, or when
   * cells are already selected; anywhere else the arrows select text as usual.
   */
  private extendCells(event: KeyboardEvent): boolean {
    if (!event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) {
      return false;
    }
    const state = this.state();
    const { focus } = state.selection;
    const block = state.blocks[focus.index];
    if (!block || !isCell(block)) return false;
    const rtl = this.isRightToLeft();
    const direction = (
      {
        ArrowLeft: rtl ? 'right' : 'left',
        ArrowRight: rtl ? 'left' : 'right',
        ArrowUp: 'up',
        ArrowDown: 'down',
      } as const
    )[event.key];
    if (!direction) return false;
    const selected = this.selectedCellIds().size > 0;
    if (!selected) {
      const text = blockText(block);
      const leaving = {
        left: focus.offset === 0,
        right: focus.offset === text.length,
        up: !text.slice(0, focus.offset).includes('\n'),
        down: !text.slice(focus.offset).includes('\n'),
      }[direction];
      if (!leaving) return false;
    }
    const next = extendCellSelection(state, direction);
    if (next === state) return selected;
    this.commit(next, 'format');
    return true;
  }

  /** A right press on a selected cell keeps the selection for its menu. */
  protected onSurfaceMouseDown(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    if (event.button === 2 && target?.closest?.('[data-rte-cell-selected]')) {
      event.preventDefault();
    }
  }

  protected onCompositionStart(): void {
    if (!this.editable()) {
      return;
    }
    this.composing.set(true);
    const state = this.state();
    if (!isCollapsed(state.selection)) {
      this.commit(deleteSelection(state), 'delete');
    }
  }

  protected onCompositionEnd(): void {
    if (!this.composing()) {
      return;
    }
    this.composing.set(false);
    const root = this.surfaceRef().nativeElement;
    const state = this.state();
    const selection = readDomSelection(root, state.blocks);
    if (!selection) {
      return;
    }
    const index = selection.focus.index;
    const block = present(state.blocks[index]);
    const element = Array.from(
      root.querySelectorAll<HTMLElement>(`[${BLOCK_ATTRIBUTE}]`),
    ).find((candidate) => candidate.getAttribute(BLOCK_ATTRIBUTE) === block.id);
    if (!element) {
      return;
    }
    const runs: AndesRichTextRun[] = readRunsFromDom(
      textElementOf(element),
      block.runs.filter((run) => run.atom),
    );
    const blocks = [...state.blocks];
    blocks[index] = {
      ...block,
      runs:
        block.type === 'code'
          ? runs.map((r) => ({ ...r, marks: [] }))
          : this.sizeComposed(state, block, runs),
    };
    const next: AndesRichTextState = {
      blocks: applyPolicy(blocks, this.policy()),
      // Read again: against the block as it was, the caret is held to its old length, which
      // puts it before the text just composed.
      selection: readDomSelection(root, blocks) ?? selection,
      pending: null,
    };
    // The browser edited this block in place: build its DOM again from the model.
    this.revisions.update((all) => ({
      ...all,
      [block.id]: (all[block.id] ?? 0) + 1,
    }));
    this.commit(this.limit(state, next), 'typing');
  }

  /**
   * Composed text is read back from the run it was typed into, so a size chosen at the caret is
   * put on it here: the composed text is what the block grew by.
   */
  private sizeComposed(
    before: AndesRichTextState,
    block: AndesRichTextBlock,
    runs: readonly AndesRichTextRun[],
  ): AndesRichTextRun[] {
    const chosen = before.pendingSize;
    const { index, offset } = before.selection.focus;
    if (
      !chosen ||
      chosen.index !== index ||
      chosen.offset !== offset ||
      before.blocks[index] !== block
    ) {
      return [...runs];
    }
    const end = offset + runsLength(runs) - blockLength(block);
    return normalizeRuns(
      mapRuns(runs, offset, end, (run) => ({
        ...run,
        fontSize: chosen.value ?? undefined,
      })),
    );
  }

  // ---------------------------------------------------------------- clipboard and drop

  protected onPaste(event: ClipboardEvent): void {
    if (!this.editable()) {
      event.preventDefault();
      return;
    }
    const data = event.clipboardData;
    if (!data) {
      return;
    }
    event.preventDefault();
    this.insertClipboard(data);
  }

  private insertClipboard(data: DataTransfer): void {
    const state = this.state();
    const policy = this.policy();
    const files = Array.from(data.files ?? []).filter((file) =>
      file.type.startsWith('image/'),
    );
    if (files.length > 0 && policy.images) {
      this.insertImageFiles(files);
      return;
    }
    const plain = data.getData('text/plain');
    const html = this.pastePlainText() ? '' : data.getData('text/html');
    const internal = this.pastePlainText()
      ? ''
      : data.getData('application/x-andes-rich-text');

    // A single address pasted over a selection links it.
    if (
      policy.links &&
      !isCollapsed(state.selection) &&
      state.selection.anchor.index === state.selection.focus.index &&
      !plain.includes('\n')
    ) {
      const href = andesRichTextSanitizeUrl(plain.trim());
      if (
        href !== null &&
        href.includes(':') &&
        !href.startsWith('javascript')
      ) {
        this.commit(setLink(state, href), 'paste');
        return;
      }
    }

    let blocks: AndesRichTextBlock[] | null = null;
    if (internal) {
      blocks = andesRichTextFromJson(internal);
    }
    if (!blocks && policy.tables && !html.includes('<table')) {
      blocks = tableFromTsv(plain);
    }
    if (!blocks && html) {
      blocks = andesRichTextFromHtml(html);
    }
    if (!blocks) {
      blocks = plainTextToBlocks(plain);
    }
    // An editor that offers no sizes does not take the ones a pasted page carries.
    blocks = applyPolicy(blocks, {
      ...policy,
      fontSize: policy.fontSize !== false && this.fontSizes().length > 0,
    });
    const room = this.room(state);
    if (Number.isFinite(room)) {
      blocks = truncateBlocks(blocks, Math.max(room, 0));
    }
    if (blocks.length === 0) {
      return;
    }
    this.commit(insertFragment(state, blocks), 'paste');
  }

  protected onCopy(event: ClipboardEvent, cut = false): void {
    const state = this.state();
    if (isCollapsed(state.selection) || !event.clipboardData) {
      return;
    }
    event.preventDefault();
    const cells = copyCells(state);
    const slice = cells?.blocks ?? sliceBlocks(state);
    event.clipboardData.setData(
      'text/plain',
      cells?.text ?? plainTextOfSelection(state),
    );
    event.clipboardData.setData(
      'text/html',
      andesRichTextToHtml(slice, { newTabLinks: this.newTabLinks() }),
    );
    event.clipboardData.setData(
      'application/x-andes-rich-text',
      JSON.stringify(andesRichTextToJson(slice)),
    );
    if (cut && this.editable()) {
      this.commit(deleteSelection(state), 'delete');
    }
  }

  protected onCut(event: ClipboardEvent): void {
    this.onCopy(event, true);
  }

  protected onDragOver(event: DragEvent): void {
    if (this.editable()) {
      event.preventDefault();
    }
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    if (!this.editable() || !event.dataTransfer) {
      return;
    }
    const doc = this.host.nativeElement.ownerDocument as Document & {
      caretPositionFromPoint?:
        | ((
            x: number,
            y: number,
          ) => { offsetNode: Node; offset: number } | null)
        | undefined;
      caretRangeFromPoint?:
        ((x: number, y: number) => Range | null) | undefined;
    };
    const position = doc.caretPositionFromPoint?.(event.clientX, event.clientY);
    const range = position
      ? null
      : doc.caretRangeFromPoint?.(event.clientX, event.clientY);
    const node: Node | null =
      position?.offsetNode ?? range?.startContainer ?? null;
    const offset = position?.offset ?? range?.startOffset ?? 0;
    if (node) {
      const target = domPointToModel(
        this.surfaceRef().nativeElement,
        this.state().blocks,
        node,
        offset,
      );
      if (target) {
        this.state.set({
          ...this.state(),
          selection: { anchor: target, focus: target },
        });
      }
    }
    this.insertClipboard(event.dataTransfer);
  }

  protected onDragStart(event: DragEvent): void {
    // Moving selected text by dragging is not supported; cut and paste does it.
    event.preventDefault();
  }

  // ---------------------------------------------------------------- pointer

  protected onClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    const chip = target?.closest?.<HTMLElement>('[data-rte-atom]');
    if (chip && this.editable() && !this.previewLocked()) {
      event.preventDefault();
      const blockElement = chip.closest<HTMLElement>(`[${BLOCK_ATTRIBUTE}]`);
      const id = blockElement?.getAttribute(BLOCK_ATTRIBUTE);
      const parent = chip.parentNode;
      if (id && parent) {
        const at = domPointToModel(
          this.surfaceRef().nativeElement,
          this.state().blocks,
          parent,
          Array.prototype.indexOf.call(parent.childNodes, chip),
        );
        if (at) {
          this.openAtomForm(id, at.offset, chip);
        }
      }
      return;
    }
    const link = target?.closest?.('a');
    if (!link) {
      return;
    }
    if (this.editable() && !(event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      return;
    }
    // Reading, or Ctrl/Cmd+click while editing: follow the link.
    event.preventDefault();
    const href = andesRichTextSanitizeUrl(link.getAttribute('href'));
    if (href !== null) {
      const view = this.host.nativeElement.ownerDocument.defaultView;
      view?.open(
        href,
        this.newTabLinks() ? '_blank' : '_self',
        'noopener,noreferrer',
      );
    }
  }

  private placeObjectBar(
    object: AndesRichTextBlock | null,
    table: boolean,
  ): void {
    const root = this.surfaceRef().nativeElement;
    let element: HTMLElement | null = null;
    if (object) {
      element = root.querySelector<HTMLElement>(
        `[${BLOCK_ATTRIBUTE}="${object.id}"]`,
      );
    } else if (table && !this.inTable() && this.regionInfo()) {
      element =
        root.querySelector<HTMLElement>(
          `[data-rte-region="region:${this.regionInfo()?.id}"]`,
        ) ?? null;
    } else if (table) {
      const id = this.state().blocks[this.state().selection.focus.index]?.id;
      element =
        root
          .querySelector<HTMLElement>(`[${BLOCK_ATTRIBUTE}="${id}"]`)
          ?.closest('table') ?? null;
    }
    if (!element) {
      if (this.objectBarAt() !== null) this.objectBarAt.set(null);
      return;
    }
    // Only a selected image is measured by its picture; a columns row may hold one in a column.
    const target = (object && element.querySelector('img')) || element;
    this.objectTarget = target;
    this.positionObjectBar();
  }

  /** Puts the bar next to its object, inside what is visible of the editor. */
  private positionObjectBar(): void {
    const target = this.objectTarget;
    if (!target?.isConnected) return;
    const place = this.placeBar(
      target.getBoundingClientRect(),
      target,
      this.objectBarBox()?.nativeElement,
    );
    const current = this.objectBarAt();
    if (
      !current ||
      current.left !== place.left ||
      current.top !== place.top ||
      current.side !== place.side
    ) {
      this.objectBarAt.set(place);
    }
  }

  /** Where a floating bar of the editor goes for a box of the window. */
  private placeBar(
    rect: DOMRect,
    within: Element,
    box: HTMLElement | undefined,
  ): AndesRichTextFloatingPlace {
    const view = this.host.nativeElement.ownerDocument.defaultView;
    const frame = this.frameRef().nativeElement.getBoundingClientRect();
    const body = within.closest('.andes-rte__body')?.getBoundingClientRect();
    const inset = 4;
    const local = (x: number, y: number) => ({
      x: x - frame.left,
      y: y - frame.top,
    });
    const from = local(
      Math.max(frame.left, 0) + inset,
      Math.max(body?.top ?? frame.top, 0) + inset,
    );
    const to = local(
      Math.min(frame.right, view?.innerWidth ?? frame.right) - inset,
      Math.min(frame.bottom, view?.innerHeight ?? frame.bottom) - inset,
    );
    const start = local(rect.left, rect.top);
    const end = local(rect.right, rect.bottom);
    return andesRichTextPlaceFloating(
      { left: start.x, top: start.y, right: end.x, bottom: end.y },
      { width: box?.offsetWidth ?? 0, height: box?.offsetHeight ?? 0 },
      { left: from.x, top: from.y, right: to.x, bottom: to.y },
      8,
    );
  }

  private placeAtCaret(
    at: WritableSignal<{ left: number; top: number } | null>,
  ): void {
    const live = this.host.nativeElement.ownerDocument.getSelection();
    if (!live || live.rangeCount === 0) return;
    const range = live.getRangeAt(0);
    let rect =
      typeof range.getBoundingClientRect === 'function'
        ? range.getBoundingClientRect()
        : null;
    if (!rect || (rect.width === 0 && rect.height === 0 && rect.left === 0)) {
      const node = range.startContainer;
      rect =
        (node.nodeType === 1
          ? (node as Element)
          : node.parentElement
        )?.getBoundingClientRect() ?? null;
    }
    if (!rect) return;
    const frame = this.frameRef().nativeElement.getBoundingClientRect();
    const next = {
      left: rect.left - frame.left,
      top: rect.bottom - frame.top + 4,
    };
    const current = at();
    if (!current || current.left !== next.left || current.top !== next.top)
      at.set(next);
  }

  protected onToolbarPointerDown(event: Event): void {
    // Keep the text focused (and its selection) while a toolbar button is pressed; controls
    // that need the focus (the select, the link field) still get it from their own handlers.
    const target = event.target as HTMLElement | null;
    if (!target?.closest('input, [role="combobox"], [role="listbox"]')) {
      event.preventDefault();
    }
    this.bubbleHot.set(true);
  }

  protected toggleTask(id: string, checked: boolean): void {
    const state = this.state();
    const index = state.blocks.findIndex((block) => block.id === id);
    if (index !== -1) {
      this.commit(setChecked(state, index, checked), 'structure');
    }
  }

  private openLink(): void {
    this.linkOpen.set(true);
  }

  private focusToolbar(): void {
    (this.formattingBar() ?? this.selectionBar())?.focus();
  }

  // ---------------------------------------------------------------- template tools

  /** Merges a short text (a subject line) with the preview data. */
  private mergeText(text: string): string {
    try {
      return this.engine().render(text, this.sampleData(), {
        escape: 'none',
        locale: this.locale(),
      });
    } catch {
      return text;
    }
  }

  /** A variable's value in the preview data (or its sample), as text; `null` when missing. */
  sampleValue(
    path: string,
    filters?: string,
    fallback?: string,
  ): string | null {
    const atom: AndesRichTextAtom = {
      kind: 'variable',
      path,
      ...(filters ? { filters } : {}),
      ...(fallback ? { fallback } : {}),
    };
    try {
      const value = this.engine().render(atomToken(atom), this.sampleData(), {
        escape: 'none',
        locale: this.locale(),
      });
      return value === '' ? null : value;
    } catch {
      return null;
    }
  }

  /** What a chip shows: the variable's label (or path), or its value. */
  protected chipText(run: AndesRichTextRun): string {
    const atom = run.atom;
    if (!atom) return '';
    if (this.variableDisplay() === 'value') {
      const value = this.sampleValue(atom.path, atom.filters, atom.fallback);
      if (value !== null) return value;
    }
    return this.variableLabel(atom.path) ?? andesTemplateShortPath(atom.path);
  }

  /** Each loop's item name and the list it walks (`item` → `order.items`). */
  private readonly loopAliases = computed(() => {
    const out = new Map<string, string>();
    for (const block of this.state().blocks) {
      const expr =
        block.template?.kind === 'each'
          ? block.template.expr
          : block.cell?.each;
      if (expr) {
        const { list, alias } = andesTemplateEachParts(expr);
        out.set(alias, list);
      }
    }
    return out;
  });

  /** The catalogue label of a path, or of a loop item's field (`item.price` in `items`). */
  private variableLabel(path: string): string | null {
    const entry = this.catalogueByPath().get(path);
    if (entry) return entry.label;
    const parts = path.split('.');
    if (parts.length === 2) {
      const own = this.catalogueByPath().get(
        this.loopAliases().get(parts[0] ?? '') ?? '',
      );
      const field = own?.fields.find((f) => f.path === parts[1]);
      if (field) return field.label;
      for (const list of this.variableCatalogue()) {
        const field = list.fields.find((f) => f.path === parts[1]);
        if (field) return field.label;
      }
    }
    return null;
  }

  protected chipFormatter(run: AndesRichTextRun): string {
    if (!run.atom?.filters || this.variableDisplay() === 'value') return '';
    return ((run.atom.filters.split('|')[0] ?? '').split(':')[0] ?? '').trim();
  }

  protected chipState(blockId: string, run: AndesRichTextRun): string | null {
    const path = run.atom?.path;
    if (!path) return null;
    const states = this.chipStates();
    if (states.errors.has(`${blockId}|${path}`)) return 'error';
    if (states.warnings.has(`${blockId}|${path}`)) return 'warning';
    return null;
  }

  protected chipLabel(blockId: string, run: AndesRichTextRun): string {
    const atom = run.atom;
    if (!atom) return '';
    const entry = this.catalogueByPath().get(atom.path);
    const labels = this.resolvedLabels();
    const state = this.chipState(blockId, run);
    return [
      `${labels.variable}: ${entry?.label ?? atom.path}`,
      atom.filters ? `${labels.variableFormatter}: ${atom.filters}` : '',
      atom.fallback ? `${labels.variableFallback}: ${atom.fallback}` : '',
      state === 'error'
        ? labels.variableUnknown
        : state === 'warning'
          ? labels.variableRequired
          : '',
    ]
      .filter(Boolean)
      .join(', ');
  }

  protected markerText(block: AndesRichTextBlock): string {
    const labels = this.resolvedLabels();
    const marker = block.template;
    if (!marker) return '';
    switch (marker.kind) {
      case 'if':
        return labels.logicShowIf;
      case 'each':
        return labels.logicRepeatFor;
      case 'else':
        return labels.logicOtherwise;
      default:
        return andesTemplateClosers(this.state().blocks).get(block.id) ===
          'each'
          ? labels.logicEndEach
          : labels.logicEndIf;
    }
  }

  protected markerExpr(block: AndesRichTextBlock): string {
    const marker = block.template;
    if (!marker?.expr) return '';
    if (marker.kind === 'each') {
      const { list, alias } = andesTemplateEachParts(marker.expr);
      const entry = this.catalogueByPath().get(list);
      return `${entry?.label ?? list} (${alias})`;
    }
    return marker.expr;
  }

  protected rowRepeatText(each: string): string {
    const { list, alias } = andesTemplateEachParts(each);
    const entry = this.catalogueByPath().get(list);
    return this.resolvedLabels()
      .tableRepeatRowFor.replace('{item}', alias)
      .replace('{list}', entry?.label ?? list);
  }

  readonly currentLayout = computed<AndesRichTextBlock | null>(
    () => this.state().blocks[this.state().selection.focus.index] ?? null,
  );

  /** Inserts a columns row with an empty paragraph in each column. */
  insertColumns(preset: string): void {
    if (!this.editable() || this.policy().layout === false) return;
    this.commit(
      insertColumnsCommand(this.state(), preset as AndesRichTextColumnsPreset),
      'structure',
    );
    this.focusEditor();
  }

  /** Inserts one signer, or two or three side by side in a columns row. */
  insertSignatures(count: number): void {
    if (!this.editable() || this.policy().layout === false) return;
    const labels = this.resolvedLabels();
    const signer = (n: number) =>
      makeBlock('signature', [], {
        signature: {
          name:
            count > 1
              ? `${labels.signatureDefaultName} ${n}`
              : labels.signatureDefaultName,
          role: labels.signatureDefaultRole,
        },
      });
    const state = this.state();
    if (count <= 1 || state.blocks[state.selection.focus.index]?.region) {
      this.commit(insertBlocks(state, [signer(1)]), 'structure');
    } else {
      const cols = count >= 3 ? 3 : 2;
      const preset = String(cols) as AndesRichTextColumnsPreset;
      const contents = Array.from({ length: cols }, (_, i) => [signer(i + 1)]);
      this.commit(
        insertBlocks(state, makeColumns(preset, contents, { gap: 48 })),
        'structure',
      );
    }
    this.focusEditor();
  }

  applyLayout(patch: Record<string, unknown>): void {
    if (!this.editable()) return;
    this.commit(
      setLayout(this.state(), patch as AndesRichTextLayoutPatch),
      'format',
    );
    this.focusEditor();
  }

  insertToc(): void {
    if (!this.editable() || this.policy().layout === false) return;
    this.commit(insertBlocks(this.state(), [makeBlock('toc')]), 'structure');
    this.focusEditor();
  }

  /** The columns row the caret is in (for its bar), or `null`. */
  readonly regionInfo = computed(() => {
    if (this.previewLocked()) return null;
    const block = this.state().blocks[this.state().selection.focus.index];
    return block?.region && !block.cell && isTextBlock(block)
      ? block.region
      : null;
  });

  columnsAction(
    action:
      | 'unwrap'
      | 'delete'
      | 'top'
      | 'middle'
      | 'bottom'
      | 'border'
      | AndesRichTextColumnsPreset,
  ): void {
    const region = this.regionInfo();
    if (!region || !this.editable()) return;
    const state = this.state();
    let next: AndesRichTextState;
    if (action === 'unwrap' || action === 'delete') {
      next = removeColumns(state, region.id, action === 'unwrap');
    } else if (action === 'top' || action === 'middle' || action === 'bottom') {
      next = setColumnsLayout(state, region.id, { valign: action });
    } else if (action === 'border') {
      next = setColumnsLayout(state, region.id, { border: !region.border });
    } else {
      next = setColumnsLayout(state, region.id, { preset: action });
    }
    this.commit(next, 'structure');
    this.focusEditor();
  }

  insertVariable(atom: AndesRichTextAtom): void {
    if (!this.editable() || !this.variablesEnabled()) return;
    this.commit(insertVariableCommand(this.state(), atom), 'structure');
    this.focusEditor();
  }

  setVariableDisplay(display: AndesRichTextVariableDisplay): void {
    this.variableDisplay.set(display);
  }

  setPreview(on: boolean): void {
    this.preview.set(on);
    this.closeForms();
    this.suggest.set(null);
  }

  applyColor(
    kind: 'color' | 'highlight',
    color: string | null,
    keepFocus = false,
  ): void {
    if (!this.editable()) return;
    const safe = color === null ? null : andesRichTextSanitizeColor(color);
    if (color !== null && !safe) return;
    this.commit(setColor(this.state(), kind, safe), 'format');
    if (!keepFocus) this.focusEditor();
  }

  applyFontSize(size: number | null): void {
    if (!this.editable() || this.policy().fontSize === false) return;
    this.commitFormat(setFontSize(this.state(), size), 'format');
  }

  insertTable(rows: number, cols: number): void {
    if (!this.editable() || !this.policy().tables) return;
    this.commit(
      insertTableCommand(this.state(), rows, cols, true),
      'structure',
    );
    this.focusEditor();
  }

  insertLogic(kind: 'if' | 'each' | 'else'): void {
    if (!this.editable() || !this.variablesEnabled()) return;
    const state = this.state();
    let next: AndesRichTextState;
    if (kind === 'else') {
      next = insertElse(state);
    } else if (kind === 'each') {
      const list = this.variableCatalogue().find(
        (entry) => entry.type === 'list',
      );
      next = wrapInLogic(state, 'each', `${list?.path ?? 'items'} as item`);
    } else {
      const flag = this.variableCatalogue().find(
        (entry) => entry.type === 'boolean',
      );
      next = wrapInLogic(state, 'if', flag?.path ?? 'condition');
    }
    this.commit(next, 'structure');
    // Open the new marker's form so the condition or list is chosen right away.
    const marker = next.blocks.find(
      (block, i) =>
        block.template &&
        !state.blocks.some((old) => old.id === block.id) &&
        i >= 0 &&
        block.template.kind === kind,
    );
    if (marker && kind !== 'else') {
      this.later(() => this.openMarkerForm(marker.id));
    } else {
      this.focusEditor();
    }
  }

  insertBrandBlock(
    kind:
      'logo' | 'header' | 'footer' | 'button' | 'divider' | 'social' | 'spacer',
  ): void {
    if (!this.editable()) return;
    const brand = this.brand();
    const labels = this.resolvedLabels();
    const muted = andesRichTextBrandTokens(brand).muted;
    const logo = () =>
      makeBlock('image', [], {
        image: {
          src: brand?.logo?.src ?? '',
          alt: brand?.logo?.alt ?? brand?.name ?? '',
          width: brand?.logo?.width ?? 120,
          align: 'center',
        },
      });
    let blocks: AndesRichTextBlock[] = [];
    switch (kind) {
      case 'logo':
        if (!brand?.logo?.src) return;
        blocks = [logo()];
        break;
      case 'header':
        blocks = [
          ...(brand?.logo?.src
            ? [logo()]
            : brand?.name
              ? [
                  makeBlock('heading', [makeRun(brand.name)], {
                    level: 2,
                    align: 'center',
                  }),
                ]
              : []),
          makeBlock('spacer', [], { height: 8 }),
          makeBlock('divider'),
        ];
        break;
      case 'footer': {
        const small = (text: string) =>
          makeBlock(
            'paragraph',
            [makeRun(text, [], undefined, { color: muted })],
            { align: 'center' },
          );
        blocks = [
          makeBlock('divider'),
          ...(brand?.footer ? [small(brand.footer)] : []),
          ...(brand?.address ? [small(brand.address)] : []),
          ...(brand?.social?.length
            ? [
                makeBlock('social', [], {
                  social: brand.social.map((item) => ({ ...item })),
                  align: 'center',
                }),
              ]
            : []),
        ];
        if (blocks.length === 1) blocks.push(small(brand?.name ?? ''));
        break;
      }
      case 'button':
        blocks = [
          makeBlock('button', [], {
            button: {
              label: labels.buttonDefaultLabel,
              href: '',
              align: 'center',
            },
          }),
        ];
        break;
      case 'divider':
        blocks = [makeBlock('divider')];
        break;
      case 'social':
        if (!brand?.social?.length) return;
        blocks = [
          makeBlock('social', [], {
            social: brand.social.map((item) => ({ ...item })),
            align: 'center',
          }),
        ];
        break;
      case 'spacer':
        blocks = [makeBlock('spacer', [], { height: 24 })];
        break;
    }
    const next = insertBlocks(this.state(), blocks);
    this.commit(next, 'structure');
    if (kind === 'button' || kind === 'logo') {
      const id = present(blocks[0]).id;
      this.commit(selectBlock(this.state(), id), 'structure');
    }
    this.focusEditor();
  }

  private parseContent(
    content: string,
    format: 'html' | 'markdown' | 'json' | undefined,
  ): AndesRichTextBlock[] {
    switch (format ?? 'html') {
      case 'markdown':
        return andesRichTextFromMarkdown(content);
      case 'json':
        return andesRichTextFromJson(content) ?? plainTextToBlocks(content);
      default:
        return andesRichTextFromHtml(content);
    }
  }

  insertSnippet(snippet: AndesRichTextSnippet): void {
    if (!this.editable()) return;
    const blocks = applyPolicy(
      this.parseContent(snippet.content, snippet.format),
      this.policy(),
    );
    this.commit(insertFragment(this.state(), blocks), 'paste');
    this.focusEditor();
  }

  applyTemplate(
    template: AndesRichTextTemplate,
    how: 'replace' | 'insert',
  ): void {
    if (!this.editable()) return;
    const blocks = applyPolicy(
      this.parseContent(template.content, template.format),
      this.policy(),
    );
    this.commit(
      how === 'replace'
        ? setBlocks(blocks)
        : insertFragment(this.state(), blocks),
      'structure',
    );
    if (how === 'replace' && template.header !== undefined) {
      this.header.set(template.header);
    }
    if (how === 'replace' && template.footer !== undefined) {
      this.footer.set(template.footer);
    }
    this.templatesOpen.set(false);
    this.templateApplied.emit(template);
    this.announce(this.resolvedLabels().templatesApplied);
    this.later(() => this.focusEditor());
  }

  saveTemplate(name: string): void {
    const blocks = this.state().blocks;
    this.templateSave.emit({
      name: name.trim(),
      html: isDocumentEmpty(blocks) ? '' : this.templateSource(),
      json: this.getJson(),
      variables: this.usage().variables,
    });
    this.templateName.set('');
  }

  updateObject(id: string, patch: AndesRichTextBlockExtra): void {
    if (!this.editable()) return;
    this.commit(updateBlock(this.state(), id, patch), 'structure');
  }

  removeObject(id: string): void {
    if (!this.editable()) return;
    this.commit(removeBlockById(this.state(), id), 'delete');
    this.focusEditor();
  }

  tableInfo(): {
    header: boolean;
    each: string | null;
    canMerge: boolean;
    canSplit: boolean;
  } | null {
    const state = this.state();
    const info = tableAt(state);
    if (!info) return null;
    return {
      header: hasHeaderRow(state),
      each: state.blocks[state.selection.focus.index]?.cell?.each ?? null,
      canMerge: canMergeCells(state),
      canSplit: canSplitCell(state),
    };
  }

  tableAction(action: AndesRichTextTableAction): void {
    if (!this.editable()) return;
    const state = this.state();
    const commands: Record<
      AndesRichTextTableAction,
      (s: AndesRichTextState) => AndesRichTextState
    > = {
      rowAbove: (s) => addRow(s, 'above'),
      rowBelow: (s) => addRow(s, 'below'),
      columnBefore: (s) => addColumn(s, 'before'),
      columnAfter: (s) => addColumn(s, 'after'),
      deleteRow,
      deleteColumn,
      deleteTable: (s) => removeTable(s),
      headerRow: toggleHeaderRow,
      mergeCells,
      splitCell,
    };
    this.commit(commands[action](state), 'structure');
    this.focusEditor();
  }

  setRowRepeat(expr: string | null): void {
    if (!this.editable()) return;
    this.commit(setRowEach(this.state(), expr), 'structure');
    this.focusEditor();
  }

  // ---------------------------------------------------------------- the chip and logic forms

  private openAtomForm(
    blockId: string,
    offset: number,
    element: HTMLElement,
  ): void {
    const block = this.state().blocks.find((b) => b.id === blockId);
    const found = atomAt(block, offset);
    if (!block || !found) return;
    this.editingMarkerState.set(null);
    this.editingAtomState.set({
      blockId,
      offset: found.offset,
      atom: found.atom,
    });
    this.formKind.set('variable');
    this.placeForm(element);
    this.formOpen.set(true);
  }

  private openMarkerForm(id: string): void {
    const block = this.state().blocks.find((b) => b.id === id);
    if (!block?.template) return;
    this.editingAtomState.set(null);
    this.editingMarkerState.set({ id, marker: block.template });
    this.formKind.set('logic');
    const element = this.surfaceRef().nativeElement.querySelector<HTMLElement>(
      `[${BLOCK_ATTRIBUTE}="${id}"]`,
    );
    if (element) this.placeForm(element);
    this.formOpen.set(true);
  }

  private placeForm(element: HTMLElement): void {
    const rect = element.getBoundingClientRect();
    const frame = this.frameRef().nativeElement.getBoundingClientRect();
    this.formAt.set({
      left: rect.left - frame.left,
      top: rect.bottom - frame.top,
    });
  }

  applyAtom(atom: AndesRichTextAtom | null): void {
    const editing = this.editingAtomState();
    if (!editing || !this.editable()) return;
    this.commit(
      updateVariable(this.state(), editing.blockId, editing.offset, atom),
      'structure',
    );
    this.closeForms();
    this.focusEditor();
  }

  applyMarker(marker: AndesRichTextTemplateMarker): void {
    const editing = this.editingMarkerState();
    if (!editing || !this.editable()) return;
    this.commit(setMarker(this.state(), editing.id, marker), 'structure');
    this.closeForms();
    this.focusEditor();
  }

  unwrapMarker(): void {
    const editing = this.editingMarkerState();
    if (!editing || !this.editable()) return;
    this.commit(unwrapLogic(this.state(), editing.id), 'structure');
    this.closeForms();
    this.focusEditor();
  }

  closeForms(): void {
    this.formOpen.set(false);
    this.editingAtomState.set(null);
    this.editingMarkerState.set(null);
  }

  protected onFormDrawerOpenChange(open: boolean): void {
    if (!open) this.closeForms();
  }

  protected formOpenChange(open: boolean): void {
    if (!open) {
      this.editingAtomState.set(null);
      this.editingMarkerState.set(null);
    }
  }

  protected pickSuggestion(
    entry: AndesTemplateVariableEntry | { path: string },
  ): void {
    const query = this.suggest();
    if (!query) return;
    this.suggest.set(null);
    this.commit(
      completeVariable(this.state(), query, {
        kind: 'variable',
        path: entry.path,
      }),
      'structure',
    );
  }

  // ---------------------------------------------------------------- images

  pickImageFiles(): void {
    this.replacing = undefined;
    this.picker()?.open();
  }

  /** Asks for a file that takes the place of an image. */
  pickReplacement(id: string): void {
    this.replacing = id;
    this.picker()?.open();
  }

  protected readonly beforePick = (file: File): boolean => {
    this.insertImageFiles([file], this.replacing);
    this.replacing = undefined;
    return false;
  };

  insertImageUrl(image: AndesRichTextImage): boolean {
    const src = andesRichTextSanitizeImageSrc(image.src);
    if (!src || !this.editable() || !this.policy().images) return false;
    this.commit(insertImage(this.state(), { ...image, src }), 'structure');
    this.announce(this.resolvedLabels().imageInserted);
    this.focusEditor();
    return true;
  }

  /** Checks, uploads (or embeds) and inserts image files at the caret. */
  insertImageFiles(files: readonly File[], replace?: string): void {
    if (!this.editable() || !this.policy().images) return;
    const labels = this.resolvedLabels();
    for (const file of files) {
      const fail = (message: string) => {
        const text = message
          .replace('{name}', file.name)
          .replace('{size}', formatBytes(this.imageMaxSize()));
        this.imageError.emit(text);
        const id = `upload-${++this.uploadCount}`;
        this.uploads.update((list) => [
          ...list,
          { id, name: file.name, progress: 0, error: text },
        ]);
      };
      if (!this.imageTypes().includes(file.type)) {
        fail(labels.imageWrongType);
        continue;
      }
      if (file.size > this.imageMaxSize()) {
        fail(labels.imageTooLarge);
        continue;
      }
      const id = `upload-${++this.uploadCount}`;
      const controller = new AbortController();
      this.uploadControllers.set(id, controller);
      this.uploads.update((list) => [
        ...list,
        { id, name: file.name, progress: 0 },
      ]);
      const at = this.state().selection;
      const progress = (fraction: number) =>
        this.uploads.update((list) =>
          list.map((u) =>
            u.id === id
              ? { ...u, progress: Math.max(0, Math.min(1, fraction)) }
              : u,
          ),
        );
      const handler = this.uploadHandler();
      const job: Promise<string> = handler
        ? handler(file, { signal: controller.signal, progress })
        : file.size > this.dataUrlMaxSize()
          ? Promise.reject(new Error('too-large'))
          : readAsDataUrl(file, controller.signal);
      job
        .then((url) => {
          if (controller.signal.aborted) return;
          this.finishUpload(id);
          const src = andesRichTextSanitizeImageSrc(url);
          if (!src) {
            fail(labels.imageUploadFailed);
            return;
          }
          if (replace) {
            const block = this.state().blocks.find((b) => b.id === replace);
            if (block?.image)
              this.updateObject(replace, { image: { ...block.image, src } });
            return;
          }
          const state = this.state();
          this.commit(
            insertImage(
              {
                ...state,
                selection:
                  at.focus.index < state.blocks.length ? at : state.selection,
              },
              { src, alt: '', align: 'center' },
            ),
            'structure',
          );
          this.announce(labels.imageInserted);
        })
        .catch((error: unknown) => {
          this.finishUpload(id);
          if (controller.signal.aborted) return;
          fail(
            !handler && error instanceof Error && error.message === 'too-large'
              ? labels.imageTooLarge.replace(
                  '{size}',
                  formatBytes(this.dataUrlMaxSize()),
                )
              : labels.imageUploadFailed,
          );
        });
    }
  }

  replaceImageFile(id: string, file: File): void {
    this.insertImageFiles([file], id);
  }

  private finishUpload(id: string): void {
    this.uploadControllers.delete(id);
    this.uploads.update((list) => list.filter((u) => u.id !== id));
  }

  protected cancelUpload(id: string): void {
    this.uploadControllers.get(id)?.abort();
    this.finishUpload(id);
  }

  protected dismissUpload(id: string): void {
    this.uploads.update((list) => list.filter((u) => u.id !== id));
  }

  protected uploadText(upload: AndesRichTextUpload): string {
    return (
      upload.error ??
      this.resolvedLabels().imageUploading.replace('{name}', upload.name)
    );
  }

  /** Dragging a resize handle of the selected image. */
  protected startResize(
    event: PointerEvent,
    block: AndesRichTextBlock,
    side: 1 | -1,
  ): void {
    if (!this.editable() || !block.image) return;
    event.preventDefault();
    event.stopPropagation();
    const figure = (event.target as HTMLElement).closest('figure');
    const img = figure?.querySelector('img');
    const startWidth =
      img?.getBoundingClientRect().width ?? block.image.width ?? 300;
    const max = this.surfaceRef().nativeElement.clientWidth;
    const startX = event.clientX;
    const rtl = this.isRightToLeft();
    const handle = event.target as HTMLElement;
    handle.setPointerCapture?.(event.pointerId);
    const move = (e: PointerEvent) => {
      const delta = (e.clientX - startX) * side * (rtl ? -1 : 1);
      this.resizing.set({
        id: block.id,
        width: Math.round(Math.max(32, Math.min(startWidth + delta, max))),
      });
    };
    const up = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      handle.removeEventListener('pointercancel', up);
      const done = this.resizing();
      this.resizing.set(null);
      const current = this.state().blocks.find((b) => b.id === block.id);
      if (done && current?.image) {
        this.commit(
          updateBlock(this.state(), block.id, {
            image: { ...current.image, width: done.width },
          }),
          'structure',
        );
      }
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
  }

  protected imageWidth(block: AndesRichTextBlock): number | null {
    const live = this.resizing();
    if (live && live.id === block.id) return live.width;
    return block.image?.align === 'full' ? null : (block.image?.width ?? null);
  }

  protected imageSrc(block: AndesRichTextBlock): string | null {
    const src = block.image?.src ?? '';
    if (src.startsWith('{{')) {
      // An image chosen by a variable: show its sample when there is one.
      const value = this.sampleValue(src.slice(2, src.indexOf('}}')).trim());
      return value ? andesRichTextSanitizeImageSrc(value) : null;
    }
    return andesRichTextSanitizeImageSrc(src);
  }

  /** Right click on an image, a table, a variable or another object; elsewhere, the browser's. */
  protected onContextMenu(event: MouseEvent): void {
    // Shift+F10 has already been answered by `openMenuFromKeyboard`.
    if (event.defaultPrevented) return;
    const target = event.target as HTMLElement | null;
    if (target && this.requestMenu(target, event.clientX, event.clientY)) {
      event.preventDefault();
    }
  }

  private openMenuFromKeyboard(): boolean {
    const surface = this.surfaceRef().nativeElement;
    const id = this.state().blocks[this.state().selection.focus.index]?.id;
    const block = surface.querySelector<HTMLElement>(
      `[${BLOCK_ATTRIBUTE}="${id}"]`,
    );
    const target =
      this.selectedObject() || this.inTable() ? block : this.chipAtCaret(block);
    if (!target) return false;
    const { left, top } = target.getBoundingClientRect();
    return this.requestMenu(target, left, top, 'keyboard');
  }

  /** The variable that ends or starts where the caret is. */
  private chipAtCaret(block: HTMLElement | null): HTMLElement | null {
    const { focus } = this.state().selection;
    const current = this.state().blocks[focus.index];
    if (!block || !atomAt(current, focus.offset)) return null;
    const chips = Array.from(
      block.querySelectorAll<HTMLElement>('[data-rte-atom]'),
    );
    return (
      chips.find((chip) => {
        const at = this.positionOfChip(chip);
        return (
          at &&
          atomAt(current, at.offset)?.offset ===
            atomAt(current, focus.offset)?.offset
        );
      }) ?? null
    );
  }

  private positionOfChip(
    chip: HTMLElement,
  ): { id: string; offset: number } | null {
    const id = chip
      .closest<HTMLElement>(`[${BLOCK_ATTRIBUTE}]`)
      ?.getAttribute(BLOCK_ATTRIBUTE);
    const parent = chip.parentNode;
    if (!id || !parent) return null;
    const at = domPointToModel(
      this.surfaceRef().nativeElement,
      this.state().blocks,
      parent,
      Array.prototype.indexOf.call(parent.childNodes, chip),
    );
    return at ? { id, offset: at.offset } : null;
  }

  /** Selects what is under the menu and asks for it; `false` where there is no object. */
  private requestMenu(
    target: HTMLElement,
    x: number,
    y: number,
    source: 'context-menu' | 'keyboard' = 'context-menu',
  ): boolean {
    if (!this.editable() || this.previewLocked()) return false;
    const chip = target.closest<HTMLElement>('[data-rte-atom]');
    if (chip) {
      const at = this.positionOfChip(chip);
      if (!at) return false;
      this.menuRequest.set({
        x,
        y,
        source,
        variable: this.variableActions(at.id, at.offset, chip),
      });
      return true;
    }
    const element = target.closest<HTMLElement>(`[${BLOCK_ATTRIBUTE}]`);
    const id = element?.getAttribute(BLOCK_ATTRIBUTE);
    const block = this.state().blocks.find((b) => b.id === id);
    if (!block) return false;
    if (isCell(block)) {
      // A caret or a selection already in that cell, or cells selected with it, stay.
      if (
        this.state().blocks[this.state().selection.focus.index] !== block &&
        !this.selectedCellIds().has(block.id)
      ) {
        this.placeCaretIn(block.id);
      } else {
        this.touched.set(true);
      }
    } else if (isTextBlock(block) || block.type === 'template') {
      return false;
    } else {
      this.placeCaretIn(block.id);
    }
    this.menuRequest.set({ x, y, source });
    return true;
  }

  private placeCaretIn(id: string): void {
    this.state.set(selectBlock(this.state(), id));
    this.requestFocus = true;
    this.surfaceRef().nativeElement.focus({ preventScroll: true });
    this.requestFocus = false;
    this.touched.set(true);
    this.selectionRequest.update((n) => n + 1);
  }

  private variableActions(
    blockId: string,
    offset: number,
    chip: HTMLElement,
  ): AndesRichTextObjectActions {
    const labels = this.resolvedLabels();
    return andesRichTextActions((entry) => [
      entry('edit', labels.variableEdit, () =>
        this.openAtomForm(blockId, offset, chip),
      ),
      entry(
        'remove',
        labels.variableRemove,
        () => {
          const block = this.state().blocks.find((b) => b.id === blockId);
          const found = atomAt(block, offset);
          if (!found) return;
          this.commit(
            updateVariable(this.state(), blockId, found.offset, null),
            'structure',
          );
          this.focusEditor();
        },
        true,
      ),
    ]);
  }

  protected onMenuItem(event: AndesContextMenuClickEvent): void {
    (event.context as AndesRichTextObjectActions).run(event.key);
  }

  protected readonly menuEntries = (context: unknown) => [
    ...(context as AndesRichTextObjectActions).items,
  ];

  protected selectObject(event: Event, block: AndesRichTextBlock): void {
    if (this.previewLocked()) return;
    if ((event.target as HTMLElement).closest('[data-rte-handle]')) return;
    event.preventDefault();
    this.state.set(selectBlock(this.state(), block.id));
    this.requestFocus = true;
    this.surfaceRef().nativeElement.focus({ preventScroll: true });
    this.requestFocus = false;
    this.selectionRequest.update((n) => n + 1);
  }

  protected onMarkerClick(event: Event, block: AndesRichTextBlock): void {
    event.preventDefault();
    if (!this.editable() || this.previewLocked()) return;
    this.openMarkerForm(block.id);
  }

  // ---------------------------------------------------------------- output

  /**
   * The content as HTML: the stored form (tokens as text, logic as comments), or with
   * `inlineStyles` every style inline, or with `emailSafe` a whole email. With `data` the
   * template is merged first.
   */
  getHtml(options: AndesRichTextGetHtmlOptions = {}): string {
    const blocks =
      options.data === undefined
        ? this.state().blocks
        : this.mergeBlocks(options.data);
    if (options.emailSafe) {
      const region = (html: string) =>
        options.data === undefined
          ? this.regionBlocks(html)
          : this.regionBlocks(this.mergeHtml(html, options.data));
      return andesRichTextToEmailHtml(blocks, {
        header: this.headerOn() ? region(this.header()) : undefined,
        footer: this.footerOn() ? region(this.footer()) : undefined,
        brand: this.brand(),
        newTabLinks: this.newTabLinks(),
        title: options.title ?? this.emailSubject(),
        preheader:
          options.preheader ??
          (options.data === undefined
            ? this.emailPreheader()
            : this.mergedPreheader()),
        width: this.emailWidth(),
        darkMode: options.darkMode,
        imageUrl: options.imageUrl,
      });
    }
    if (options.inlineStyles) {
      return andesRichTextToInlineHtml(blocks, {
        brand: this.brand(),
        newTabLinks: this.newTabLinks(),
        imageUrl: options.imageUrl,
      });
    }
    return andesRichTextToHtml(blocks, { newTabLinks: this.newTabLinks() });
  }

  /** HTML merged with `data`, the page tokens kept for the print page. */
  private mergeHtml(html: string, data: unknown): string {
    if (html.trim() === '') return '';
    const kept = html
      .split('{{ system.pages }}')
      .join('\u0002')
      .split('{{ system.page }}')
      .join('\u0001');
    const merged = this.engine().render(kept, data, {
      escape: 'html',
      locale: this.locale(),
    });
    return merged
      .split('\u0001')
      .join('{{ system.page }}')
      .split('\u0002')
      .join('{{ system.pages }}');
  }

  /** The document merged with `data`, as blocks (sanitised through the HTML reader). */
  private mergeBlocks(data: unknown): AndesRichTextBlock[] {
    const html = this.engine().render(this.templateSource(), data, {
      escape: 'html',
      locale: this.locale(),
    });
    return applyPolicy(andesRichTextFromHtml(html), {
      ...this.policy(),
      variables: false,
    });
  }

  /** The merged document as HTML (the preview, as a string). */
  renderHtml(
    data: unknown = this.sampleData(),
    options: Omit<AndesRichTextGetHtmlOptions, 'data'> = {},
  ): string {
    return this.getHtml({ ...options, data });
  }

  /** The plain-text alternative (tokens kept, or merged with `data`). */
  getPlainText(data?: unknown): string {
    const blocks =
      data === undefined ? this.state().blocks : this.mergeBlocks(data);
    return andesRichTextToPlainText(blocks);
  }

  /** Opens the browser's print dialog (and "Save as PDF") for the document on its page. */
  print(data?: unknown): void {
    const blocks =
      data === undefined ? this.state().blocks : this.mergeBlocks(data);
    const region = (html: string) =>
      this.regionBlocks(data === undefined ? html : this.mergeHtml(html, data));
    const first = this.differentFirstPage();
    this.printHtml.set(
      andesRichTextToPrintHtml(blocks, {
        header: this.headerOn() ? region(this.header()) : undefined,
        footer: this.footerOn() ? region(this.footer()) : undefined,
        ...(first
          ? {
              firstHeader: region(this.firstPageHeader()),
              firstFooter: region(this.firstPageFooter()),
            }
          : {}),
        brand: this.brand(),
        page: this.page(),
        title: this.emailSubject(),
        newTabLinks: this.newTabLinks(),
        marginBoxes: this.drawsMarginBoxes(),
      }),
    );
  }

  /** Whether this engine draws `@page` margin boxes: one that does not drops the rule. */
  private drawsMarginBoxes(): boolean {
    const view = this.host.nativeElement.ownerDocument.defaultView;
    try {
      const sheet = view && new view.CSSStyleSheet();
      sheet?.replaceSync("@page{@top-center{content:'x'}}");
      return !!sheet?.cssRules[0]?.cssText.includes('@top-center');
    } catch {
      return false;
    }
  }

  protected onPrintFrameLoad(): void {
    const frame = this.printFrame()?.nativeElement;
    if (!frame || this.printHtml() === null || !frame.contentWindow) return;
    try {
      frame.contentWindow.print();
    } finally {
      this.later(() => this.printHtml.set(null), 1000);
    }
  }

  // ---------------------------------------------------------------- template helpers

  /** Deferred work, cancelled with the component. */
  private later(run: () => void, delay = 0): void {
    const timer = setTimeout(() => {
      this.pending.delete(timer);
      run();
    }, delay);
    this.pending.add(timer);
  }

  private isRightToLeft(): boolean {
    const surface = this.surfaceRef().nativeElement;
    const view = surface.ownerDocument.defaultView;
    return view?.getComputedStyle(surface).direction === 'rtl';
  }

  protected choosePreviewDevice(value: unknown): void {
    if (value === 'desktop' || value === 'mobile') {
      this.previewDevice.set(value);
    }
  }

  protected choosePreviewTheme(value: unknown): void {
    if (value === 'light' || value === 'dark') {
      this.previewTheme.set(value);
    }
  }

  protected choosePreviewFormat(value: unknown): void {
    if (value === 'html' || value === 'text') {
      this.previewFormat.set(value);
    }
  }

  protected chooseTemplateCategory(value: unknown): void {
    this.templateCategory.set(typeof value === 'string' ? value : '');
  }

  protected marksOf(run: AndesRichTextRun): string {
    return run.marks.join(' ');
  }

  protected needsFiller(block: AndesRichTextBlock): boolean {
    const last = block.runs[block.runs.length - 1];
    return !last || last.text.endsWith('\n');
  }

  protected readonly rootClasses = computed(() =>
    clsx(
      'andes-rte',
      `andes-rte--${this.resolvedSize()}`,
      `andes-rte--${this.resolvedVariant()}`,
      this.isInvalid() && 'andes-rte--invalid',
      !this.isInvalid() &&
        this.resolvedStatus() === 'warning' &&
        'andes-rte--warning',
      this.isDisabled() && 'andes-rte--disabled',
      this.readonly() && 'andes-rte--readonly',
      `andes-rte--mode-${this.shownMode()}`,
      this.brand() && 'andes-rte--branded',
      this.previewLocked() && 'andes-rte--preview',
      this.toolbarPosition() === 'bottom' && 'andes-rte--toolbar-bottom',
    ),
  );

  protected readonly watermarkText = computed(() =>
    this.previewOn() && this.shownMode() === 'document'
      ? this.watermark()
      : undefined,
  );

  /** What the styles of the writing area hang from, which nested region editors do not share. */
  protected readonly mainClasses = computed(() =>
    clsx(
      `andes-rte__main--${this.shownMode()}`,
      this.brand() && 'andes-rte__main--branded',
    ),
  );

  /** The header and footer regions show in the document and email modes. */
  protected readonly regionsOn = computed(() => this.shownMode() !== 'text');

  protected readonly frameStyle = computed(() => ({
    ...this.brandStyle(),
    ...this.pageStyle(),
  }));

  protected readonly deviceOptions = computed(() =>
    offered(this.previewControls().devices, [
      { value: 'desktop', label: this.resolvedLabels().previewDesktop },
      { value: 'mobile', label: this.resolvedLabels().previewMobile },
    ]),
  );
  protected readonly themeOptions = computed(() =>
    offered(this.previewControls().themes, [
      { value: 'light', label: this.resolvedLabels().previewLight },
      { value: 'dark', label: this.resolvedLabels().previewDark },
    ]),
  );
  protected readonly formatOptions = computed(() =>
    offered(this.previewControls().formats, [
      { value: 'html', label: this.resolvedLabels().previewEmail },
      { value: 'text', label: this.resolvedLabels().previewPlainText },
    ]),
  );
  /** What the preview shows: the chosen value while it is offered, else the first offered. */
  protected readonly shownDevice = computed(() =>
    shown(this.previewDevice(), this.deviceOptions()),
  );
  protected readonly shownTheme = computed(() =>
    shown(this.previewTheme(), this.themeOptions()),
  );
  protected readonly shownFormat = computed(() =>
    shown(this.previewFormat(), this.formatOptions()),
  );
  protected readonly previewWidth = computed(() => {
    const controls = this.previewControls();
    return this.shownDevice() === 'mobile'
      ? (controls.mobileWidth ?? 375)
      : (controls.desktopWidth ?? this.emailWidth());
  });

  protected columnTemplate(group: RenderGroup): string {
    const region = group.region;
    if (!region) return '';
    const live = this.columnDrag();
    const widths =
      live && live.id === region.id
        ? live.widths
        : (region.widths ?? new Array(region.cols).fill(100 / region.cols));
    return widths
      .map((w) => `minmax(0, ${Math.round(w * 10) / 10}fr)`)
      .join(' ');
  }

  /** The widths of a columns row while its divider is dragged. */
  protected readonly columnDrag = signal<{
    id: string;
    widths: number[];
  } | null>(null);

  /** Dragging the divider after column `col` moves width between it and the next column. */
  protected startColumnResize(
    event: PointerEvent,
    group: RenderGroup,
    col: number,
  ): void {
    const region = group.region;
    if (!region || !this.editable()) return;
    event.preventDefault();
    event.stopPropagation();
    const handle = event.target as HTMLElement;
    const row = handle.closest<HTMLElement>('.andes-rte__columns');
    const total = row?.getBoundingClientRect().width ?? 1;
    const start = region.widths
      ? [...region.widths]
      : new Array(region.cols).fill(100 / region.cols);
    const startX = event.clientX;
    const rtl = this.isRightToLeft();
    handle.setPointerCapture?.(event.pointerId);
    const move = (e: PointerEvent) => {
      const delta = (((e.clientX - startX) * (rtl ? -1 : 1)) / total) * 100;
      const pair = start[col] + start[col + 1];
      const left = Math.max(10, Math.min(start[col] + delta, pair - 10));
      const widths = [...start];
      widths[col] = Math.round(left * 10) / 10;
      widths[col + 1] = Math.round((pair - left) * 10) / 10;
      this.columnDrag.set({ id: region.id, widths });
    };
    const up = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      handle.removeEventListener('pointercancel', up);
      const done = this.columnDrag();
      this.columnDrag.set(null);
      if (done) {
        this.commit(
          setColumnsLayout(this.state(), region.id, { widths: done.widths }),
          'structure',
        );
      }
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
  }

  protected signatureImage(block: AndesRichTextBlock): string | null {
    const src = block.signature?.image;
    return src ? andesRichTextSanitizeImageSrc(src) : null;
  }

  /** A signature line's text: its tokens merged with the sample data when values are shown. */
  protected signatureText(text: string | undefined): string {
    if (!text) return '';
    if (this.variableDisplay() === 'value' || this.previewLocked()) {
      return this.mergeText(text);
    }
    // Names: each token shown by its variable's label, like a chip.
    let out = '';
    let from = 0;
    for (const token of andesTemplateTokens(text)) {
      const variable = andesTemplateParseVariable(token.inner);
      out += text.slice(from, token.start);
      out += variable
        ? `{{${this.variableLabel(variable.path) ?? variable.path}}}`
        : text.slice(token.start, token.end);
      from = token.end;
    }
    return out + text.slice(from);
  }

  protected readonly tocEntries = computed(() =>
    headingEntries(this.state().blocks),
  );

  /** The headings as the links of the outline, each level under the one above it. */
  protected readonly outlineItems = computed<AndesAnchorItem[]>(() => {
    const items: AndesAnchorItem[] = [];
    const open: { level: number; item: AndesAnchorItem }[] = [];
    // The blocks on screen: a preview draws the merged document, with blocks of its own.
    for (const heading of headingEntries(this.documentBlocks())) {
      if (!heading.text.trim()) continue;
      const item = {
        key: heading.id,
        href: `#${this.headingId(heading.id)}`,
        title: heading.text,
      };
      while ((open.at(-1)?.level ?? 0) >= heading.level) open.pop();
      const parent = open.at(-1)?.item;
      if (parent) (parent.children ??= []).push(item);
      else items.push(item);
      open.push({ level: heading.level, item });
    }
    return items;
  });
  protected readonly outlineOn = computed(
    () => this.showOutline() && this.shownMode() === 'document',
  );
  /** What scrolls under the outline: the body when the screen bounds it, else the page. */
  protected readonly outlineContainer = (): Window | HTMLElement | null => {
    const body = this.surfaceRef().nativeElement.parentElement;
    return body && body.scrollHeight > body.clientHeight
      ? body
      : this.host.nativeElement.ownerDocument.defaultView;
  };

  protected headingId(blockId: string): string {
    return `${this.hintId}-${blockId}`;
  }

  protected layoutStyle(block: AndesRichTextBlock): Record<string, string> {
    const out: Record<string, string> = {};
    const indent = (block.indent ?? 0) * 2;
    if (block.hanging) {
      out['padding-inline-start'] = `${indent + 2}em`;
      out['text-indent'] = '-2em';
    } else if (indent > 0) {
      out['margin-inline-start'] = `${indent}em`;
    }
    if (block.spaceBefore !== undefined)
      out['margin-block-start'] = `${block.spaceBefore}px`;
    if (block.spaceAfter !== undefined)
      out['margin-block-end'] = `${block.spaceAfter}px`;
    return out;
  }

  protected isSelected(block: AndesRichTextBlock): boolean {
    return this.touched() && this.selectedObject()?.id === block.id;
  }

  protected hasWidths(group: RenderGroup): boolean {
    return (group.widths ?? []).some((width) => width !== null);
  }

  protected spacerHeightOf(block: AndesRichTextBlock): number {
    return spacerHeight(block);
  }

  protected thumbOf(template: AndesRichTextTemplate): string | null {
    const src = andesRichTextSanitizeImageSrc(template.thumbnail);
    return src ? `url("${src.replace(/"/g, '%22')}")` : null;
  }

  protected readonly announcementText = this.announcement;
  protected readonly hintIdValue = this.hintId;
  protected readonly hintText = computed(() => this.resolvedLabels().tabHint);
  protected readonly anchorPosition = computed(() => {
    const at = this.bubbleAt();
    return at ? { left: at.left, top: at.top } : { left: 0, top: 0 };
  });
}
