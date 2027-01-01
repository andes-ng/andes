import type { AndesMarkdownFormula } from '@andes-ng/ui';

/** The part of the formula library the adapter uses, so none of its types reach the public API. */
export interface FormulaLibrary {
  render(
    source: string,
    target: HTMLElement,
    options: Record<string, unknown>,
  ): void;
}

export function katexFormula(
  load: () => Promise<FormulaLibrary>,
): AndesMarkdownFormula {
  return {
    async draw(source, target, block) {
      const library = await load();
      library.render(source, target, {
        displayMode: block,
        throwOnError: true,
        // The text is not the application's: no command may make a link, load a file or set an
        // attribute, and no size or macro may grow without bound.
        trust: false,
        strict: 'ignore',
        maxSize: 50,
        maxExpand: 1000,
        output: 'htmlAndMathml',
      });
    },
  };
}
