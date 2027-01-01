import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBraces, lucideTrash2 } from '@ng-icons/lucide';

import { AndesAlert } from '../alert';
import { AndesButton } from '../button';
import { AndesFormField, provideAndesFieldBoundary } from '../form-field';
import { AndesInput } from '../input';
import { AndesInputNumber } from '../input-number';
import { AndesSelect } from '../select';
import {
  ANDES_RICH_TEXT_HOST,
  AndesRichTextDocumentHost,
  AndesRichTextLabels,
} from './rich-text-editor-types';
import type {
  AndesRichTextAtom,
  AndesRichTextTemplateMarker,
} from './rich-text-model';
import {
  andesTemplateEachParts,
  andesTemplateIsPath,
} from './rich-text-template';

/** The format option that means "no format". */
const NONE = '-';

/** The editor members the forms use on top of the document host. */
export interface AndesRichTextTemplateFormHost extends AndesRichTextDocumentHost {
  readonly editingAtom: () => { readonly atom: AndesRichTextAtom } | null;
  readonly editingMarker: () => {
    readonly id: string;
    readonly marker: AndesRichTextTemplateMarker;
  } | null;
  applyAtom(atom: AndesRichTextAtom | null): void;
  applyMarker(marker: AndesRichTextTemplateMarker): void;
  unwrapMarker(): void;
  closeForms(): void;
}

/**
 * The small forms behind a click on a variable chip (its format, format option and fallback, or
 * removing it) and on a logic marker (the condition, or the list and the item name of a loop,
 * or removing the block while keeping what is inside).
 */
@Component({
  selector: 'andes-rich-text-template-form',
  imports: [
    AndesAlert,
    AndesButton,
    AndesFormField,
    AndesInput,
    AndesInputNumber,
    AndesSelect,
    NgIcon,
  ],
  viewProviders: [
    provideAndesFieldBoundary(),
    provideIcons({ lucideBraces, lucideTrash2 }),
  ],
  templateUrl: './rich-text-template-form.html',
  styleUrl: './rich-text-template-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-slot': 'rich-text-template-form' },
})
export class AndesRichTextTemplateForm {
  protected readonly editor = inject(
    ANDES_RICH_TEXT_HOST,
  ) as AndesRichTextTemplateFormHost;

  readonly kind = input<'variable' | 'logic'>('variable');

  protected readonly labels = computed<AndesRichTextLabels>(() =>
    this.editor.labelStrings(),
  );

  protected readonly path = signal('');
  protected readonly formatter = signal<string>(NONE);
  protected readonly argument = signal('');
  protected readonly fallback = signal('');
  protected readonly expr = signal('');
  protected readonly list = signal<string | null>(null);
  protected readonly alias = signal('item');

  protected readonly entry = computed(
    () =>
      this.editor
        .variableCatalogue()
        .find((item) => item.path === this.path()) ?? null,
  );
  protected readonly formatterOptions = computed(() => {
    const type = this.entry()?.type ?? 'text';
    const options = [
      { value: NONE, label: this.labels().variableFormatterNone },
    ];
    for (const formatter of this.editor.formatterList()) {
      if (
        !formatter.types ||
        formatter.types.includes(type) ||
        formatter.name === this.formatter()
      ) {
        options.push({ value: formatter.name, label: formatter.label });
      }
    }
    return options;
  });

  private readonly defaultArgument = computed(
    () =>
      this.editor.formatterList().find((f) => f.name === this.formatter())
        ?.argument,
  );
  protected readonly hasArgument = computed(
    () => this.defaultArgument() !== undefined,
  );
  /** Decimals or a length: a formatter says so by the default it offers. */
  protected readonly numericArgument = computed(() =>
    /^\d+$/.test(this.defaultArgument() ?? ''),
  );
  protected readonly argumentNumber = computed(() => {
    const value = Number(this.argument() || Number.NaN);
    return Number.isFinite(value) ? value : null;
  });

  protected readonly conditionOptions = computed(() =>
    this.editor
      .variableCatalogue()
      .filter((entry) => entry.type !== 'list' && entry.type !== 'object')
      .map((entry) => ({
        value: entry.path,
        label: `${entry.label} (${entry.path})`,
      })),
  );

  protected readonly listOptions = computed(() =>
    this.editor
      .variableCatalogue()
      .filter((entry) => entry.type === 'list')
      .map((entry) => ({ value: entry.path, label: entry.label })),
  );

  protected readonly marker = computed(
    () => this.editor.editingMarker()?.marker ?? null,
  );

  constructor() {
    effect(() => {
      const editing = this.editor.editingAtom();
      untracked(() => {
        if (!editing) return;
        const atom = editing.atom;
        this.path.set(atom.path);
        const filters = atom.filters ?? '';
        const first = filters.split('|')[0]?.trim() ?? '';
        const colon = first.indexOf(':');
        this.formatter.set(
          (colon === -1 ? first : first.slice(0, colon).trim()) || NONE,
        );
        this.argument.set(colon === -1 ? '' : first.slice(colon + 1).trim());
        this.fallback.set(atom.fallback ?? '');
      });
    });
    effect(() => {
      const editing = this.editor.editingMarker();
      untracked(() => {
        if (!editing) return;
        const expr = editing.marker.expr ?? '';
        this.expr.set(expr);
        if (editing.marker.kind === 'each') {
          const parts = andesTemplateEachParts(expr);
          this.list.set(parts.list || this.listOptions()[0]?.value || null);
          this.alias.set(parts.alias === 'this' ? 'item' : parts.alias);
        }
      });
    });
  }

  protected onFormatter(value: unknown): void {
    const name = typeof value === 'string' ? value : NONE;
    this.formatter.set(name);
    const formatter = this.editor.formatterList().find((f) => f.name === name);
    this.argument.set(formatter?.argument ?? '');
  }

  protected onArgumentNumber(value: unknown): void {
    this.argument.set(value === null ? '' : String(value));
  }

  protected applyVariable(): void {
    const name = this.formatter();
    const filters =
      name === NONE
        ? undefined
        : this.argument().trim()
          ? `${name}:${this.argument().trim()}`
          : name;
    this.editor.applyAtom({
      kind: 'variable',
      path: this.path(),
      ...(filters ? { filters } : {}),
      ...(this.fallback().trim() ? { fallback: this.fallback().trim() } : {}),
    });
  }

  protected removeVariable(): void {
    this.editor.applyAtom(null);
  }

  protected applyLogic(): void {
    const marker = this.marker();
    if (!marker) return;
    if (marker.kind === 'each') {
      const list = this.list();
      if (!list || !andesTemplateIsPath(list)) return;
      const alias =
        this.alias()
          .trim()
          .replace(/[^\w$]/g, '') || 'item';
      this.editor.applyMarker({ kind: 'each', expr: `${list} as ${alias}` });
    } else {
      const expr = this.expr().trim();
      if (expr === '') return;
      this.editor.applyMarker({ kind: marker.kind, expr });
    }
  }

  protected chooseList(value: unknown): void {
    this.list.set(typeof value === 'string' ? value : null);
  }

  protected pickCondition(value: unknown): void {
    if (typeof value === 'string') this.expr.set(value);
  }
}
