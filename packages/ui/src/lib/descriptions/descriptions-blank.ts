import {
  afterNextRender,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  signal,
} from '@angular/core';

/**
 * Says whether the element renders neither text nor an element. A value is projected content, so
 * only the rendered DOM knows it is empty, and it can fill in or empty out long after the parent
 * last rendered. Not part of the public API.
 */
@Directive({ selector: '[andesDescriptionsBlank]', exportAs: 'blank' })
export class AndesDescriptionsBlank {
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);

  /** `false` until the browser has rendered, so a server renders no placeholder. */
  readonly blank = signal(false);

  constructor() {
    afterNextRender(() => {
      const check = () =>
        this.blank.set(
          !this.element.textContent?.trim() &&
            this.element.firstElementChild === null,
        );
      check();
      if (typeof MutationObserver === 'undefined') {
        return;
      }
      const observer = new MutationObserver(check);
      observer.observe(this.element, {
        childList: true,
        characterData: true,
        subtree: true,
      });
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
