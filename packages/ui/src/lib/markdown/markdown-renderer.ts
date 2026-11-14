import { Directive, inject, input, TemplateRef } from '@angular/core';

import type {
  AndesMarkdownRendererContexts,
  AndesMarkdownRendererName,
} from './markdown-types';

/**
 * Replaces how `andes-markdown` draws one kind of element. Put it on an `ng-template` inside the
 * `andes-markdown` element; the template receives the parsed node as `$implicit` plus what that
 * element needs (see `AndesMarkdownRendererContexts`). Draw the children of a heading, paragraph,
 * quote or link with `andes-markdown-inlines` or `andes-markdown-blocks`.
 *
 * The node is data, never markup: a renderer writes it with the template's own bindings, so the
 * document stays free of injected HTML.
 *
 * @example
 * <andes-markdown [source]="text">
 *   <ng-template andesMarkdownRenderer="heading" let-heading let-level="level" let-id="id">
 *     <p [id]="id" class="my-title" [attr.aria-level]="level" role="heading">
 *       <andes-markdown-inlines [nodes]="heading.children" />
 *     </p>
 *   </ng-template>
 * </andes-markdown>
 */
@Directive({ selector: 'ng-template[andesMarkdownRenderer]' })
export class AndesMarkdownRenderer<
  N extends AndesMarkdownRendererName = AndesMarkdownRendererName,
> {
  /** Which element the template draws. */
  readonly name = input.required<N>({ alias: 'andesMarkdownRenderer' });
  readonly template =
    inject<TemplateRef<AndesMarkdownRendererContexts[N]>>(TemplateRef);

  static ngTemplateContextGuard<N extends AndesMarkdownRendererName>(
    _directive: AndesMarkdownRenderer<N>,
    _context: unknown,
  ): _context is AndesMarkdownRendererContexts[N] {
    return true;
  }
}
