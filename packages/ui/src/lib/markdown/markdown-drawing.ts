import { InjectionToken } from '@angular/core';

/** Draws the fenced blocks of one language in place of their source. */
export interface AndesMarkdownDrawing {
  /** The language of the fences it draws, in lower case. */
  readonly language: string;
  /**
   * Fills `target`, which is in the document but hidden until the promise resolves. Rejects when
   * the source cannot be drawn, and the source stays on screen. Colors are read from `target`, so
   * a drawing follows the theme around it.
   */
  draw(source: string, target: HTMLElement): Promise<void>;
}

/** Provide one or more, with `multi: true`, to have `andes-markdown` draw a language. */
export const ANDES_MARKDOWN_DRAWINGS = new InjectionToken<
  readonly AndesMarkdownDrawing[]
>('ANDES_MARKDOWN_DRAWINGS');
