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

/** Typesets the formulas of a document in place of their source. */
export interface AndesMarkdownFormula {
  /**
   * Fills `target`, which is in the document but hidden until the promise resolves. `block` is a
   * formula on its own line. Rejects when the source cannot be typeset, and the source stays on
   * screen.
   */
  draw(source: string, target: HTMLElement, block: boolean): Promise<void>;
}

/** Provide one to have `andes-markdown` read and typeset formulas. */
export const ANDES_MARKDOWN_FORMULAS = new InjectionToken<AndesMarkdownFormula>(
  'ANDES_MARKDOWN_FORMULAS',
);
