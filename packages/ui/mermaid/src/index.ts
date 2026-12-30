import {
  makeEnvironmentProviders,
  type EnvironmentProviders,
} from '@angular/core';
import { ANDES_MARKDOWN_DRAWINGS } from '@andes-ng/ui';

import { mermaidDrawing } from './mermaid';

/**
 * Has every `andes-markdown` draw its `mermaid` fences. The application installs `mermaid`; it
 * is fetched the first time a diagram appears.
 *
 * @example
 * bootstrapApplication(App, { providers: [provideAndesMarkdownMermaid()] });
 */
export function provideAndesMarkdownMermaid(): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: ANDES_MARKDOWN_DRAWINGS,
      multi: true,
      useFactory: () =>
        mermaidDrawing(async () => (await import('mermaid')).default),
    },
  ]);
}
