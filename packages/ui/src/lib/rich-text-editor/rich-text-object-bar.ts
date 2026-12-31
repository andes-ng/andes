import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideAlignVerticalJustifyCenter,
  lucideAlignVerticalJustifyEnd,
  lucideAlignVerticalJustifyStart,
  lucideColumns3,
  lucideSquare,
  lucideUngroup,
  lucideAlignCenter,
  lucideAlignLeft,
  lucideAlignRight,
  lucideArrowDownToLine,
  lucideArrowLeftToLine,
  lucideArrowRightToLine,
  lucideArrowUpToLine,
  lucideColumns2,
  lucideImageUp,
  lucideMaximize2,
  lucideMinus,
  lucidePanelTop,
  lucidePencil,
  lucideRepeat,
  lucideRows2,
  lucideTrash2,
  lucideTriangleAlert,
  lucideWrapText,
} from '@ng-icons/lucide';

import { AndesButton } from '../button';
import {
  AndesDropdownMenu,
  AndesDropdownMenuClickEvent,
  AndesDropdownMenuItemDef,
  AndesDropdownMenuTrigger,
} from '../dropdown-menu';
import { provideAndesFieldBoundary } from '../form-field';
import { AndesInput } from '../input';
import { AndesInputNumber } from '../input-number';
import { AndesPopover } from '../popover';
import { AndesPopoverContent } from '../popover';
import { AndesPopoverTrigger } from '../popover';
import { AndesSelect } from '../select';
import { AndesToggle } from '../toggle';
import { AndesTooltip } from '../tooltip';
import { AndesTooltipTrigger } from '../tooltip';
import { AndesUpload } from '../upload';
import {
  ANDES_RICH_TEXT_HOST,
  AndesRichTextDocumentHost,
  AndesRichTextLabels,
} from './rich-text-editor-types';
import type {
  AndesRichTextAlign,
  AndesRichTextBlock,
  AndesRichTextImageAlign,
} from './rich-text-model';
import { andesTemplateEachParts } from './rich-text-template';
import { andesRichTextSanitizeLink } from './rich-text-url';

/** What the bar can ask the editor to do to the table the caret is in. */
export type AndesRichTextTableAction =
  | 'rowAbove'
  | 'rowBelow'
  | 'columnBefore'
  | 'columnAfter'
  | 'deleteRow'
  | 'deleteColumn'
  | 'deleteTable'
  | 'headerRow';

/** The editor members the bar uses on top of the document host. */
export interface AndesRichTextObjectHost extends AndesRichTextDocumentHost {
  readonly tableInfo: () => {
    readonly header: boolean;
    readonly each: string | null;
  } | null;
  tableAction(action: AndesRichTextTableAction): void;
  setRowRepeat(expr: string | null): void;
  readonly regionInfo: () => AndesRichTextBlock['region'] | null;
  columnsAction(action: string): void;
  replaceImageFile(id: string, file: File): void;
}

/**
 * The bar over the selected object: an image (alignment, width, alternative text, caption,
 * link, replace, remove), a button, a spacer, social links or a page break, or the table the
 * caret is in (rows, columns, header row, a repeated row, cell alignment, remove). It floats
 * above the object and is made of library components only.
 */
@Component({
  selector: 'andes-rich-text-object-bar',
  imports: [
    AndesButton,
    AndesDropdownMenu,
    AndesDropdownMenuTrigger,
    AndesInput,
    AndesInputNumber,
    AndesPopover,
    AndesPopoverContent,
    AndesPopoverTrigger,
    AndesSelect,
    AndesToggle,
    AndesTooltip,
    AndesTooltipTrigger,
    AndesUpload,
    NgIcon,
    NgTemplateOutlet,
  ],
  viewProviders: [
    provideAndesFieldBoundary(),
    provideIcons({
      lucideAlignVerticalJustifyCenter,
      lucideAlignVerticalJustifyEnd,
      lucideAlignVerticalJustifyStart,
      lucideColumns3,
      lucideSquare,
      lucideUngroup,
      lucideAlignCenter,
      lucideAlignLeft,
      lucideAlignRight,
      lucideArrowDownToLine,
      lucideArrowLeftToLine,
      lucideArrowRightToLine,
      lucideArrowUpToLine,
      lucideColumns2,
      lucideImageUp,
      lucideMaximize2,
      lucideMinus,
      lucidePanelTop,
      lucidePencil,
      lucideRepeat,
      lucideRows2,
      lucideTrash2,
      lucideTriangleAlert,
      lucideWrapText,
    }),
  ],
  templateUrl: './rich-text-object-bar.html',
  styleUrl: './rich-text-object-bar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-slot': 'rich-text-object-bar' },
})
export class AndesRichTextObjectBar {
  protected readonly editor = inject(
    ANDES_RICH_TEXT_HOST,
  ) as AndesRichTextObjectHost;

