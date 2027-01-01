import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';

import {
  AndesCommand,
  andesCommandIsGroup,
  andesCommandIsSeparator,
  type AndesCommandEntry,
  type AndesCommandItem,
} from '../command';
import { ANDES_RICH_TEXT_HOST } from './rich-text-editor-types';

/** Why the menu is to close without a pick, and what had been searched. */
export interface AndesRichTextSlashDismissal {
  readonly reason: 'escape' | 'space' | 'backspace' | 'leave';
  readonly search: string;
  /** Where the focus went, when it left. */
  readonly next?: FocusEvent | undefined;
}

/**
 * The panel of the "/" menu: `andes-command` under the caret, with the focus in its search box.
 * It adds the keys that hand the text back to the writer.
 */
@Component({
  selector: 'andes-rich-text-slash-menu',
  imports: [AndesCommand],
  template: `<andes-command
    [items]="menu().entries"
    [label]="editor.labelStrings().slashMenu"
    [placeholder]="editor.labelStrings().slashSearch"
    [emptyText]="editor.labelStrings().slashEmpty"
    [resultsLabel]="results"
    [(search)]="search"
    (itemSelected)="pick($event.item)"
  />`,
  styleUrl: './rich-text-slash-menu.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-slot': 'rich-text-slash-menu',
    '(keydown)': 'onKeydown($event)',
    '(focusout)': 'onFocusOut($event)',
    '(mousedown)': '$event.preventDefault()',
  },
})
export class AndesRichTextSlashPanel {
  protected readonly editor = inject(ANDES_RICH_TEXT_HOST);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly entries = input.required<readonly AndesCommandEntry[]>();
  readonly picked = output<AndesCommandItem>();
  readonly dismissed = output<AndesRichTextSlashDismissal>();

  /**
   * The entries without their actions: the command runs an action the moment an item is picked,
   * and here it may only run once the "/" is gone.
   */
  protected readonly menu = computed(() => {
    const originals = new Map<string, AndesCommandItem>();
    const inert = (item: AndesCommandItem): AndesCommandItem => {
      originals.set(item.value, item);
      const { action: _, children, ...rest } = item;
      return { ...rest, ...(children && { children: children.map(entry) }) };
    };
    const entry = (given: AndesCommandEntry): AndesCommandEntry => {
      if (andesCommandIsSeparator(given)) return given;
      return andesCommandIsGroup(given)
        ? { ...given, items: given.items.map(inert) }
        : inert(given);
    };
    return { entries: this.entries().map(entry), originals };
  });

  protected pick(item: AndesCommandItem): void {
    this.picked.emit(this.menu().originals.get(item.value) ?? item);
  }

  protected readonly search = signal('');
  protected readonly results = (count: number): string =>
    this.editor.labelStrings().slashResults.replace('{count}', String(count));

  protected onKeydown(event: KeyboardEvent): void {
    const empty = this.search() === '';
    const reason =
      event.key === 'Escape' || event.key === 'Tab'
        ? 'escape'
        : empty && event.key === ' '
          ? 'space'
          : empty && event.key === 'Backspace'
            ? 'backspace'
            : null;
    if (!reason) return;
    // A dialog around the editor must not close on the same Escape.
    event.preventDefault();
    event.stopPropagation();
    this.dismissed.emit({ reason, search: this.search() });
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && this.host.nativeElement.contains(next)) return;
    this.dismissed.emit({
      reason: 'leave',
      search: this.search(),
      next: event,
    });
  }
}
