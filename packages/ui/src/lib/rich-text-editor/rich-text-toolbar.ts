import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  untracked,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBold,
  lucideFileDown,
  lucideFileText,
  lucideHistory,
  lucideIndentDecrease,
  lucideIndentIncrease,
  lucideItalic,
  lucideLink,
  lucideList,
  lucideListOrdered,
  lucideListTodo,
  lucideMinus,
  lucideQuote,
  lucideRedo2,
  lucideRemoveFormatting,
  lucideSearch,
  lucideSquareCode,
  lucideStrikethrough,
  lucideUnderline,
  lucideUndo2,
  lucideCode,
} from '@ng-icons/lucide';

import { provideAndesFieldBoundary } from '../form-field';
import { AndesButton } from '../button';
import { AndesPopover } from '../popover';
import { AndesPopoverContent } from '../popover';
import { AndesPopoverTrigger } from '../popover';
import { AndesSelect } from '../select';
import { AndesToggle } from '../toggle';
import { AndesToolbar, AndesToolbarGroup, AndesToolbarItem } from '../toolbar';
import { AndesKbd } from '../kbd';
import { AndesTooltip, AndesTooltipContent } from '../tooltip';
import { AndesTooltipTrigger } from '../tooltip';
import type { AndesRichTextBlockKey } from './rich-text-commands';
import {
  ANDES_RICH_TEXT_HOST,
  AndesRichTextAction,
  AndesRichTextLabels,
  AndesRichTextToolbarItem,
  AndesRichTextToolbarLayout,
} from './rich-text-editor-types';
import {
  ANDES_RICH_TEXT_DOCUMENT_TOOLS,
  AndesRichTextDocumentTool,
  AndesRichTextDocumentToolKey,
} from './rich-text-document-tool';
import { AndesRichTextLinkForm } from './rich-text-link-form';
import type { AndesRichTextMark } from './rich-text-model';
import { present } from './present';

type ToolbarSize = 'sm' | 'md';

interface ToggleEntry {
  readonly kind: 'toggle';
  readonly key: AndesRichTextToolbarItem;
  readonly icon: string;
  readonly label: keyof AndesRichTextLabels;
  readonly mark?: AndesRichTextMark | undefined;
  readonly block?: AndesRichTextBlockKey | undefined;
}

interface ButtonEntry {
  readonly kind: 'button';
  readonly key: AndesRichTextToolbarItem;
  readonly icon: string;
  readonly label: keyof AndesRichTextLabels;
  readonly action: AndesRichTextAction;
}

interface SeparatorEntry {
  readonly kind: 'separator';
  readonly key: 'separator';
}

interface BlockEntry {
  readonly kind: 'block';
  readonly key: 'blockType';
}

interface SizeEntry {
  readonly kind: 'size';
  readonly key: 'fontSize';
}

interface DocumentEntry {
  readonly kind: 'doc';
  readonly key: AndesRichTextDocumentToolKey;
}

type Entry =
  | ToggleEntry
  | ButtonEntry
  | SeparatorEntry
  | BlockEntry
  | SizeEntry
  | DocumentEntry;

const TOOLS: Readonly<
  Record<
    Exclude<
      AndesRichTextToolbarItem,
      'separator' | 'blockType' | 'fontSize' | AndesRichTextDocumentToolKey
    >,
    Entry
  >
