import {
  booleanAttribute,
  Directive,
  inject,
  input,
  TemplateRef,
} from '@angular/core';

import { AndesToolbarGroup } from './toolbar-group';

/**
 * One control of an `andes-toolbar`. It is a template, so the toolbar can draw it in the row or in
 * its "More" panel.
 */
@Directive({ selector: 'ng-template[andesToolbarItem]' })
export class AndesToolbarItem {
  /** @internal What the toolbar draws. */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
  /** @internal The group the control is written in, if any. */
  readonly group = inject(AndesToolbarGroup, { optional: true });

  /** A pinned control never moves into the "More" panel. */
  readonly pinned = input(false, { transform: booleanAttribute });
  /** A name for `AndesToolbar.reveal()`. */
  readonly key = input<string>();
}
