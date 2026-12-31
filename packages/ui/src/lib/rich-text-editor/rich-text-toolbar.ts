import { Directionality } from '@angular/cdk/bidi';
import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBold,
  lucideEllipsis,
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
import { AndesTooltip } from '../tooltip';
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
import { andesRichTextToolbarFit } from './rich-text-toolbar-fit';
import { present } from './present';

type ToolbarSize = 'sm' | 'md';

let nextToolbar = 0;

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

interface DocumentEntry {
  readonly kind: 'doc';
  readonly key: AndesRichTextDocumentToolKey;
}

type Entry =
  ToggleEntry | ButtonEntry | SeparatorEntry | BlockEntry | DocumentEntry;

const TOOLS: Readonly<
  Record<
    Exclude<
      AndesRichTextToolbarItem,
      'separator' | 'blockType' | AndesRichTextDocumentToolKey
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
};

/**
 * The editor's formatting bar: one `role="toolbar"` and one tab stop (a roving tabindex), with the
 * arrow keys, Home and End moving between the controls and Escape returning to the text. It is
 * built from library components - toggles for the marks and blocks that can be on, buttons for
 * the actions, a select for the block style - and reads and writes through the editor it sits in.
 */
@Component({
  selector: 'andes-rich-text-toolbar',
  imports: [
    AndesButton,
    AndesPopover,
    AndesPopoverContent,
    AndesPopoverTrigger,
    AndesRichTextDocumentTool,
    AndesRichTextLinkForm,
    AndesSelect,
    AndesToggle,
    AndesTooltip,
    AndesTooltipTrigger,
    NgIcon,
    NgTemplateOutlet,
  ],
  viewProviders: [
    provideAndesFieldBoundary(),
    provideIcons({
      lucideBold,
      lucideEllipsis,
      lucideCode,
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
    '[attr.data-placement]': 'placement()',
  },
})
export class AndesRichTextToolbar {
  protected readonly editor = inject(ANDES_RICH_TEXT_HOST);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly directionality = inject(Directionality);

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

  private readonly activeIndex = signal(0);
  /** How many controls the row holds; the rest are behind "More". */
  private readonly fit = signal(Number.POSITIVE_INFINITY);
  /** The width of each control by position, kept while it is not in the row. */
  private widths: number[] = [];
  private measuredFor: readonly Entry[] | null = null;
  protected readonly moreOpen = signal(false);
  protected readonly moreId = `andes-rte-toolbar-more-${nextToolbar++}`;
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

  protected readonly rowGroups = computed(() => this.split(0, this.fit()));

  protected readonly moreGroups = computed(() =>
    this.split(this.fit(), Number.POSITIVE_INFINITY),
  );

  /** The controls from position `from` up to `to`, still in their groups. */
  private split(from: number, to: number): Entry[][] {
    let index = 0;
    const out: Entry[][] = [];
    for (const group of this.groups()) {
      const start = index;
      index += group.length;
      const part = group.slice(
        Math.max(from - start, 0),
        Math.max(to - start, 0),
      );
      if (part.length > 0) out.push(part);
    }
    return out;
  }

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

  constructor() {
    this.destroyRef.onDestroy(() => clearTimeout(this.refocus));
    afterRenderEffect(() => {
      this.entries();
      this.activeIndex();
      this.editor.editable();
      this.fit();
      this.moreOpen();
      untracked(() => this.syncTabStops());
    });
    afterRenderEffect(() => {
      this.entries();
      this.layout();
      this.fit();
      // The block select is as wide as the style it names.
      this.editor.blockKey();
      untracked(() => this.measure());
    });
    // A link asked for from the keyboard opens from its control, wherever that control is.
    effect(() => {
      if (
        this.editor.linkOpen() &&
        this.moreGroups().some((g) => g.some((e) => e.key === 'link'))
      ) {
        untracked(() => this.moreOpen.set(true));
      }
    });
    afterNextRender(() => {
      const element = this.host.nativeElement;
      const doc = element.ownerDocument;
      const outside = (event: Event) => {
        const target = event.target as Element;
        // The pickers of the panel open in an overlay outside the bar: they are still inside.
        if (
          this.moreOpen() &&
          !element.contains(target) &&
          !target.closest('.cdk-overlay-container')
        ) {
          this.moreOpen.set(false);
        }
      };
      doc.addEventListener('pointerdown', outside, true);
      const Observer = doc.defaultView?.ResizeObserver;
      const resize = Observer ? new Observer(() => this.measure()) : null;
      resize?.observe(element);
      this.destroyRef.onDestroy(() => {
        doc.removeEventListener('pointerdown', outside, true);
        resize?.disconnect();
      });
    });
  }

  private measure(): void {
    if (this.layout() !== 'collapse') {
      this.fit.set(Number.POSITIVE_INFINITY);
      return;
    }
    const entries = this.entries();
    if (this.measuredFor !== entries) {
      // Every control goes back to the row once, to be measured.
      this.measuredFor = entries;
      this.widths = [];
      if (this.fit() !== Number.POSITIVE_INFINITY) {
        this.measuredFor = null;
        this.fit.set(Number.POSITIVE_INFINITY);
        return;
      }
    }
    const rows = this.host.nativeElement.querySelector<HTMLElement>(
      '.andes-rte-toolbar__rows',
    );
    const rendered = rows?.querySelectorAll<HTMLElement>(
      ':scope > .andes-rte-toolbar__group:not([data-more]) > *',
    );
    rendered?.forEach((control, i) => {
      // A tool whose host generates no box is as wide as what it renders.
      const box = control.offsetWidth
        ? control
        : (control.firstElementChild as HTMLElement | null);
      if (box?.offsetWidth) this.widths[i] = box.offsetWidth;
    });
    const groups = this.groups();
    let index = 0;
    const measured = groups.map((group) =>
      group.map(() => this.widths[index++] ?? 0),
    );
    const view = this.host.nativeElement.ownerDocument.defaultView;
    const group = rows?.querySelectorAll<HTMLElement>(
      ':scope > .andes-rte-toolbar__group',
    )[1];
    const style = group && view?.getComputedStyle(group);
    const gap = parseFloat(style?.columnGap ?? '') || 0;
    const separator = parseFloat(style?.paddingInlineStart ?? '') || 0;
    const more = this.size() === 'sm' ? 24 : 32;
    this.fit.set(
      andesRichTextToolbarFit(
        { groups: measured, gap, separator },
        rows?.clientWidth ?? 0,
        more,
      ),
    );
  }

  protected toggleMore(): void {
    this.moreOpen.update((open) => !open);
  }

  protected labelOf(entry: ToggleEntry | ButtonEntry): string {
    return this.editor.labelStrings()[entry.label];
  }

  protected tip(entry: ToggleEntry | ButtonEntry): string {
    const shortcut = this.editor.shortcutHint(SHORTCUT_NAMES[entry.key] ?? '');
    const label = this.labelOf(entry);
    return shortcut === '' ? label : `${label} (${shortcut})`;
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

  protected isDisabled(entry: ToggleEntry | ButtonEntry): boolean {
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

  protected onBlockChange(key: unknown): void {
    this.editor.run({ type: 'block', key: key as AndesRichTextBlockKey });
    clearTimeout(this.refocus);
    this.refocus = setTimeout(() => this.editor.focusEditor());
  }

  // ------------------------------------------------------------ roving tabindex

  private tools(): HTMLButtonElement[] {
    const found: HTMLButtonElement[] = [];
    for (const element of Array.from(
      this.host.nativeElement.querySelectorAll<HTMLElement>('[data-rte-tool]'),
    )) {
      const button =
        element.tagName === 'BUTTON'
          ? (element as HTMLButtonElement)
          : element.querySelector('button');
      if (button) {
        found.push(button);
      }
    }
    return found;
  }

  private syncTabStops(): void {
    // The button component forwards no `aria-expanded`, so it is set on its real button.
    const more = this.host.nativeElement.querySelector(
      '[data-rte-more] button',
    );
    more?.setAttribute('aria-expanded', String(this.moreOpen()));
    if (this.moreOpen()) more?.setAttribute('aria-controls', this.moreId);
    else more?.removeAttribute('aria-controls');
    const tools = this.tools();
    if (tools.length === 0) {
      return;
    }
    let active = Math.min(this.activeIndex(), tools.length - 1);
    if (present(tools[active]).disabled) {
      const enabled = tools.findIndex((button) => !button.disabled);
      active = enabled === -1 ? 0 : enabled;
    }
    tools.forEach((button, i) => {
      button.tabIndex = i === active ? 0 : -1;
    });
  }

  /** Moves focus to the control that holds the bar's tab stop. */
  focus(): void {
    const tools = this.tools();
    const target =
      tools.find((button) => button.tabIndex === 0 && !button.disabled) ??
      tools.find((button) => !button.disabled);
    target?.focus();
  }

  protected onFocusIn(event: FocusEvent): void {
    const index = this.tools().findIndex(
      (button) =>
        button === event.target || button.contains(event.target as Node),
    );
    if (index !== -1) {
      this.activeIndex.set(index);
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    const tools = this.tools();
    const current = tools.findIndex(
      (button) =>
        button === event.target || button.contains(event.target as Node),
    );
    if (current === -1) {
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      if (this.moreOpen()) {
        this.moreOpen.set(false);
        this.host.nativeElement
          .querySelector<HTMLButtonElement>('[data-rte-more] button')
          ?.focus();
        return;
      }
      this.editor.focusEditor();
      return;
    }
    const rtl = this.directionality.value === 'rtl';
    const direction = rtl ? -1 : 1;
    let step: 1 | -1;
    let target = -1;
    switch (event.key) {
      case 'ArrowRight':
        step = direction;
        break;
      case 'ArrowLeft':
        step = -direction as 1 | -1;
        break;
      case 'Home':
        target = 0;
        step = 1;
        break;
      case 'End':
        target = tools.length - 1;
        step = -1;
        break;
      default:
        return;
    }
    event.preventDefault();
    let index = target === -1 ? current + step : target;
    for (let tries = 0; tries < tools.length; tries++) {
      if (index < 0) index = tools.length - 1;
      if (index >= tools.length) index = 0;
      if (!present(tools[index]).disabled) {
        break;
      }
      index += step;
    }
    this.activeIndex.set(index);
    tools[index]?.focus();
  }
}
