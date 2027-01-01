import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideColumns3,
  lucidePilcrow,
  lucideSignature,
  lucideAlignCenter,
  lucideAlignJustify,
  lucideAlignLeft,
  lucideAlignRight,
  lucideBaseline,
  lucideBlocks,
  lucideBraces,
  lucideEye,
  lucideGitBranch,
  lucideHighlighter,
  lucideImage,
  lucideLayoutTemplate,
  lucidePalette,
  lucideSeparatorHorizontal,
  lucideTable,
  lucideVariable,
  lucideX,
} from '@ng-icons/lucide';

import { AndesButton } from '../button';
import {
  AndesColorPicker,
  AndesColorPickerTrigger,
  AndesColorPreset,
} from '../color-picker';
import {
  AndesDropdownMenu,
  AndesDropdownMenuClickEvent,
  AndesDropdownMenuItemDef,
  AndesDropdownMenuTrigger,
} from '../dropdown-menu';
import {
  AndesFormError,
  AndesFormField,
  provideAndesFieldBoundary,
} from '../form-field';
import { AndesInput } from '../input';
import { AndesPopover } from '../popover';
import { AndesPopoverContent } from '../popover';
import { AndesPopoverTrigger } from '../popover';
import { AndesToggle } from '../toggle';
import { AndesTooltip } from '../tooltip';
import { AndesTooltipTrigger } from '../tooltip';
import { AndesUploadDragger } from '../upload';
import {
  ANDES_RICH_TEXT_HOST,
  AndesRichTextDocumentHost,
  AndesRichTextLabels,
  AndesRichTextToolbarItem,
} from './rich-text-editor-types';
import type { AndesRichTextAlign } from './rich-text-model';
import { AndesTemplateVariableEntry } from './rich-text-template';
import { andesRichTextSanitizeImageSrc } from './rich-text-url';
import { AndesRichTextVariableList } from './rich-text-variable-list';

/** The toolbar items this component draws. */
export type AndesRichTextDocumentToolKey = Extract<
  AndesRichTextToolbarItem,
  | 'align'
  | 'textColor'
  | 'highlight'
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
>;

export const ANDES_RICH_TEXT_DOCUMENT_TOOLS: readonly AndesRichTextDocumentToolKey[] =
  [
    'align',
    'textColor',
    'highlight',
    'image',
    'table',
    'variable',
    'logic',
    'templates',
    'snippets',
    'brand',
    'pageBreak',
    'variableDisplay',
    'preview',
    'columns',
    'signature',
    'paragraph',
  ];

const ALIGN_ICONS: Record<AndesRichTextAlign, string> = {
  left: 'lucideAlignLeft',
  center: 'lucideAlignCenter',
  right: 'lucideAlignRight',
  justify: 'lucideAlignJustify',
};

const TABLE_GRID = 6;

/**
 * One document tool of the toolbar: alignment and colour menus, the image panel (upload, drop
 * or address), the table size grid, the variable picker, the logic, snippet and brand menus,
 * and the template, page break, sample value and preview buttons. Each is built from library
 * components and carries `data-rte-tool`, so the toolbar's arrow keys reach it.
 */
@Component({
  selector: 'andes-rich-text-document-tool',
  imports: [
    AndesButton,
    AndesColorPicker,
    AndesColorPickerTrigger,
    AndesDropdownMenu,
    AndesDropdownMenuTrigger,
    AndesFormError,
    AndesFormField,
    AndesInput,
    AndesPopover,
    AndesPopoverContent,
    AndesPopoverTrigger,
    AndesRichTextVariableList,
    AndesToggle,
    AndesTooltip,
    AndesTooltipTrigger,
    AndesUploadDragger,
    NgIcon,
    NgTemplateOutlet,
  ],
  viewProviders: [
    provideAndesFieldBoundary(),
    provideIcons({
      lucideColumns3,
      lucidePilcrow,
      lucideSignature,
      lucideAlignCenter,
      lucideAlignJustify,
      lucideAlignLeft,
      lucideAlignRight,
      lucideBaseline,
      lucideBlocks,
      lucideBraces,
      lucideEye,
      lucideGitBranch,
      lucideHighlighter,
      lucideImage,
      lucideLayoutTemplate,
      lucidePalette,
      lucideSeparatorHorizontal,
      lucideTable,
      lucideVariable,
      lucideX,
    }),
  ],
  templateUrl: './rich-text-document-tool.html',
  styleUrl: './rich-text-document-tool.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-slot': 'rich-text-document-tool', style: 'display: contents' },
})
export class AndesRichTextDocumentTool {
  protected readonly editor = inject(
    ANDES_RICH_TEXT_HOST,
  ) as AndesRichTextDocumentHost;

