import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  linkedSignal,
  numberAttribute,
  signal,
  TemplateRef,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

import {
  AndesSpinner,
  AndesSpinnerPercent,
  AndesSpinnerSize,
  AndesSpinnerVariant,
  spinnerPercentAttribute,
} from './spinner';

const SCROLLABLE_OVERFLOW = new Set(['auto', 'scroll', 'overlay']);

/** The nearest ancestor that scrolls vertically, or `null` when the page itself scrolls. */
function findScrollParent(element: HTMLElement): HTMLElement | null {
  let current = element.parentElement;
  while (current && current !== element.ownerDocument.body) {
    const style = element.ownerDocument.defaultView?.getComputedStyle(current);
    if (style && SCROLLABLE_OVERFLOW.has(style.overflowY)) {
      return current;
    }
    current = current.parentElement;
  }
  return null;
}

/**
 * Wraps content and covers it with a loading indicator while `spinning`.
 *
 * - The projected content is dimmed and blurred, set `aria-busy` on the host, and cannot be
 *   clicked or selected while the indicator shows. Keyboard focus is not trapped; disable the
 *   controls that must not be used while loading.
 * - `delay` holds the indicator back so fast loads never flash it. Turning `spinning` off
 *   cancels a pending indicator and hides a visible one at once.
 * - The indicator sits at the centre of the host, and for tall content it sticks to the centre
 *   of the nearest scrolling viewport (the page, or the scrolling ancestor) instead of the
 *   middle of a long list.
 * - The veil fades in and, faster, out; under reduced motion it appears and leaves at once.
 * - `fullscreen` covers the whole viewport with the indicator over a scrim and leaves the
 *   content alone. It is positioned with `position: fixed`, so an ancestor with a `transform`
 *   or `filter` would confine it.
 *
 * Styling hooks: `--andes-spin-scrim` (overlay colour), `--andes-spin-content-opacity`,
 * `--andes-spin-content-blur`, plus the spinner's own hooks.
 */
@Component({
  selector: 'andes-spin',
  imports: [AndesSpinner, NgTemplateOutlet],
  templateUrl: './spin.html',
  styleUrl: './spin.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-slot]': '"spin"',
    '[attr.data-spinning]': 'visible() ? "" : null',
    '[attr.data-fullscreen]': 'fullscreen() ? "" : null',
    '[attr.data-inline]': 'inline() ? "" : null',
    '[attr.aria-busy]': 'spinning() || visible() ? "true" : null',
  },
})
export class AndesSpin {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Whether the content is loading. */
  readonly spinning = input(true, { transform: booleanAttribute });
  /** Milliseconds to wait before the indicator shows; 0 shows it immediately. */
  readonly delay = input(0, { transform: numberAttribute });
  /**
   * Milliseconds the indicator stays once it shows, even if the load ends sooner, so it never
   * flashes. It does not hold back a load that ends inside `delay`.
   */
  readonly minDuration = input(0, { transform: numberAttribute });
  readonly tip = input<string | undefined>(undefined);
  /**
   * Your own drawing instead of the spinner. It is decorative: `tip` or `label` still name the
   * status, and `variant`, `size` and `percent` do not apply to it.
   */
  readonly indicator = input<TemplateRef<unknown> | undefined>(undefined);
  readonly variant = input<AndesSpinnerVariant>('ring');
  readonly size = input<AndesSpinnerSize>('md');
  /** Determinate progress (0-100) or `'auto'` for a simulated one. */
  readonly percent = input<AndesSpinnerPercent | undefined, unknown>(
    undefined,
    { transform: spinnerPercentAttribute },
  );
  /** Visually hidden status text when there is no visible `tip`. */
  readonly label = input('Loading');
  /** Cover the whole viewport instead of the projected content. */
  readonly fullscreen = input(false, { transform: booleanAttribute });
  /**
   * Shrink the host to its content instead of filling the line, so the indicator centres on a
   * narrow block (a button, a small card).
   */
  readonly inline = input(false, { transform: booleanAttribute });

  /**
   * Whether the indicator is showing. Immediate without a delay; otherwise it flips on after
   * the delay (see the effects below). Once shown it stays while `spinning`, and afterwards only
   * when there is a minimum duration left to serve.
   */
  protected readonly visible = linkedSignal<
    { spinning: boolean; delay: number; minDuration: number },
    boolean
  >({
    source: () => ({
      spinning: this.spinning(),
      delay: this.delay(),
      minDuration: this.minDuration(),
    }),
    computation: ({ spinning, delay, minDuration }, previous) => {
      const shown = previous?.value === true;
      return spinning ? delay <= 0 || shown : shown && minDuration > 0;
    },
  });

  /** When the indicator now showing appeared. */
  private shownAt: number | undefined;

  /** Height of the nearest scroller, so the indicator can centre in what the user sees. */
  protected readonly viewportSize = signal<string | null>(null);

  protected readonly dimContent = computed(
    () => this.visible() && !this.fullscreen(),
  );

  constructor() {
    effect((onCleanup) => {
      const delay = this.delay();
      if (!this.spinning() || delay <= 0) {
        return;
      }
      const timer = setTimeout(() => this.visible.set(true), delay);
      onCleanup(() => clearTimeout(timer));
    });

    effect((onCleanup) => {
      if (!this.visible()) {
        this.shownAt = undefined;
        return;
      }
      this.shownAt ??= Date.now();
      if (this.spinning()) {
        return;
      }
      const left = this.minDuration() - (Date.now() - this.shownAt);
      if (left <= 0) {
        this.visible.set(false);
        return;
      }
      const timer = setTimeout(() => this.visible.set(false), left);
      onCleanup(() => clearTimeout(timer));
    });

    effect((onCleanup) => {
      this.viewportSize.set(null);
      if (!this.visible() || this.fullscreen()) {
        return;
      }
      const scroller = findScrollParent(this.host.nativeElement);
      if (!scroller || typeof ResizeObserver === 'undefined') {
        return;
      }
      const update = () => this.viewportSize.set(`${scroller.clientHeight}px`);
      update();
      const observer = new ResizeObserver(update);
      observer.observe(scroller);
      onCleanup(() => observer.disconnect());
    });
  }
}