> = {
  undo: {
    kind: 'button',
    key: 'undo',
    icon: 'lucideUndo2',
    label: 'undo',
    action: { type: 'undo' },
  },
  redo: {
    kind: 'button',
    key: 'redo',
    icon: 'lucideRedo2',
    label: 'redo',
    action: { type: 'redo' },
  },
  bold: {
    kind: 'toggle',
    key: 'bold',
    icon: 'lucideBold',
    label: 'bold',
    mark: 'bold',
  },
  italic: {
    kind: 'toggle',
    key: 'italic',
    icon: 'lucideItalic',
    label: 'italic',
    mark: 'italic',
  },
  underline: {
    kind: 'toggle',
    key: 'underline',
    icon: 'lucideUnderline',
    label: 'underline',
    mark: 'underline',
  },
  strike: {
    kind: 'toggle',
    key: 'strike',
    icon: 'lucideStrikethrough',
    label: 'strike',
    mark: 'strike',
  },
  code: {
    kind: 'toggle',
    key: 'code',
    icon: 'lucideCode',
    label: 'code',
    mark: 'code',
  },
  link: { kind: 'toggle', key: 'link', icon: 'lucideLink', label: 'link' },
  bulletList: {
    kind: 'toggle',
    key: 'bulletList',
    icon: 'lucideList',
    label: 'bulletList',
    block: 'bullet',
  },
  orderedList: {
    kind: 'toggle',
    key: 'orderedList',
    icon: 'lucideListOrdered',
    label: 'orderedList',
    block: 'ordered',
  },
  taskList: {
    kind: 'toggle',
    key: 'taskList',
    icon: 'lucideListTodo',
    label: 'taskList',
    block: 'task',
  },
  quote: {
    kind: 'toggle',
    key: 'quote',
    icon: 'lucideQuote',
    label: 'quote',
    block: 'quote',
  },
  codeBlock: {
    kind: 'toggle',
    key: 'codeBlock',
    icon: 'lucideSquareCode',
    label: 'codeBlock',
    block: 'code',
  },
  divider: {
    kind: 'button',
    key: 'divider',
    icon: 'lucideMinus',
    label: 'divider',
    action: { type: 'block', key: 'divider' },
  },
  outdent: {
    kind: 'button',
    key: 'outdent',
    icon: 'lucideIndentDecrease',
    label: 'outdent',
    action: { type: 'outdent' },
  },
  indent: {
    kind: 'button',
    key: 'indent',
    icon: 'lucideIndentIncrease',
    label: 'indent',
    action: { type: 'indent' },
  },
  find: {
    kind: 'button',
    key: 'find',
    icon: 'lucideSearch',
    label: 'find',
    action: { type: 'find' },
  },
  downloadWord: {
    kind: 'button',
    key: 'downloadWord',
    icon: 'lucideFileText',
    label: 'downloadWord',
    action: { type: 'download', format: 'docx' },
  },
  downloadPdf: {
    kind: 'button',
    key: 'downloadPdf',
    icon: 'lucideFileDown',
    label: 'downloadPdf',
    action: { type: 'download', format: 'pdf' },
  },
  versions: {
    kind: 'button',
    key: 'versions',
    icon: 'lucideHistory',
    label: 'versions',
    action: { type: 'versions' },
  },
  clearFormatting: {
    kind: 'button',
    key: 'clearFormatting',
    icon: 'lucideRemoveFormatting',
    label: 'clearFormatting',
    action: { type: 'clearFormatting' },
  },
};

const SHORTCUT_NAMES: Partial<Record<AndesRichTextToolbarItem, string>> = {
  undo: 'undo',
  redo: 'redo',
  bold: 'bold',
  italic: 'italic',
  underline: 'underline',
  strike: 'strike',
  code: 'code',
  link: 'link',
  bulletList: 'bulletList',
  orderedList: 'orderedList',
  taskList: 'taskList',
  quote: 'quote',
  codeBlock: 'codeBlock',
  find: 'find',
};

/**
 * The editor's formatting bar: an `andes-toolbar` of library components - toggles for the marks and
 * blocks that can be on, buttons for the actions, a select for the block style - that reads and
 * writes through the editor it sits in. Escape returns to the text.
 */
@Component({
  selector: 'andes-rich-text-toolbar',
  imports: [
    NgTemplateOutlet,
    AndesButton,
    AndesPopover,
    AndesPopoverContent,
    AndesPopoverTrigger,
    AndesRichTextDocumentTool,
    AndesRichTextLinkForm,
    AndesSelect,
    AndesToggle,
    AndesToolbar,
    AndesToolbarGroup,
    AndesToolbarItem,
    AndesTooltip,
    AndesTooltipContent,
    AndesKbd,
    AndesTooltipTrigger,
    NgIcon,
  ],
  viewProviders: [
    provideAndesFieldBoundary(),
    provideIcons({
      lucideBold,
      lucideCode,
      lucideFileDown,
      lucideFileText,
      lucideHistory,
      lucideIndentDecrease,
      lucideIndentIncrease,
      lucideItalic,
      lucideLink,
      lucideList,
      lucideListOrdered,
      lucideListTodo,
      lucideMinus,
      lucideQuote,
      lucideRedo2,
      lucideRemoveFormatting,
      lucideSearch,
      lucideSquareCode,
      lucideStrikethrough,
      lucideUnderline,
      lucideUndo2,
    }),
  ],
  templateUrl: './rich-text-toolbar.html',
  styleUrl: './rich-text-toolbar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-slot': 'rich-text-toolbar',
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size()',
    '[attr.data-layout]': 'layout()',
  },
})
export class AndesRichTextToolbar {
  protected readonly editor = inject(ANDES_RICH_TEXT_HOST);

