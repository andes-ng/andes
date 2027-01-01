import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
  TemplateRef,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowLeft, lucideMinus, lucidePlus } from '@ng-icons/lucide';

import { AndesButton } from '../button';
import {
  AndesDrawer,
  AndesDrawerContent,
  AndesDrawerHeader,
  AndesDrawerTitle,
} from '../drawer';
import { AndesEmpty } from '../empty';
import { provideAndesFieldBoundary } from '../form-field';
import { AndesInput } from '../input';
import { AndesPopconfirm } from '../popconfirm';
import { AndesPopconfirmTrigger } from '../popover';
import { AndesSegmented } from '../segmented';
import {
  AndesSheet,
  AndesSheetContent,
  AndesSheetHeader,
  AndesSheetTitle,
} from '../sheet';
import { AndesSpinner } from '../spinner';
import { andesDiffTemplateLines } from '../template-engine';
import {
  ANDES_RICH_TEXT_HOST,
  AndesRichTextVersion,
  AndesRichTextVersionsHost,
} from './rich-text-editor-types';
import { injectAndesRichTextNarrow } from './rich-text-narrow';

/**
 * The saved versions of the text: a side sheet, or a drawer on a narrow screen, with the list, one
 * version as read-only text or as what changed since, and restoring it. The versions are the
 * application's: this only lists them and asks the editor to save or restore.
 */
@Component({
  selector: 'andes-rich-text-versions',
  imports: [
    AndesButton,
    AndesDrawer,
    AndesDrawerContent,
    AndesDrawerHeader,
    AndesDrawerTitle,
    AndesEmpty,
    AndesInput,
    AndesPopconfirm,
    AndesPopconfirmTrigger,
    AndesSegmented,
    AndesSheet,
    AndesSheetContent,
    AndesSheetHeader,
    AndesSheetTitle,
    AndesSpinner,
    NgIcon,
    NgTemplateOutlet,
  ],
  viewProviders: [
    provideAndesFieldBoundary(),
    provideIcons({ lucideArrowLeft, lucideMinus, lucidePlus }),
  ],
  templateUrl: './rich-text-versions.html',
  styleUrl: './rich-text-versions.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AndesRichTextVersions {
  protected readonly editor = inject(
    ANDES_RICH_TEXT_HOST,
  ) as AndesRichTextVersionsHost;
  protected readonly labels = this.editor.labelStrings;
  protected readonly narrow = injectAndesRichTextNarrow();

  /** Draws a version as read-only text; the editor owns it, so that it is drawn as it writes. */
  readonly preview =
    input.required<TemplateRef<{ $implicit: AndesRichTextVersion }>>();

  protected readonly name = signal('');
  /** A version was just restored: focus goes to the text, not back where it came from. */
  protected readonly restoring = linkedSignal<boolean, boolean>({
    source: () => this.editor.versionsOpen(),
    computation: (open, previous) => (open ? false : !!previous?.value),
  });
  /** The version being looked at; closing the panel goes back to the list. */
  protected readonly selected = linkedSignal<boolean, string | null>({
    source: () => this.editor.versionsOpen(),
    computation: () => null,
  });
  protected readonly current = computed(
    () =>
      this.editor.versionList().find(({ id }) => id === this.selected()) ??
      null,
  );
  protected readonly view = linkedSignal<string | null, 'version' | 'changes'>({
    source: this.selected,
    computation: () => 'version',
  });
  protected readonly views = computed(() => [
    { value: 'version', label: this.labels().versionsShow },
    { value: 'changes', label: this.labels().versionsChanges },
  ]);

  private readonly dates = computed(
    () =>
      new Intl.DateTimeFormat(this.editor.dateLocale(), {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
  );

  protected readonly rows = computed(() =>
    this.editor.versionList().map((version) => {
      const name = version.name || this.labels().versionsUnnamed;
      const date = new Date(version.date);
      const when = Number.isNaN(date.getTime())
        ? ''
        : this.dates().format(date);
      const meta = [version.author, when].filter(Boolean).join(' · ');
      return { id: version.id, name, meta };
    }),
  );
  protected readonly row = computed(
    () => this.rows().find(({ id }) => id === this.selected()) ?? null,
  );

  protected readonly changes = computed(() => {
    const version = this.current();
    return version
      ? andesDiffTemplateLines(
          this.editor.versionText(version),
          this.editor.currentText(),
        )
      : [];
  });
  protected readonly changed = computed(() =>
    this.changes().some(({ type }) => type !== 'equal'),
  );

  protected save(): void {
    this.editor.saveVersion(this.name());
    this.name.set('');
  }

  protected chooseView(value: unknown): void {
    this.view.set(value === 'changes' ? 'changes' : 'version');
  }

  protected restore(): void {
    const version = this.current();
    if (!version) return;
    this.restoring.set(true);
    this.editor.restoreVersion(version);
  }

  protected afterOpenChange(open: boolean): void {
    if (!open && this.restoring()) this.editor.focusEditor();
  }
}
