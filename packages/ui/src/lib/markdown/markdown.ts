import { DOCUMENT } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  ElementRef,
  forwardRef,
  inject,
  input,
  numberAttribute,
  output,
  type TemplateRef,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCornerDownLeft } from '@ng-icons/lucide';

import { ANDES_MARKDOWN_FORMULAS } from './markdown-drawing';
import { AndesMarkdownBlocks } from './markdown-blocks';
import { ANDES_MARKDOWN } from './markdown-context';
import { copyToClipboard } from './markdown-copy';
import { AndesMarkdownInlines } from './markdown-inlines';
import {
  andesCollectMarkdownCitations,
  andesParseMarkdown,
  andesParseMarkdownInline,
  orderFootnotes,
} from './markdown-parser';
import { AndesMarkdownRenderer } from './markdown-renderer';
import {
  ANDES_MARKDOWN_DEFAULT_LABELS,
  type AndesMarkdownCitationStyle,
  type AndesMarkdownContentAlign,
  type AndesMarkdownContext,
  type AndesMarkdownCopy,
  type AndesMarkdownDensity,
  type AndesMarkdownDisplay,
  type AndesMarkdownDocument,
  type AndesMarkdownExternalLinks,
  type AndesMarkdownLabels,
  type AndesMarkdownLinkClick,
  type AndesMarkdownRendererName,
  type AndesMarkdownSize,
  type AndesMarkdownSource,
} from './markdown-types';

/**
 * Renders a Markdown string as styled, accessible content: headings with stable ids, paragraphs,
 * emphasis, links, images, nested and task lists, quotes, GFM tables, fenced code with a copy
 * button, rules and citations. Built for user-written text and model output.
 *
 * It never writes HTML from the text. The text is parsed into a tree of plain nodes and drawn
 * with templates, so a raw `<script>` or `<img onerror>` in the source is shown as written. Links
 * and images accept web, mail, phone and relative addresses only (never `javascript:` or
 * `data:`); a refused link is drawn as its text. Links to other sites open in a new tab with
 * `rel="noopener noreferrer"`.
 *
 * With `streaming`, text that grows chunk by chunk keeps the elements of every finished block:
 * only the block being written is updated, and markup left open at the end of the text is closed
 * so a half-typed `**bold` does not flash as stray stars.
 *
 * @example
 * <andes-markdown [source]="answer()" [streaming]="loading()" (linkClick)="track($event)" />
 */
@Component({
  selector: 'andes-markdown',
  imports: [AndesMarkdownBlocks, AndesMarkdownInlines, NgIcon],
  viewProviders: [provideIcons({ lucideCornerDownLeft })],
  templateUrl: './markdown.html',
  styleUrl: './markdown.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: ANDES_MARKDOWN, useExisting: forwardRef(() => AndesMarkdown) },
  ],
  host: {
    'data-slot': 'markdown',
    '[attr.data-size]': 'size()',
    '[attr.data-density]': 'density()',
    '[attr.data-display]': 'display()',
    '[attr.data-streaming]': 'streaming() ? "" : null',
    '[attr.aria-busy]': 'streaming() ? "true" : null',
    '[style.--andes-markdown-content-width]': 'contentWidthCss()',
    '[style.--andes-markdown-content-align]':
      'contentAlign() === "center" ? "auto" : null',
  },
})
export class AndesMarkdown implements AndesMarkdownContext {
  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private previous: AndesMarkdownDocument | undefined;

  /** The Markdown text. */
  readonly source = input<string, string | null | undefined>('', {
    transform: (value) => value ?? '',
  });
  /** Type scale: the base font size and line height of the text. */
  readonly size = input<AndesMarkdownSize>('md');
  /** The space between blocks. */
  readonly density = input<AndesMarkdownDensity>('default');
  /** `inline` draws the text as inline markup only, to sit inside a line of text. */
  readonly display = input<AndesMarkdownDisplay>('block');
  /** The element level that `#` becomes (1 to 6); the others shift with it and stop at 6. */
  readonly headingLevelStart = input(1, {
    transform: (value: unknown) =>
      Math.min(6, Math.max(1, Math.round(numberAttribute(value, 1)))),
  });
  /** Adds a link button to each heading that copies the address of that heading. */
  readonly headingAnchors = input(false, { transform: booleanAttribute });
  /** Put before every heading id, so two documents on one page never share an id. */
  readonly idPrefix = input('');
  /** Maximum width of prose (a number is pixels); tables and code stay full width. */
  readonly contentWidth = input<number | string | null>(null);
  /** Where prose sits when `contentWidth` is narrower than the document. */
  readonly contentAlign = input<AndesMarkdownContentAlign>('start');
  /** Turns bare `https://` and `www.` addresses and email addresses into links. */
  readonly autolink = input(true, { transform: booleanAttribute });
  /** Draws a single line ending inside a paragraph as a line break instead of a space. */
  readonly hardBreaks = input(false, { transform: booleanAttribute });
  /**
   * Which links open in a new tab with `rel="noopener noreferrer"` and an icon: `auto` the
   * absolute ones to another site, `always` every link that leaves the page, `never` none.
   */
  readonly externalLinks = input<AndesMarkdownExternalLinks>('auto');
  /** Draws images. Off, an image is written as its alt text. */
  readonly allowImages = input(true, { transform: booleanAttribute });
  /** Lets a click on an image open the full-size preview. */
  readonly imagePreview = input(true, { transform: booleanAttribute });
  /** The sources that `[id]` markers point at, by id; a marker without a source stays text. */
  readonly sources = input<Readonly<Record<string, AndesMarkdownSource>>>({});
  /** A citation as a chip with the source title, or as a compact number. */
  readonly citationStyle = input<AndesMarkdownCitationStyle>('label');
  /** The text is still arriving; see the class description. */
  readonly streaming = input(false, { transform: booleanAttribute });
  /** Wraps long lines of code instead of scrolling them. */
  readonly wrapCode = input(true, { transform: booleanAttribute });
  /** Colours fenced code whose language is known. */
  readonly highlight = input(true, { transform: booleanAttribute });
  /**
   * Reads `$…$` and `$$…$$` as formulas, drawn as their source unless a renderer or
   * `ANDES_MARKDOWN_FORMULAS` typesets them. On by default when that token is provided.
   */
  readonly math = input(
    inject(ANDES_MARKDOWN_FORMULAS, { optional: true }) !== null,
    { transform: booleanAttribute },
  );
  /** Shows a pulsing dot after the text while `streaming`. */
  readonly streamingIndicator = input(true, { transform: booleanAttribute });
  /** Replaces the texts the document speaks (copy button, link note, region names). */
  readonly labels = input<AndesMarkdownLabels | undefined>(undefined);

