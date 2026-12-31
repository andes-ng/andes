import {
  afterRenderEffect,
  booleanAttribute,
  computed,
  Directive,
  ElementRef,
  inject,
  input,
} from '@angular/core';

import { ANDES_BUTTON_CONTEXT } from '../button';
import { ANDES_COLLAPSIBLE } from './collapsible-types';

/**
 * Toggles the surrounding `<andes-collapsible>`. Use it on whatever element suits the design:
 *
 * - `<button andesCollapsibleTrigger>` - a native button, which already brings focus and
 *   Enter/Space handling;
 * - `<andes-collapsible-trigger>` or any other element (`<div andesCollapsibleTrigger>`,
 *   `<h3 andesCollapsibleTrigger>`) - given `role="button"`, a tab stop and Enter/Space
 *   handling.
 *
 * - `<andes-button andesCollapsibleTrigger>` - the button it renders is the control: it takes
 *   the ARIA state and the root's `disabled`, and the wrapper gets no role of its own.
 *
 * Wires `aria-expanded`, `aria-controls` and `data-state`, so an icon inside can rotate with
 * `[data-state='open'] .icon { transform: rotate(180deg) }`.
 */
@Directive({
  selector: 'andes-collapsible-trigger, [andesCollapsibleTrigger]',
  // Read by an `andes-button` on the same element, so the root's `disabled` reaches it. The
  // trigger's own `disabled` already does: both declare an input of that name.
  providers: [
    {
      provide: ANDES_BUTTON_CONTEXT,
      useFactory: () => ({ disabled: inject(ANDES_COLLAPSIBLE).isDisabled }),
    },
  ],
  host: {
    'data-slot': 'collapsible-trigger',
    '[attr.type]': 'type',
    '[attr.role]': 'plain ? "button" : null',
    '[attr.tabindex]': 'tabIndex()',
    '[attr.disabled]': 'native && isDisabled() ? "" : null',
    '[attr.aria-disabled]': 'plain ? isDisabled() || null : null',
    '[attr.aria-expanded]': 'wrapper ? null : collapsible.isOpen()',
    '[attr.aria-controls]': 'wrapper ? null : collapsible.contentId',
    '[attr.data-state]': "collapsible.isOpen() ? 'open' : 'closed'",
    '[attr.data-disabled]': "isDisabled() ? '' : null",
    '(click)': 'onClick()',
    '(keydown)': 'onKeydown($event)',
  },
})
export class AndesCollapsibleTrigger {
  protected readonly collapsible = inject(ANDES_COLLAPSIBLE);
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** Disables only this trigger; the root's own `disabled` disables every trigger. */
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly native = this.element.tagName === 'BUTTON';
  /** An `andes-button`: the control is the button (or link) it renders inside. */
  protected readonly wrapper = this.element.tagName === 'ANDES-BUTTON';
  /** Neither of the above: the host itself has to be made into a button. */
  protected readonly plain = !this.native && !this.wrapper;
  /** A native button inside a `<form>` would otherwise submit it. */
  protected readonly type = this.native
    ? (this.element.getAttribute('type') ?? 'button')
    : null;

  protected readonly isDisabled = computed(
    () => this.disabled() || this.collapsible.isDisabled(),
  );
  protected readonly tabIndex = computed(() =>
    this.plain ? (this.isDisabled() ? -1 : 0) : null,
  );

  constructor() {
    if (!this.wrapper) {
      return;
    }
    // The wrapper is invisible to assistive technology: the state goes on what gets focus.
    afterRenderEffect(() => {
      const open = this.collapsible.isOpen();
      const control = this.element.querySelector('button, a');
      control?.setAttribute('aria-expanded', String(open));
      control?.setAttribute('aria-controls', this.collapsible.contentId);
    });
  }

  protected onClick(): void {
    if (!this.isDisabled()) {
      this.collapsible.toggle();
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (!this.plain || this.isDisabled() || event.target !== this.element) {
      return;
    }
    const isLink =
      this.element.tagName === 'A' && this.element.hasAttribute('href');
    // A link already turns Enter into a click.
    if (event.key === ' ' || (event.key === 'Enter' && !isLink)) {
      event.preventDefault();
      this.collapsible.toggle();
    }
  }
}
