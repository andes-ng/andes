import {
  makeEnvironmentProviders,
  type EnvironmentProviders,
} from '@angular/core';
import { ANDES_MARKDOWN_FORMULAS } from '@andes-ng/ui';

import { katexFormula } from './katex';

/**
 * Has every `andes-markdown` read `$…$` and `$$…$$` and typeset them; `[math]="false"` leaves a
 * document as written. The application installs `katex`, which is fetched the first time a
 * formula appears, and adds its styles (and with them its fonts) to the build:
 * `"styles": ["node_modules/katex/dist/katex.min.css"]`.
 *
 * @example
 * bootstrapApplication(App, { providers: [provideAndesMarkdownKatex()] });
 */
export function provideAndesMarkdownKatex(): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: ANDES_MARKDOWN_FORMULAS,
      useFactory: () =>
        katexFormula(async () => (await import('katex')).default),
    },
  ]);
}
