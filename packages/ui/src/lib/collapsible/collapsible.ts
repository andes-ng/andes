import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  model,
  untracked,
} from '@angular/core';

import { AndesCollapsibleGroups } from './collapsible-groups';
import { ANDES_COLLAPSIBLE, AndesCollapsibleApi } from './collapsible-types';

let nextCollapsibleId = 0;

/**
 * A region that expands and collapses. The root owns the `open` state; any number of
 * `andesCollapsibleTrigger`s toggle it and one `<andes-collapsible-content>` shows it.
 *
 * ```html
 * <andes-collapsible [(open)]="open">
 *   <button andesCollapsibleTrigger>Details</button>
 *   <andes-collapsible-content>...</andes-collapsible-content>
 * </andes-collapsible>
 * ```
 *
 * Works uncontrolled too: `open` is a `model()`, so without a binding it keeps its own state,
 * and `[open]="true"` seeds it expanded.
 */
@Component({
  selector: 'andes-collapsible',
  exportAs: 'andesCollapsible',
  template: `<ng-content />`,
  styleUrl: './collapsible.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: ANDES_COLLAPSIBLE,
      useExisting: AndesCollapsible,
    },
  ],
  host: {
    'data-slot': 'collapsible',
    '[attr.data-state]': "isOpen() ? 'open' : 'closed'",
    '[attr.data-disabled]': "isDisabled() ? '' : null",
  },
})
export class AndesCollapsible implements AndesCollapsibleApi {
  /** Whether the content is expanded. Two-way bindable: `[(open)]`; `(openChange)` fires when a
   *  trigger or a method changes it. */
  readonly open = model(false);
  /** Blocks the triggers and `toggle()`. The `open` model can still be set programmatically. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Collapsibles that share a name hold at most one open: opening one closes the others, which
   *  emit `openChange`. The name is application wide; a disabled member is left as it is. */
  readonly group = input<string>();

  readonly contentId = `andes-collapsible-content-${++nextCollapsibleId}`;

  readonly isOpen = computed(() => this.open());
  readonly isDisabled = computed(() => this.disabled());

  constructor() {
    const groups = inject(AndesCollapsibleGroups);
    inject(DestroyRef).onDestroy(groups.join(this));
    effect(() => {
      if (this.group() && this.open()) {
        untracked(() => groups.closeOthers(this));
      }
    });
  }

  /** Flips `open` unless the collapsible is disabled. */
  toggle(): void {
    if (!this.isDisabled()) {
      this.open.update((open) => !open);
    }
  }

  /** Expands the content (no-op when disabled). */
  expand(): void {
    if (!this.isDisabled()) {
      this.open.set(true);
    }
  }

  /** Collapses the content (no-op when disabled). */
  collapse(): void {
    if (!this.isDisabled()) {
      this.open.set(false);
    }
  }
}
