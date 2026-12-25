import {
  afterEveryRender,
  Directive,
  ElementRef,
  inject,
  signal,
} from '@angular/core';

/** What Tab can land on. */
const TABBABLE =
  'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), ' +
  'textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * A box that scrolls has to be reachable by keyboard, or whatever lies past its edge cannot
 * be read without a pointer (WCAG 2.1.1). It becomes a tab stop only while it overflows and
 * holds nothing Tab can already reach.
 *
 * @internal Part of the components' templates, not public API.
 */
@Directive({
  selector: '[andesScrollTabStop]',
  host: {
    '[attr.tabindex]': 'stop() ? 0 : null',
    // A narrower window makes a box overflow without anything rendering.
    '(window:resize)': 'measure()',
  },
})
export class AndesScrollTabStop {
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly stop = signal(false);

  constructor() {
    afterEveryRender({ read: () => this.measure() });
  }

  protected measure(): void {
    const box = this.element;
    this.stop.set(
      (box.scrollHeight > box.clientHeight ||
        box.scrollWidth > box.clientWidth) &&
        box.querySelector(TABBABLE) === null,
    );
  }
}