  readonly tool = input.required<AndesRichTextDocumentToolKey>();
  readonly size = input<'sm' | 'md'>('sm');

  protected readonly labels = computed<AndesRichTextLabels>(() =>
    this.editor.labelStrings(),
  );
  protected readonly iconSize = computed(() =>
    this.size() === 'sm' ? 'icon-sm' : 'icon',
  );
  protected readonly disabled = computed(
    () =>
      !this.editor.editable() ||
      (this.editor.previewLocked() && this.tool() !== 'preview'),
  );

  // Panels.
  protected readonly imageOpen = signal(false);
  protected readonly tableOpen = signal(false);
  protected readonly variablesOpen = signal(false);
  protected readonly colorOpen = signal(false);

  // The image panel's address form.
  protected readonly imageUrl = signal('');
  protected readonly imageAlt = signal('');
  protected readonly imageError = signal(false);

  // The table grid.
  protected readonly gridRows = signal(0);
  protected readonly gridCols = signal(0);
  protected readonly grid = Array.from(
    { length: TABLE_GRID * TABLE_GRID },
    (_, i) => ({
      row: Math.floor(i / TABLE_GRID) + 1,
      col: (i % TABLE_GRID) + 1,
    }),
  );
  protected readonly gridLabel = computed(() =>
    this.gridRows() === 0
      ? this.labels().tableInsert
      : this.labels()
          .tableSize.replace('{rows}', String(this.gridRows()))
          .replace('{cols}', String(this.gridCols())),
  );

  protected readonly alignIcon = computed(
    () => ALIGN_ICONS[this.editor.alignment()],
  );

  private readonly leftIcon = viewChild<TemplateRef<unknown>>('alignLeftIcon');
  private readonly centerIcon =
    viewChild<TemplateRef<unknown>>('alignCenterIcon');
  private readonly rightIcon =
    viewChild<TemplateRef<unknown>>('alignRightIcon');
  private readonly justifyIcon =
    viewChild<TemplateRef<unknown>>('alignJustifyIcon');
  private readonly alignIcons = {
    left: this.leftIcon,
    center: this.centerIcon,
    right: this.rightIcon,
    justify: this.justifyIcon,
  };
  /** Bumped by each choice, so a menu shows the document again after marking its own. */
  private readonly chosen = signal(0);

  protected readonly alignItems = computed<AndesDropdownMenuItemDef[]>(() => {
    const l = this.labels();
    const names: [AndesRichTextAlign, string][] = [
      ['left', l.alignLeft],
      ['center', l.alignCenter],
      ['right', l.alignRight],
      ['justify', l.alignJustify],
    ];
    return names.map(([key, label]) => {
      const icon = this.alignIcons[key]();
      return { key, label, ...(icon ? { icon } : {}) };
    });
  });

  protected readonly alignSelected = computed<readonly string[]>(() => {
    this.chosen();
    return [this.editor.alignment()];
  });

  protected readonly logicItems = computed<AndesDropdownMenuItemDef[]>(() => {
    const l = this.labels();
    return [
      { key: 'if', label: l.logicIf },
      { key: 'each', label: l.logicEach },
      { key: 'else', label: l.logicElse },
    ];
  });

  protected readonly snippetItems = computed<AndesDropdownMenuItemDef[]>(() =>
    this.editor.snippetList().map((snippet) => ({
      key: snippet.id,
      label: snippet.label,
      ...(snippet.description ? { extra: snippet.description } : {}),
    })),
  );

  protected readonly brandItems = computed<AndesDropdownMenuItemDef[]>(() => {
    const l = this.labels();
    const brand = this.editor.brandValue();
    return [
      { key: 'logo', label: l.brandLogo, disabled: !brand?.logo?.src },
      { key: 'header', label: l.brandHeader },
      { key: 'footer', label: l.brandFooter },
      { type: 'divider' },
      { key: 'button', label: l.brandButton },
      { key: 'divider', label: l.brandDivider },
      { key: 'social', label: l.brandSocial, disabled: !brand?.social?.length },
      { key: 'spacer', label: l.brandSpacer },
    ];
  });

