import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBraces, lucideSearch } from '@ng-icons/lucide';

import { provideAndesFieldBoundary } from '../form-field';
import { AndesInput } from '../input';
import { AndesScrollArea } from '../scroll-area';
import {
  ANDES_RICH_TEXT_HOST,
  AndesRichTextDocumentHost,
} from './rich-text-editor-types';
import {
  andesTemplateIsPath,
  AndesTemplateVariableEntry,
} from './rich-text-template';

let nextId = 0;

interface Group {
  readonly label: string;
  readonly items: readonly {
    readonly entry: AndesTemplateVariableEntry;
    readonly index: number;
  }[];
}

/**
 * The variable picker: the catalogue grouped by its headings and filtered by a query. In the
 * toolbar it has its own search field (arrow keys move through the list, Enter picks); under
 * the caret, after `{{`, the writing area keeps the focus and drives it with `move()` and
 * `choose()` - the combobox pattern, with the area's `aria-activedescendant` pointing at the
 * active option. A query that is a valid path but not in the catalogue offers itself too.
 */
@Component({
  selector: 'andes-rich-text-variable-list',
  imports: [AndesInput, AndesScrollArea, NgIcon],
  viewProviders: [
    provideAndesFieldBoundary(),
    provideIcons({ lucideBraces, lucideSearch }),
  ],
  templateUrl: './rich-text-variable-list.html',
  styleUrl: './rich-text-variable-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-slot': 'rich-text-variable-list' },
})
export class AndesRichTextVariableList {
  protected readonly editor = inject(
    ANDES_RICH_TEXT_HOST,
  ) as AndesRichTextDocumentHost;

  /** With a search field (the toolbar) or driven from the text (the caret suggestions). */
  readonly searchable = input(true);
  /** The query typed after `{{` (when not searchable). */
  readonly query = input('');
  readonly picked = output<AndesTemplateVariableEntry | { path: string }>();

  readonly listId = `andes-rich-text-variables-${nextId++}`;
  protected readonly search = signal('');
  readonly active = signal(0);

  private readonly raw = computed(() =>
    (this.searchable() ? this.search() : this.query()).trim(),
  );

  readonly matches = computed<readonly AndesTemplateVariableEntry[]>(() => {
    const query = this.raw().toLowerCase();
    const all = this.editor.variableCatalogue();
    if (query === '') {
      return all;
    }
    return all.filter(
      (entry) =>
        entry.path.toLowerCase().includes(query) ||
        entry.label.toLowerCase().includes(query) ||
        entry.group.toLowerCase().includes(query),
    );
  });

  /** A typed path that the catalogue does not have, offered as a free variable. */
  protected readonly free = computed(() => {
    const raw = this.raw();
    return raw !== '' &&
      andesTemplateIsPath(raw) &&
      this.matches().length === 0 &&
      !this.editor.variableCatalogue().some((entry) => entry.path === raw)
      ? raw
      : null;
  });

  protected readonly groups = computed<Group[]>(() => {
    const groups: {
      label: string;
      items: { entry: AndesTemplateVariableEntry; index: number }[];
    }[] = [];
    this.matches().forEach((entry, index) => {
      let group = groups.find((g) => g.label === entry.group);
      if (!group) {
        group = { label: entry.group, items: [] };
        groups.push(group);
      }
      group.items.push({ entry, index });
    });
    return groups;
  });

  /** How many options there are (the free path counts as the last one). */
  readonly count = computed(
    () => this.matches().length + (this.free() ? 1 : 0),
  );

  readonly activeId = computed(() =>
    this.count() === 0
      ? null
      : `${this.listId}-${Math.min(this.active(), this.count() - 1)}`,
  );

  constructor() {
    // The keyboard moves the active option, not the focus, so the list is scrolled to it.
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterRenderEffect(() => {
      const id = this.activeId();
      if (!id) return;
      host.querySelector(`#${id}`)?.scrollIntoView?.({ block: 'nearest' });
    });
  }

  protected optionId(index: number): string {
    return `${this.listId}-${index}`;
  }

  protected sample(entry: AndesTemplateVariableEntry): string {
    return this.editor.sampleValue(entry.path) ?? '';
  }

  /** Moves the active option (wrapping around). */
  move(delta: number): void {
    const count = this.count();
    if (count === 0) return;
    this.active.set((this.active() + delta + count) % count);
  }

  /** Picks the active option; `false` when there is none. */
  choose(): boolean {
    const index = Math.min(this.active(), this.count() - 1);
    if (index < 0) return false;
    this.pick(index);
    return true;
  }

  protected pick(index: number): void {
    const entry = this.matches()[index];
    if (entry) {
      this.picked.emit(entry);
    } else if (this.free()) {
      this.picked.emit({ path: this.free() as string });
    }
  }

  protected onSearch(value: string): void {
    this.search.set(value);
    this.active.set(0);
  }

  protected onSearchKey(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.move(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      this.choose();
    }
  }

  protected onOptionPointer(event: Event): void {
    // Keep the focus where it is (the text or the search field) while an option is clicked.
    event.preventDefault();
  }
}
