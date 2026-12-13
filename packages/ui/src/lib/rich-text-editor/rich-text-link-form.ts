import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideUnlink, lucideX } from '@ng-icons/lucide';

import { AndesButton } from '../button/button';
import { provideAndesFieldBoundary } from '../form-field/field-binding';
import { AndesInput } from '../input/input';
import { AndesTooltip } from '../tooltip/tooltip';
import { AndesTooltipTrigger } from '../tooltip/tooltip-trigger';
import { ANDES_RICH_TEXT_HOST } from './rich-text-editor-types';

let nextId = 0;

/**
 * The body of the link popover: one address field applied with Enter, and Apply, Remove (when
 * the caret is in a link) and Cancel buttons. A rejected address shows an error under the field
 * and keeps focus there. It lives inside the editor's popover and talks to the editor through
 * `ANDES_RICH_TEXT_HOST`.
 */
@Component({
  selector: 'andes-rich-text-link-form',
  imports: [AndesButton, AndesInput, AndesTooltip, AndesTooltipTrigger, NgIcon],
  viewProviders: [
    provideAndesFieldBoundary(),
    provideIcons({ lucideCheck, lucideUnlink, lucideX }),
  ],
  templateUrl: './rich-text-link-form.html',
  styleUrl: './rich-text-link-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-slot': 'rich-text-link-form' },
})
export class AndesRichTextLinkForm {
  protected readonly editor = inject(ANDES_RICH_TEXT_HOST);

  protected readonly address = signal('');
  protected readonly invalid = signal(false);
  protected readonly errorId = `andes-rich-text-link-error-${nextId++}`;

  constructor() {
    // Each time the popover opens, start from the link under the caret (or from nothing).
    effect(() => {
      if (this.editor.linkOpen()) {
        untracked(() => {
          this.address.set(this.editor.link()?.href ?? '');
          this.invalid.set(false);
        });
      }
    });
  }

  protected apply(): void {
    if (this.editor.applyLink(this.address())) {
      this.invalid.set(false);
      this.editor.linkOpen.set(false);
    } else {
      this.invalid.set(true);
    }
  }

  protected remove(): void {
    this.editor.removeLink();
    this.editor.linkOpen.set(false);
  }

  protected cancel(): void {
    this.editor.linkOpen.set(false);
  }

  protected onAddress(value: string): void {
    this.address.set(value);
    this.invalid.set(false);
  }
}
