import { NgTemplateOutlet } from '@angular/common';
import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  type TemplateRef,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideExternalLink } from '@ng-icons/lucide';

import {
  AndesHoverCard,
  AndesHoverCardContent,
  AndesHoverCardTrigger,
} from '../hover-card';
import { AndesImage } from '../image';
import { AndesTag } from '../tag';
import {
  AndesLink,
  AndesLinkAnchor,
  AndesParagraph,
  AndesText,
} from '../typography';
import { ANDES_MARKDOWN } from './markdown-context';
import { ANDES_MARKDOWN_FORMULAS } from './markdown-drawing';
import { AndesMarkdownFormulaView } from './markdown-formula';
import type {
  AndesMarkdownInline,
  AndesMarkdownRendererName,
  AndesMarkdownSource,
} from './markdown-types';
import { isExternalUrl, andesSanitizeMarkdownUrl } from './markdown-url';

/**
 * Draws a list of inline nodes (text, emphasis, code, links, images, citations). Used by
 * `andes-markdown`, and by a renderer template to draw the children of its node.
 *
 * Every address is checked again here: a link or image whose address is not a plain web, mail,
 * phone or relative one is written as its text. Text is only ever written as text.
 */
@Component({
  selector: 'andes-markdown-inlines',
  imports: [
    AndesHoverCard,
    AndesHoverCardContent,
    AndesHoverCardTrigger,
    AndesImage,
    AndesLink,
    AndesLinkAnchor,
    AndesMarkdownFormulaView,
    AndesTag,
    AndesParagraph,
    AndesText,
    NgIcon,
    NgTemplateOutlet,
  ],
  viewProviders: [provideIcons({ lucideExternalLink })],
  templateUrl: './markdown-inlines.html',
  styleUrl: './markdown-inlines.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-slot': 'markdown-inlines' },
})
export class AndesMarkdownInlines {
  protected readonly context = inject(ANDES_MARKDOWN);
  protected readonly formula = inject(ANDES_MARKDOWN_FORMULAS, {
    optional: true,
  });
  private readonly host =
    inject(DOCUMENT).defaultView?.location?.host?.toLowerCase() ?? null;

  /** The nodes to draw. */
  readonly nodes = input.required<readonly AndesMarkdownInline[]>();

  protected renderer(
    name: AndesMarkdownRendererName,
  ): TemplateRef<unknown> | null {
    return this.context.renderers().get(name) ?? null;
  }

  protected safe(href: string, kind: 'link' | 'image'): string | null {
    return andesSanitizeMarkdownUrl(href, kind);
  }

  protected external(href: string): boolean {
    return isExternalUrl(href, this.context.externalLinks(), this.host);
  }

  protected source(id: string): AndesMarkdownSource | null {
    const sources = this.context.sources();
    return (Object.hasOwn(sources, id) ? sources[id] : undefined) ?? null;
  }

  protected citationIndex(id: string): number {
    return this.context.citationOrder().indexOf(id) + 1;
  }

  protected citationName(id: string): string {
    const source = this.source(id);
    const index = String(this.citationIndex(id));
    if (!source?.title) {
      return this.context.resolvedLabels().citation.replace('{index}', index);
    }
    // The name of a link has to hold the text it shows: the number, for a numbered citation.
    return this.context.citationStyle() === 'number'
      ? `${index}. ${source.title}`
      : source.title;
  }

  protected footnoteIndex(id: string): number {
    return this.context.footnoteOrder().indexOf(id) + 1;
  }

  protected openFootnote(id: string, event: Event): void {
    event.preventDefault();
    this.context.jumpTo(`[id="${this.context.idPrefix()}fn-${id}"]`);
  }

  protected click(href: string, external: boolean, event: MouseEvent): void {
    this.context.linkClicked({ href, external, event });
  }

  /** The first tap on a touch screen only opens the card, so no link was followed yet. */
  protected clickCitation(href: string, event: MouseEvent): void {
    if (!event.defaultPrevented) {
      this.click(href, true, event);
    }
  }
}
