import { InjectionToken } from '@angular/core';

import type { AndesMarkdownContext } from './markdown-types';

/** What `andes-markdown` offers to the parts that draw its blocks and inline nodes. Internal. */
export const ANDES_MARKDOWN = new InjectionToken<AndesMarkdownContext>(
  'ANDES_MARKDOWN',
);