  /** A link was clicked. Call `event.preventDefault()` on the payload's event to stop it. */
  readonly linkClick = output<AndesMarkdownLinkClick>();
  /** Code or a heading address was put on the clipboard. */
  readonly copied = output<AndesMarkdownCopy>();
  /** The clipboard refused a copy. */
  readonly copyFailed = output<unknown>();

  private readonly rendererDirectives = contentChildren(AndesMarkdownRenderer);

  readonly resolvedLabels = computed<Required<AndesMarkdownLabels>>(() => ({
    ...ANDES_MARKDOWN_DEFAULT_LABELS,
    ...this.labels(),
  }));

  readonly renderers = computed(() => {
    const map = new Map<AndesMarkdownRendererName, TemplateRef<unknown>>();
    for (const directive of this.rendererDirectives()) {
      map.set(directive.name(), directive.template as TemplateRef<unknown>);
    }
    return map as ReadonlyMap<AndesMarkdownRendererName, TemplateRef<unknown>>;
  });

  /** The parsed document. A text that extends the last one reuses its finished blocks. */
  private readonly parsed = computed(() => {
    const result = andesParseMarkdown(
      this.source(),
      {
        citations: Object.keys(this.sources()),
        autolink: this.autolink(),
        streaming: this.streaming(),
        math: this.math(),
      },
      this.previous,
    );
    this.previous = result;
    return result;
  });

  protected readonly blocks = computed(() =>
    this.display() === 'inline' ? [] : this.parsed().blocks,
  );

  protected readonly inlineNodes = computed(() =>
    this.display() === 'inline'
      ? andesParseMarkdownInline(this.source(), {
          citations: Object.keys(this.sources()),
          autolink: this.autolink(),
          streaming: this.streaming(),
          math: this.math(),
        })
      : [],
  );

  protected readonly footnotes = computed(() =>
    this.display() === 'inline'
      ? []
      : orderFootnotes(this.blocks(), this.parsed().footnotes),
  );

  /** The footnote ids in the order they are numbered. */
  readonly footnoteOrder = computed(() =>
    this.footnotes().map((note) => note.id),
  );

  /** The citation ids in the order they first appear: the number of a numbered citation. */
  readonly citationOrder = computed(() => {
    if (this.display() === 'inline') {
      return this.inlineNodes()
        .flatMap((node) => (node.type === 'citation' ? [node.id] : []))
        .filter((id, index, all) => all.indexOf(id) === index);
    }
    return andesCollectMarkdownCitations(this.blocks());
  });

  protected readonly contentWidthCss = computed(() => {
    const width = this.contentWidth();
    return typeof width === 'number' ? `${width}px` : (width ?? null);
  });

  /** @internal Called by the parts that draw the links. */
  linkClicked(link: AndesMarkdownLinkClick): void {
    this.linkClick.emit(link);
  }

  protected backLabel(index: number): string {
    return this.resolvedLabels().footnoteBack.replace('{index}', String(index));
  }

  protected back(event: Event, id: string): void {
    event.preventDefault();
    this.jumpTo(`[data-footnote-ref="${id}"]`);
  }

  /** @internal Called by the parts that draw footnote markers. */
  jumpTo(selector: string): void {
    const target = this.host.nativeElement.querySelector<HTMLElement>(selector);
    target?.scrollIntoView?.({ block: 'nearest' });
    target?.focus({ preventScroll: true });
  }

  /** @internal Called by the parts that draw code and heading anchors. */
  async copy(info: AndesMarkdownCopy): Promise<boolean> {
    try {
      await copyToClipboard(info.text, this.document.defaultView);
    } catch (error) {
      this.copyFailed.emit(error);
      return false;
    }
    this.copied.emit(info);
    return true;
  }
}