  protected readonly colorPresets = computed<AndesColorPreset[]>(() => {
    const all = this.editor.swatches();
    const group = (label: string, brand: boolean): AndesColorPreset => ({
      label,
      collapsible: false,
      colors: all.filter((s) => s.brand === brand).map((s) => s.color),
    });
    return [
      group(this.labels().brandColors, true),
      group(this.labels().colors, false),
    ].filter((preset) => preset.colors?.length);
  });
  /** The ink a highlight sits behind, for the contrast check. */
  protected readonly textInk = '#0f172a';

  protected readonly columnItems = computed<AndesDropdownMenuItemDef[]>(() => {
    const l = this.labels();
    return [
      { key: '2', label: l.columns2 },
      { key: '3', label: l.columns3 },
      { key: '4', label: l.columns4 },
      { type: 'divider' },
      { key: '30-70', label: l.columns3070 },
      { key: '70-30', label: l.columns7030 },
      { key: '25-50-25', label: l.columns255025 },
    ];
  });

  protected readonly signatureItems = computed<AndesDropdownMenuItemDef[]>(
    () => {
      const l = this.labels();
      return [
        { key: '1', label: l.signatureOne },
        { key: '2', label: l.signatureTwo },
        { key: '3', label: l.signatureThree },
      ];
    },
  );

  protected readonly paragraphItems = computed<AndesDropdownMenuItemDef[]>(
    () => {
      const l = this.labels();
      return [
        { key: 'indent', label: l.indentMore },
        { key: 'outdent', label: l.indentLess },
        { key: 'hanging', label: l.hangingIndent },
        { type: 'divider' },
        { key: 'space-none', label: l.spacingNone },
        { key: 'space-small', label: l.spacingSmall },
        { key: 'space-large', label: l.spacingLarge },
        { type: 'divider' },
        { key: 'keep', label: l.keepWithNext },
        { key: 'break', label: l.breakBefore },
        { type: 'divider' },
        { key: 'tone-info', label: l.calloutInfo },
        { key: 'tone-success', label: l.calloutSuccess },
        { key: 'tone-warning', label: l.calloutWarning },
        { key: 'tone-danger', label: l.calloutDanger },
        { key: 'tone-neutral', label: l.calloutNeutral },
        { key: 'tone-none', label: l.calloutNone },
        { type: 'divider' },
        { key: 'toc', label: l.tocInsert },
      ];
    },
  );

  protected onMenu(kind: string, event: AndesDropdownMenuClickEvent): void {
    const key = event.key;
    if (kind === 'columns') {
      this.editor.insertColumns(key);
    } else if (kind === 'signature') {
      this.editor.insertSignatures(Number(key));
    } else if (kind === 'paragraph') {
      const layout = this.editor.currentLayout();
      const patches: Record<string, Record<string, unknown>> = {
        indent: { indent: 1 },
        outdent: { indent: -1 },
        hanging: { hanging: !layout?.hanging },
        'space-none': { spaceBefore: 0, spaceAfter: 0 },
        'space-small': { spaceBefore: 4, spaceAfter: 4 },
        'space-large': { spaceBefore: 16, spaceAfter: 16 },
        keep: { keepNext: !layout?.keepNext },
        break: { breakBefore: !layout?.breakBefore },
        'tone-info': { tone: 'info' },
        'tone-success': { tone: 'success' },
        'tone-warning': { tone: 'warning' },
        'tone-danger': { tone: 'danger' },
        'tone-neutral': { tone: 'neutral' },
        'tone-none': { tone: null },
      };
      if (key === 'toc') {
        this.editor.insertToc();
      } else if (patches[key]) {
        this.editor.applyLayout(patches[key]);
      }
    } else if (kind === 'logic') {
      this.onLogic(event);
    } else if (kind === 'brand') {
      this.onBrand(event);
    } else {
      this.onSnippet(event);
    }
  }

  protected tip(label: keyof AndesRichTextLabels): string {
    return this.labels()[label];
  }

  protected onAlign(event: AndesDropdownMenuClickEvent): void {
    this.chosen.update((n) => n + 1);
    this.editor.run({ type: 'align', align: event.key as AndesRichTextAlign });
  }

