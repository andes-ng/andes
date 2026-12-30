import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  type ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

import { AndesButton } from '../button';
import { AndesMarkdownCode } from './markdown-code';
import { ANDES_MARKDOWN } from './markdown-context';
import type { AndesMarkdownDrawing } from './markdown-drawing';

/**
 * A fenced block whose language has a drawing: the source until the fence is closed and drawn, or
 * for good when it cannot be drawn. Internal to `andes-markdown`.
 */
@Component({
  selector: 'andes-markdown-drawing',
  imports: [AndesButton, AndesMarkdownCode],
  templateUrl: './markdown-drawing-block.html',
  styleUrl: './markdown-drawing-block.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-slot': 'markdown-drawing' },
})
export class AndesMarkdownDrawingBlock {
  private readonly context = inject(ANDES_MARKDOWN);
  private readonly document = inject(DOCUMENT);

  readonly drawing = input.required<AndesMarkdownDrawing>();
  readonly value = input.required<string>();
  /** `false` while the fence is still being written. */
  readonly closed = input.required<boolean>();

  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly theme = signal(0);
  protected readonly drawn = signal(false);
  protected readonly sourceShown = signal(false);

  protected readonly label = computed(() =>
    this.context
      .resolvedLabels()
      .diagram.replace('{language}', this.drawing().language),
  );

  protected readonly toggleLabel = computed(() => {
    const labels = this.context.resolvedLabels();
    return this.sourceShown() ? labels.hideSource : labels.showSource;
  });

  constructor() {
    this.followTheme();
    effect((onCleanup) => {
      this.theme();
      const value = this.value();
      const closed = this.closed();
      const drawing = this.drawing();
      const stage = this.stage().nativeElement;
      if (!closed) {
        this.drawn.set(false);
        return;
      }
      let stale = false;
      onCleanup(() => (stale = true));
      // Each attempt fills its own element, so a slow one cannot write over a newer one.
      const sheet = this.document.createElement('div');
      sheet.hidden = true;
      stage.append(sheet);
      drawing
        .draw(value, sheet)
        .then(() => {
          if (stale) return sheet.remove();
          stage.replaceChildren(sheet);
          sheet.hidden = false;
          this.drawn.set(true);
        })
        .catch(() => {
          sheet.remove();
          if (!stale) this.drawn.set(false);
        });
    });
  }

  private followTheme(): void {
    const view = this.document.defaultView;
    if (!view?.MutationObserver) return;
    const observer = new view.MutationObserver(() =>
      this.theme.update((turn) => turn + 1),
    );
    observer.observe(this.document.documentElement, {
      subtree: true,
      attributes: true,
      attributeFilter: ['data-andes-theme'],
    });
    inject(DestroyRef).onDestroy(() => observer.disconnect());
  }
}