  readonly items = input<readonly AndesRichTextToolbarItem[]>([]);
  readonly size = input<ToolbarSize>('sm');
  /** `bar` is the fixed bar above or below the text; `bubble` floats over a selection. */
  readonly variant = input<'bar' | 'bubble'>('bar');
  readonly label = input('Text formatting');
  /**
   * `collapse` keeps one row and puts the controls that do not fit behind a "More" button;
   * `wrap` puts them on more rows, a group of related controls moving as a whole; `scroll`
   * keeps one row that scrolls sideways.
   */
  readonly layout = input<AndesRichTextToolbarLayout>('wrap');
  /** Where the bar sits, so the "More" panel opens towards the text. */
  readonly placement = input<'top' | 'bottom'>('top');

  private readonly toolbar = viewChild.required(AndesToolbar);
  private readonly destroyRef = inject(DestroyRef);
  private refocus: ReturnType<typeof setTimeout> | undefined;

  protected readonly entries = computed<Entry[]>(() => {
    const policy = this.editor.policy();
    const allowed = (item: AndesRichTextToolbarItem): boolean => {
      switch (item) {
        case 'bold':
        case 'italic':
        case 'underline':
        case 'strike':
        case 'code':
          return policy.marks.includes(item);
        case 'link':
          return policy.links;
        case 'bulletList':
          return policy.bullet;
        case 'orderedList':
          return policy.ordered;
        case 'taskList':
          return policy.task;
        case 'quote':
          return policy.quote;
        case 'codeBlock':
          return policy.code;
        case 'divider':
          return policy.divider;
        case 'snippets':
          return this.editor.snippetList().length > 0;
        case 'templates':
          return this.editor.templateList().length > 0;
        case 'image':
          return policy.images !== false;
        case 'table':
          return policy.tables !== false;
        case 'variable':
        case 'logic':
        case 'variableDisplay':
          return policy.variables !== false;
        case 'brand':
        case 'pageBreak':
        case 'columns':
        case 'signature':
          return policy.layout !== false;
        case 'textColor':
        case 'highlight':
          return policy.colors !== false;
        case 'align':
          return policy.align !== false;
        case 'versions':
          return this.editor.versionsOffered();
        case 'downloadWord':
          return this.editor.downloadFormats().includes('docx');
        case 'downloadPdf':
          return this.editor.downloadFormats().includes('pdf');
        case 'fontSize':
          return (
            policy.fontSize !== false && this.editor.fontSizes().length > 0
          );
        default:
          return true;
      }
    };
    const out: Entry[] = [];
    for (const item of this.items()) {
      if (item === 'separator') {
        // Never two in a row, and none at the ends.
        if (
          out.length > 0 &&
          present(out[out.length - 1]).kind !== 'separator'
        ) {
          out.push({ kind: 'separator', key: 'separator' });
        }
      } else if (item === 'blockType') {
        out.push({ kind: 'block', key: 'blockType' });
      } else if (!allowed(item)) {
        continue;
      } else if (item === 'fontSize') {
        out.push({ kind: 'size', key: 'fontSize' });
      } else if (
        ANDES_RICH_TEXT_DOCUMENT_TOOLS.includes(
          item as AndesRichTextDocumentToolKey,
        )
      ) {
        out.push({ kind: 'doc', key: item as AndesRichTextDocumentToolKey });
      } else {
        out.push(TOOLS[item as keyof typeof TOOLS]);
      }
    }
    while (
      out.length > 0 &&
      present(out[out.length - 1]).kind === 'separator'
    ) {
      out.pop();
    }
    return out;
  });

  /** The entries between separators: each group wraps onto the next row as a whole. */
  protected readonly groups = computed<Entry[][]>(() => {
    const groups: Entry[][] = [[]];
    for (const entry of this.entries()) {
      if (entry.kind === 'separator') {
        groups.push([]);
      } else {
        present(groups[groups.length - 1]).push(entry);
      }
    }
    return groups.filter((group) => group.length > 0);
  });