  /** The selected object block, or `null` for the table bar. */
  readonly block = input<AndesRichTextBlock | null>(null);
  readonly table = input(false);
  /** The bar of the columns row the caret is in. */
  readonly columns = input(false);

  protected readonly regionState = computed(() =>
    this.columns() ? this.editor.regionInfo() : null,
  );

  protected readonly presetItems = computed<AndesDropdownMenuItemDef[]>(() => {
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

  protected readonly valignOptions = computed(() => {
    const l = this.labels();
    return [
      {
        value: 'top',
        icon: 'lucideAlignVerticalJustifyStart',
        label: l.columnsTop,
      },
      {
        value: 'middle',
        icon: 'lucideAlignVerticalJustifyCenter',
        label: l.columnsMiddle,
      },
      {
        value: 'bottom',
        icon: 'lucideAlignVerticalJustifyEnd',
        label: l.columnsBottom,
      },
    ];
  });

  protected readonly lineItems = computed<AndesDropdownMenuItemDef[]>(() => {
    const l = this.labels();
    return [
      { key: 'solid', label: l.signatureLineSolid },
      { key: 'dashed', label: l.signatureLineDashed },
      { key: 'none', label: l.signatureLineNone },
    ];
  });

  // The signature form.
  protected readonly sigName = signal('');
  protected readonly sigRole = signal('');
  protected readonly sigDate = signal('');
  protected readonly sigImage = signal('');

  protected onPreset(event: AndesDropdownMenuClickEvent): void {
    this.editor.columnsAction(event.key as 'unwrap');
  }

  protected applySignature(): void {
    const block = this.block();
    if (!block?.signature) return;
    const image = this.sigImage().trim();
    this.editor.updateObject(block.id, {
      signature: {
        ...block.signature,
        name: this.sigName().trim(),
        role: this.sigRole().trim() || undefined,
        date: this.sigDate().trim() || undefined,
        image: image || undefined,
      },
    });
    this.detailsOpen.set(false);
  }

  protected setSignature(patch: Record<string, unknown>): void {
    const block = this.block();
    if (block?.signature) {
      this.editor.updateObject(block.id, {
        signature: { ...block.signature, ...patch },
      });
    }
  }

  protected readonly labels = computed<AndesRichTextLabels>(() =>
    this.editor.labelStrings(),
  );

  // The details forms.
  protected readonly detailsOpen = signal(false);
  protected readonly alt = signal('');
  protected readonly caption = signal('');
  protected readonly href = signal('');
  protected readonly label = signal('');
  protected readonly repeatOpen = signal(false);
  protected readonly repeatList = signal<string | null>(null);
  protected readonly repeatAlias = signal('item');

  protected readonly imageAligns = computed(() => {
    const l = this.labels();
    return [
      {
        value: 'left' as AndesRichTextImageAlign,
        icon: 'lucideAlignLeft',
        label: l.imageAlignLeft,
      },
      {
        value: 'center' as AndesRichTextImageAlign,
        icon: 'lucideAlignCenter',
        label: l.imageAlignCenter,
      },
      {
        value: 'right' as AndesRichTextImageAlign,
        icon: 'lucideAlignRight',
        label: l.imageAlignRight,
      },
      {
        value: 'full' as AndesRichTextImageAlign,
        icon: 'lucideMaximize2',
        label: l.imageAlignFull,
      },
      {
        value: 'float-left' as AndesRichTextImageAlign,
        icon: 'lucideWrapText',
        label: l.imageWrapLeft,
      },
    ];
  });

  protected readonly listOptions = computed(() =>
    this.editor
      .variableCatalogue()
      .filter((entry) => entry.type === 'list')
      .map((entry) => ({ value: entry.path, label: entry.label })),
  );

  protected readonly cellAlignItems = computed<AndesDropdownMenuItemDef[]>(
    () => {
      const l = this.labels();
      return [
        { key: 'left', label: l.alignLeft },
        { key: 'center', label: l.alignCenter },
        { key: 'right', label: l.alignRight },
      ];
    },
  );

  protected readonly tableState = computed(() =>
    this.table() ? this.editor.tableInfo() : null,
  );

  constructor() {
    // Each time the details open, start from the object as it is.
    effect(() => {
      const open = this.detailsOpen();
      const block = this.block();
      untracked(() => {
        if (!open || !block) return;
        this.alt.set(block.image?.alt ?? '');
        this.caption.set(block.image?.caption ?? '');
        this.href.set(block.image?.href ?? block.button?.href ?? '');
        this.label.set(block.button?.label ?? '');
        this.sigName.set(block.signature?.name ?? '');
        this.sigRole.set(block.signature?.role ?? '');
        this.sigDate.set(block.signature?.date ?? '');
        this.sigImage.set(block.signature?.image ?? '');
      });
    });
    effect(() => {
      if (this.repeatOpen()) {
        untracked(() => {
          const each = this.tableState()?.each;
          const parts = each ? andesTemplateEachParts(each) : null;
          this.repeatList.set(
            parts?.list ?? this.listOptions()[0]?.value ?? null,
          );
          this.repeatAlias.set(
            parts && parts.alias !== 'this' ? parts.alias : 'item',
          );
        });
      }
    });
  }

  protected setImageAlign(align: AndesRichTextImageAlign): void {
    const block = this.block();
    if (block?.image) {
      this.editor.updateObject(block.id, { image: { ...block.image, align } });
    }
  }

  protected setImageWidth(value: unknown): void {
    const block = this.block();
    const width = Number(value);
    if (block?.image && Number.isFinite(width) && width >= 16) {
      this.editor.updateObject(block.id, {
        image: { ...block.image, width: Math.round(Math.min(width, 4000)) },
      });
    }
  }

  protected applyImageDetails(): void {
    const block = this.block();
    if (!block?.image) return;
    const href = this.href().trim();
    const safe = href === '' ? null : andesRichTextSanitizeLink(href);
    const image = {
      ...block.image,
      alt: this.alt().trim(),
      caption: this.caption().trim() || undefined,
    };
    this.editor.updateObject(block.id, {
      image: safe ? { ...image, href: safe } : { ...image, href: undefined },
    });
    this.detailsOpen.set(false);
  }

  protected applyButton(): void {
    const block = this.block();
    if (!block?.button) return;
    this.editor.updateObject(block.id, {
      button: {
        ...block.button,
        label: this.label().trim() || this.labels().buttonDefaultLabel,
        href: andesRichTextSanitizeLink(this.href().trim()) ?? '',
      },
    });
    this.detailsOpen.set(false);
  }

  protected setAlign(
    kind: 'button' | 'signature' | 'social',
    value: AndesRichTextImageAlign,
  ): void {
    const block = this.block();
    if (
      !block ||
      (value !== 'left' && value !== 'center' && value !== 'right')
    ) {
      return;
    }
    if (kind === 'signature') {
      this.setSignature({ align: value });
    } else if (kind === 'social') {
      this.editor.updateObject(block.id, { align: value });
    } else if (block.button) {
      this.editor.updateObject(block.id, {
        button: { ...block.button, align: value },
      });
    }
  }

  protected setSpacer(value: unknown): void {
    const block = this.block();
    const height = Number(value);
    if (block && Number.isFinite(height)) {
      this.editor.updateObject(block.id, {
        height: Math.max(4, Math.min(Math.round(height), 400)),
      });
    }
  }

  protected remove(): void {
    const block = this.block();
    if (block) this.editor.removeObject(block.id);
  }

  protected readonly beforeReplace = (file: File): boolean => {
    const block = this.block();
    if (block) this.editor.replaceImageFile(block.id, file);
    return false;
  };

  protected onCellAlign(event: AndesDropdownMenuClickEvent): void {
    this.editor.run({ type: 'align', align: event.key as AndesRichTextAlign });
  }

  protected chooseRepeatList(value: unknown): void {
    this.repeatList.set(typeof value === 'string' ? value : null);
  }

  protected applyRepeat(): void {
    const list = this.repeatList();
    if (!list) return;
    const alias =
      this.repeatAlias()
        .trim()
        .replace(/[^\w$]/g, '') || 'item';
    this.editor.setRowRepeat(`${list} as ${alias}`);
    this.repeatOpen.set(false);
  }

  protected stopRepeat(): void {
    this.editor.setRowRepeat(null);
    this.repeatOpen.set(false);
  }

  protected keep(event: Event): void {
    // Pressing a control keeps the selection in the text (inputs still take the focus).
    const target = event.target as HTMLElement | null;
    if (
      !target?.closest(
        'input, [role="combobox"], [role="listbox"], [role="spinbutton"]',
      )
    ) {
      event.preventDefault();
    }
  }
}