  protected onLogic(event: AndesDropdownMenuClickEvent): void {
    this.editor.insertLogic(event.key as 'if' | 'each' | 'else');
  }

  protected onSnippet(event: AndesDropdownMenuClickEvent): void {
    const snippet = this.editor
      .snippetList()
      .find((item) => item.id === event.key);
    if (snippet) {
      this.editor.insertSnippet(snippet);
    }
  }

  protected onBrand(event: AndesDropdownMenuClickEvent): void {
    this.editor.insertBrandBlock(
      event.key as
        | 'logo'
        | 'header'
        | 'footer'
        | 'button'
        | 'divider'
        | 'social'
        | 'spacer',
    );
  }

  protected onColor(color: unknown): void {
    this.editor.applyColor(
      this.tool() === 'highlight' ? 'highlight' : 'color',
      color === null ? null : String(color),
      // The picker stays in use: the text takes the focus back when it closes.
      this.colorOpen(),
    );
  }

  protected onColorOpen(open: boolean): void {
    this.colorOpen.set(open);
    if (!open) {
      this.editor.focusEditor();
    }
  }

  protected readonly beforeUpload = (file: File): boolean => {
    this.editor.insertImageFiles([file]);
    this.imageOpen.set(false);
    return false;
  };

  protected insertImageUrl(): void {
    const src = andesRichTextSanitizeImageSrc(this.imageUrl());
    if (!src || src.startsWith('data:')) {
      this.imageError.set(true);
      return;
    }
    if (
      this.editor.insertImageUrl({
        src,
        alt: this.imageAlt().trim(),
        align: 'center',
      })
    ) {
      this.imageUrl.set('');
      this.imageAlt.set('');
      this.imageError.set(false);
      this.imageOpen.set(false);
    }
  }

  protected onImageOpen(open: boolean): void {
    if (open) {
      this.imageError.set(false);
    }
  }

  protected insertTable(rows: number, cols: number): void {
    this.editor.insertTable(rows, cols);
    this.tableOpen.set(false);
    this.gridRows.set(0);
    this.gridCols.set(0);
  }

  protected hoverCell(row: number, col: number): void {
    this.gridRows.set(row);
    this.gridCols.set(col);
  }

  /** The pointer and the keyboard mark one rectangle: a focused cell follows the pointer. */
  protected pointAt(event: Event, row: number, col: number): void {
    const cell = event.currentTarget as HTMLElement;
    this.hoverCell(row, col);
    if (cell.parentElement?.contains(cell.ownerDocument.activeElement)) {
      cell.querySelector('button')?.focus();
    }
  }

  protected leaveGrid(event: Event): void {
    const grid = event.currentTarget as HTMLElement;
    const focused = grid
      .querySelector(':focus')
      ?.closest('[data-cell]')
      ?.getAttribute('data-cell');
    const [row, col] = focused?.split('-').map(Number) ?? [0, 0];
    this.hoverCell(row ?? 0, col ?? 0);
  }

  protected onGridKey(event: KeyboardEvent, row: number, col: number): void {
    let r = row;
    let c = col;
    switch (event.key) {
      case 'ArrowRight':
        c = Math.min(col + 1, TABLE_GRID);
        break;
      case 'ArrowLeft':
        c = Math.max(col - 1, 1);
        break;
      case 'ArrowDown':
        r = Math.min(row + 1, TABLE_GRID);
        break;
      case 'ArrowUp':
        r = Math.max(row - 1, 1);
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.hoverCell(r, c);
    const host = (event.currentTarget as HTMLElement).closest(
      '.andes-rte-tool__grid',
    );
    host?.querySelector<HTMLElement>(`[data-cell="${r}-${c}"] button`)?.focus();
  }

  protected pickVariable(
    entry: AndesTemplateVariableEntry | { path: string },
  ): void {
    this.editor.insertVariable({ kind: 'variable', path: entry.path });
    this.variablesOpen.set(false);
  }

  protected toggleDisplay(): void {
    this.editor.setVariableDisplay(
      this.editor.variableDisplayMode() === 'value' ? 'name' : 'value',
    );
  }

  protected togglePreview(): void {
    this.editor.setPreview(!this.editor.previewOn());
  }

  protected stop(event: Event): void {
    event.stopPropagation();
  }
}
