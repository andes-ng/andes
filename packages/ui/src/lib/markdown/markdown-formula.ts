import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  effect,
  type ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

import { AndesMarkdownCode } from './markdown-code';
import { ANDES_MARKDOWN } from './markdown-context';
import type { AndesMarkdownFormula } from './markdown-drawing';
import { drawOnStage } from './markdown-stage';

/**
 * A formula: its source until it is complete and typeset, or for good when it cannot be. Internal
 * to `andes-markdown`.
 */
@Component({
  selector: 'andes-markdown-formula',
  imports: [AndesMarkdownCode],
  templateUrl: './markdown-formula.html',
  styleUrl: './markdown-formula.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-slot': 'markdown-formula',
    '[attr.data-block]': 'block() ? "" : null',
  },
})
export class AndesMarkdownFormulaView {
  protected readonly context = inject(ANDES_MARKDOWN);

  readonly formula = input.required<AndesMarkdownFormula>();
  readonly value = input.required<string>();
  /** A formula on its own line. */
  readonly block = input(false, { transform: booleanAttribute });
  /** `false` while a block formula is still being written. */
  readonly closed = input(true);

  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  protected readonly drawn = signal(false);

  constructor() {
    effect((onCleanup) => {
      const value = this.value();
      const block = this.block();
      const formula = this.formula();
      const stage = this.stage().nativeElement;
      if (!this.closed()) {
        this.drawn.set(false);
        return;
      }
      onCleanup(
        drawOnStage(
          stage,
          (sheet) => formula.draw(value, sheet, block),
          (done) => this.drawn.set(done),
        ),
      );
    });
  }
}
