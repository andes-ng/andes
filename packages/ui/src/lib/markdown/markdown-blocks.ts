import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  type TemplateRef,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLink } from '@ng-icons/lucide';

import { AndesAlert, type AndesAlertSeverity } from '../alert';
import { AndesCheckbox } from '../checkbox';
import { AndesDivider } from '../divider';
import {
  AndesTable,
  type AndesTableAlign,
  AndesTableBody,
  AndesTableCell,
  AndesTableHead,
  AndesTableHeader,
  AndesTableRow,
} from '../table';
import {
  AndesParagraph,
  AndesTitle,
  type AndesTitleLevel,
} from '../typography';
import { AndesMarkdownCode } from './markdown-code';
import { ANDES_MARKDOWN } from './markdown-context';
import {
  ANDES_MARKDOWN_DRAWINGS,
  ANDES_MARKDOWN_FORMULAS,
  type AndesMarkdownDrawing,
} from './markdown-drawing';
import { AndesMarkdownDrawingBlock } from './markdown-drawing-block';
import { AndesMarkdownFormulaView } from './markdown-formula';
import { AndesMarkdownInlines } from './markdown-inlines';
import type {
  AndesMarkdownAlertKind,
  AndesMarkdownAlign,
  AndesMarkdownBlock,
  AndesMarkdownRendererName,
} from './markdown-types';

const SEVERITY: Readonly<Record<AndesMarkdownAlertKind, AndesAlertSeverity>> = {
  note: 'info',
  tip: 'success',
  important: 'neutral',
  warning: 'warning',
  caution: 'danger',
};

type Block<T extends AndesMarkdownBlock['type']> = Extract<
  AndesMarkdownBlock,
  { type: T }
>;

/**
 * Draws a list of blocks: headings, paragraphs, lists, quotes, tables, code and rules. Used by
 * `andes-markdown`, and by a renderer template to draw the children of its node.
 *
 * Task lists use a read-only `andes-checkbox`. A table is an `andes-table` inside a labelled
 * group, not a landmark, since a page may hold many; its scroll box takes the Tab stop only while it overflows. Nothing here writes markup from the document.
 */
@Component({
  selector: 'andes-markdown-blocks',
  imports: [
    AndesAlert,
    AndesCheckbox,
    AndesDivider,
    AndesMarkdownCode,
    AndesMarkdownDrawingBlock,
    AndesMarkdownFormulaView,
    AndesMarkdownInlines,
    AndesParagraph,
    AndesTable,
    AndesTableBody,
    AndesTableCell,
    AndesTableHead,
    AndesTableHeader,
    AndesTableRow,
    AndesTitle,
    NgIcon,
    NgTemplateOutlet,
  ],
  viewProviders: [provideIcons({ lucideLink })],
  templateUrl: './markdown-blocks.html',
  styleUrl: './markdown-blocks.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-slot': 'markdown-blocks',
    '[attr.data-tight]': 'tight() ? "" : null',
    '[attr.data-nested]': 'nested() ? "" : null',
    '[attr.data-streaming]': 'context.streaming() ? "" : null',
  },
})
export class AndesMarkdownBlocks {
  protected readonly context = inject(ANDES_MARKDOWN);
  private readonly document = inject(DOCUMENT);
  protected readonly formula = inject(ANDES_MARKDOWN_FORMULAS, {
    optional: true,
  });
  private readonly drawings =
    inject(ANDES_MARKDOWN_DRAWINGS, { optional: true }) ?? [];

  /** The blocks to draw. */
  readonly blocks = input.required<readonly AndesMarkdownBlock[]>();
  /** A tight list draws the paragraph of an item without a paragraph element around it. */
  readonly tight = input(false);
  /** The blocks are the content of a list item: nested lists sit closer to their item. */
  readonly nested = input(false);

  protected renderer(
    name: AndesMarkdownRendererName,
  ): TemplateRef<unknown> | null {
    return this.context.renderers().get(name) ?? null;
  }

  protected drawingFor(language: string): AndesMarkdownDrawing | undefined {
    return this.drawings.find((drawing) => drawing.language === language);
  }

  protected severity(kind: AndesMarkdownAlertKind): AndesAlertSeverity {
    return SEVERITY[kind];
  }

  /** A Markdown column alignment in the terms of `andes-table`, which follows reading direction. */
  protected cellAlign(align: AndesMarkdownAlign | undefined): AndesTableAlign {
    return align === 'center' ? 'center' : align === 'right' ? 'end' : 'start';
  }

  /** The element level (1 to 6) of a heading: the level written plus `headingLevelStart - 1`. */
  /** The type scale has five steps, so the two smallest headings share one. */
  protected titleLevel(block: Block<'heading'>): AndesTitleLevel {
    return Math.min(5, this.level(block)) as AndesTitleLevel;
  }

  protected headingTag(block: Block<'heading'>): `h${1 | 2 | 3 | 4 | 5 | 6}` {
    return `h${this.level(block)}` as `h${1 | 2 | 3 | 4 | 5 | 6}`;
  }

  protected level(block: Block<'heading'>): number {
    return Math.min(6, block.level + this.context.headingLevelStart() - 1);
  }

  protected id(block: Block<'heading'>): string {
    return this.context.idPrefix() + block.id;
  }

  protected permalinkLabel(block: Block<'heading'>): string {
    return this.context
      .resolvedLabels()
      .permalink.replace('{heading}', block.text);
  }

  protected headingContext(block: Block<'heading'>) {
    return { $implicit: block, level: this.level(block), id: this.id(block) };
  }

  protected codeContext(block: Block<'code'>) {
    return {
      $implicit: block,
      copy: () =>
        this.context.copy({
          kind: 'code',
          text: block.value,
          ...(block.language && { language: block.language }),
        }),
    };
  }

  /** Copies the address of a heading, scrolls to it and reports the copy. */
  protected async openAnchor(
    event: Event,
    block: Block<'heading'>,
  ): Promise<void> {
    event.preventDefault();
    const id = this.id(block);
    const view = this.document.defaultView;
    const base = view ? view.location.href.split('#')[0] : '';
    this.document.getElementById(id)?.scrollIntoView?.({ block: 'start' });
    await this.context.copy({ kind: 'heading', text: `${base}#${id}` });
  }
}
