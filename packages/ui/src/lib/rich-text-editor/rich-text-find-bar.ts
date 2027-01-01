import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCaseSensitive,
  lucideChevronDown,
  lucideChevronUp,
  lucideWholeWord,
  lucideX,
} from '@ng-icons/lucide';

import { AndesButton } from '../button';
import { provideAndesFieldBoundary } from '../form-field';
import { AndesInput } from '../input';
import { AndesToggle } from '../toggle';
import { AndesTooltip, AndesTooltipTrigger } from '../tooltip';
import {
  ANDES_RICH_TEXT_HOST,
  AndesRichTextFindHost,
} from './rich-text-editor-types';

/**
 * The search and replace bar. It sits with the toolbar, in the flow of the editor, so it never
 * covers the text being searched. Enter goes to the next match (Shift+Enter to the previous one),
 * Enter in the replacement field replaces, and Escape closes the bar.
 */
@Component({
  selector: 'andes-rich-text-find-bar',
  imports: [
    AndesButton,
    AndesInput,
    AndesToggle,
    AndesTooltip,
    AndesTooltipTrigger,
    NgIcon,
  ],
  viewProviders: [
    provideAndesFieldBoundary(),
    provideIcons({
      lucideCaseSensitive,
      lucideChevronDown,
      lucideChevronUp,
      lucideWholeWord,
      lucideX,
    }),
  ],
  templateUrl: './rich-text-find-bar.html',
  styleUrl: './rich-text-find-bar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-slot': 'rich-text-find-bar',
    role: 'search',
    '[attr.aria-label]': 'editor.labelStrings().find',
    '(keydown)': 'onKeydown($event)',
  },
})
export class AndesRichTextFindBar {
  protected readonly editor = inject(
    ANDES_RICH_TEXT_HOST,
  ) as AndesRichTextFindHost;
  protected readonly find = this.editor.findSession;

  private readonly queryField = viewChild.required<AndesInput>('queryField');

  protected readonly count = computed(() => {
    const labels = this.editor.labelStrings();
    const { current, total } = this.find.position();
    if (this.find.query() === '') return '';
    return total === 0
      ? labels.findNoResults
      : labels.findCount
          .replace('{current}', String(current))
          .replace('{total}', String(total));
  });

  constructor() {
    afterNextRender(() => this.focus());
  }

  /** Puts the caret in the search field with its text selected, ready to type over. */
  focus(): void {
    this.queryField().focus({ cursor: 'all' });
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    this.editor.closeFind();
  }

  protected onQueryKey(event: KeyboardEvent): void {
    if (event.key !== 'Enter' || event.isComposing) return;
    event.preventDefault();
    if (event.shiftKey) this.find.previous();
    else this.find.next();
  }

  protected onReplacementKey(event: KeyboardEvent): void {
    if (event.key !== 'Enter' || event.isComposing) return;
    event.preventDefault();
    this.editor.replaceCurrent();
  }
}