  protected readonly blockOptions = computed(() => {
    const labels = this.editor.labelStrings();
    const policy = this.editor.policy();
    const options: { value: AndesRichTextBlockKey; label: string }[] = [
      { value: 'paragraph', label: labels.paragraph },
    ];
    for (const level of policy.headingLevels) {
      options.push({
        value: `h${level}` as AndesRichTextBlockKey,
        label: labels[`heading${level}`],
      });
    }
    if (policy.quote) options.push({ value: 'quote', label: labels.quote });
    if (policy.bullet)
      options.push({ value: 'bullet', label: labels.bulletList });
    if (policy.ordered)
      options.push({ value: 'ordered', label: labels.orderedList });
    if (policy.task) options.push({ value: 'task', label: labels.taskList });
    if (policy.code) options.push({ value: 'code', label: labels.codeBlock });
    return options;
  });

  protected readonly sizeOptions = computed(() => [
    { value: 'default', label: this.editor.labelStrings().fontSizeDefault },
    ...this.editor
      .fontSizes()
      .map((size) => ({ value: String(size), label: String(size) })),
  ]);

  /** Nothing is chosen for a selection that mixes sizes. */
  protected readonly sizeValue = computed(() => {
    const size = this.editor.fontSize();
    return size === undefined ? null : size === null ? 'default' : String(size);
  });

  constructor() {
    this.destroyRef.onDestroy(() => clearTimeout(this.refocus));
    // A link asked for from the keyboard opens from its control, wherever that control is.
    effect(() => {
      if (this.editor.linkOpen()) {
        untracked(() => this.toolbar().reveal('link'));
      }
    });
  }

  /** Moves focus to the control that holds the bar's tab stop. */
  focus(): void {
    this.toolbar().focus();
  }

  protected isPinned(key: AndesRichTextToolbarItem): boolean {
    return this.editor.pinnedTools().includes(key);
  }

  protected labelOf(entry: ToggleEntry | ButtonEntry): string {
    return this.editor.labelStrings()[entry.label];
  }

  protected shortcutOf(entry: ToggleEntry | ButtonEntry): string {
    return this.editor.shortcutHint(SHORTCUT_NAMES[entry.key] ?? '');
  }

  protected isPressed(entry: ToggleEntry): boolean {
    if (entry.mark) {
      return this.editor.activeMarks().includes(entry.mark);
    }
    if (entry.block) {
      return this.editor.blockKey() === entry.block;
    }
    return this.editor.link() !== null;
  }

  protected press(entry: ButtonEntry): void {
    // The search bar, the versions and the progress of a download show in the editor: none
    // of them behind "More".
    if (['find', 'versions', 'download'].includes(entry.action.type))
      this.toolbar().moreOpen.set(false);
    this.editor.run(entry.action);
  }

  protected isDisabled(entry: ToggleEntry | ButtonEntry): boolean {
    // Searching and downloading change nothing, so they stay on in a read-only editor.
    if (
      ['find', 'versions', 'downloadWord', 'downloadPdf'].includes(entry.key)
    ) {
      return this.editor.isDisabled();
    }
    if (!this.editor.editable()) {
      return true;
    }
    switch (entry.key) {
      case 'undo':
        return !this.editor.canUndo();
      case 'redo':
        return !this.editor.canRedo();
      case 'indent':
      case 'outdent':
        return !this.editor.canIndent();
      default:
        return false;
    }
  }

  /** The toggle already changed itself; put it back in step with the document. */
  protected onToggle(entry: ToggleEntry, toggle: AndesToggle): void {
    if (entry.mark) {
      this.editor.run({ type: 'mark', mark: entry.mark });
    } else if (entry.block) {
      this.editor.run({ type: 'toggleBlock', key: entry.block });
    } else if (this.variant() === 'bubble') {
      this.editor.linkOpen.set(true);
    }
    toggle.pressed.set(this.isPressed(entry));
  }

  protected onSizeChange(value: unknown): void {
    this.editor.applyFontSize(value === 'default' ? null : Number(value));
    this.refocusText();
  }

  protected onBlockChange(key: unknown): void {
    this.editor.run({ type: 'block', key: key as AndesRichTextBlockKey });
    this.refocusText();
  }

  private refocusText(): void {
    clearTimeout(this.refocus);
    this.refocus = setTimeout(() => this.editor.focusEditor());
  }
}
