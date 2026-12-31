import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowDown, lucideArrowUp } from '@ng-icons/lucide';

import { AndesButton } from '../button';

export type AndesScrollAreaType = 'auto' | 'always' | 'scroll' | 'hover';
export type AndesScrollAreaOrientation = 'vertical' | 'horizontal' | 'both';
/** The end the floating scroll button takes the reader to. */
export type AndesScrollAreaButton = 'top' | 'bottom';

/** Scroll state reported by `(scrolled)`. `left` is the distance from the inline start edge,
 *  so it is positive in right-to-left layouts too. */
export interface AndesScrollPosition {
  top: number;
  left: number;
  scrollHeight: number;
  scrollWidth: number;
  clientHeight: number;
  clientWidth: number;
  atTop: boolean;
  atBottom: boolean;
  atStart: boolean;
  atEnd: boolean;
}

interface AxisMetrics {
  overflow: boolean;
  /** Thumb length in px. */
  thumb: number;
  /** Thumb distance from the start of the track, in px. */
  offset: number;
  /** Space the thumb can travel (track minus thumb). */
  travel: number;
  /** Scrollable distance of the content (content minus viewport). */
  range: number;
  atStart: boolean;
  atEnd: boolean;
}

const NO_OVERFLOW: AxisMetrics = {
  overflow: false,
  thumb: 0,
  offset: 0,
  travel: 0,
  range: 0,
  atStart: true,
  atEnd: true,
};

type Axis = 'vertical' | 'horizontal';

function axisMetrics(
  client: number,
  size: number,
  position: number,
  track: number,
  minThumb: number,
): AxisMetrics {
  const range = size - client;
  if (client <= 0 || range <= 1 || track <= 0) {
    return { ...NO_OVERFLOW, atStart: position <= 0, atEnd: true };
  }
  const thumb = Math.min(track, Math.max(minThumb, (track * client) / size));
  const travel = track - thumb;
  const clamped = Math.min(range, Math.max(0, position));
  return {
    overflow: true,
    thumb,
    offset: (clamped / range) * travel,
    travel,
    range,
    atStart: position <= 0,
    atEnd: position >= range - 1,
  };
}

interface SavedScroll {
  top: number;
  left: number;
  atBottom: boolean;
}

const TOP: SavedScroll = { top: 0, left: 0, atBottom: false };
const STORAGE_PREFIX = 'andes-scroll-area:';

function isSavedScroll(value: unknown): value is SavedScroll {
  return (
    typeof value === 'object' &&
    value !== null &&
    'top' in value &&
    typeof value.top === 'number' &&
    'left' in value &&
    typeof value.left === 'number' &&
    'atBottom' in value &&
    typeof value.atBottom === 'boolean'
  );
}

function readSaved(
  storage: Storage | undefined,
  key: string,
): SavedScroll | undefined {
  try {
    const value: unknown = JSON.parse(
      storage?.getItem(STORAGE_PREFIX + key) ?? 'null',
    );
    return isSavedScroll(value) ? value : undefined;
  } catch {
    // Blocked storage or a value written by something else: there is nothing to return to.
    return undefined;
  }
}

function writeSaved(
  storage: Storage | undefined,
  key: string,
  position: SavedScroll,
): void {
  try {
    storage?.setItem(STORAGE_PREFIX + key, JSON.stringify(position));
  } catch {
    // A full or blocked storage only means the next visit starts at the top.
    return;
  }
}

function isRtl(element: HTMLElement): boolean {
  const view = element.ownerDocument.defaultView;
  return (
    typeof view?.getComputedStyle === 'function' &&
    view.getComputedStyle(element).direction === 'rtl'
  );
}

/**
 * A scrollable region with slim, themed overlay scrollbars.
 *
 * The content scrolls in a real native scroll container, so wheel, touch, keyboard and
 * `scrollTo` behave exactly as in the browser (and the container is focusable, so arrow keys
 * work). The native scrollbars are hidden and replaced by thin bars drawn on top of the content,
 * which take no layout space, so showing or hiding them never reflows the content.
 *
 * The bars are pointer aids and are hidden from assistive technology; the thumb can be dragged
 * (pointer capture) and a press on the track pages towards it. Bars follow the content through
 * a `ResizeObserver` and mirror in right-to-left layouts.
 *
 * On the vertical axis it can also follow new content (`stickToBottom`), float a jump button
 * (`showScrollButton`) and keep its position between visits (`restoreKey`); `reachedStart` and
 * `reachedEnd` report arrivals at the ends.
 *
 * `type` decides when they show: `auto` while the content overflows, `always` regardless,
 * `scroll` while scrolling or hovered, `hover` while the pointer is over the area (`hideDelay`
 * ms after leaving or after scrolling stops). Give the host a height (or `max-height`) so there
 * is something to scroll.
 */
@Component({
  selector: 'andes-scroll-area',
  templateUrl: './scroll-area.html',
  styleUrl: './scroll-area.css',
  imports: [AndesButton, NgIcon],
  providers: [provideIcons({ lucideArrowDown, lucideArrowUp })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-slot': 'scroll-area',
    '[attr.data-type]': 'type()',
    '[attr.data-orientation]': 'orientation()',
    '[attr.data-rtl]': "rtl() ? '' : null",
    '[attr.data-scrolling]': "scrolling() ? '' : null",
    '[attr.data-dragging]': "dragging() ? '' : null",
    '(pointerenter)': 'onHostEnter()',
    '(pointerleave)': 'onHostLeave()',
    '(pointerdown)': 'onReaderInput()',
    '(wheel)': 'onReaderInput()',
    '(touchstart)': 'onReaderInput()',
    '(keydown)': 'onReaderInput()',
  },
})
export class AndesScrollArea {
  private readonly destroyRef = inject(DestroyRef);

  /** When the scrollbars show; see the class description. */
  readonly type = input<AndesScrollAreaType>('auto');
  /** Which axes scroll. */
  readonly orientation = input<AndesScrollAreaOrientation>('vertical');
  /** Milliseconds before `scroll` and `hover` bars hide again. */
  readonly hideDelay = input(600);
  /** Smallest thumb length in px, so a long document still leaves something to grab. */
  readonly minThumbSize = input(24);
  /** Start at the bottom and follow new content, as a chat or a log does. A reader who
   *  scrolls up is left alone until they return to the bottom. */
  readonly stickToBottom = input(false, { transform: booleanAttribute });
  /** Float a button that jumps to the top or the bottom, offered only while the reader is
   *  away from that end. It works on the vertical axis. */
  readonly showScrollButton = input<AndesScrollAreaButton | undefined>(
    undefined,
  );
  /** Accessible name of that button; `Scroll to top` or `Scroll to bottom` by default. */
  readonly scrollButtonLabel = input<string | undefined>(undefined);
  /** Keep the position between visits: an area that comes back with the same key returns to
   *  where the reader was. It lasts as long as the browser tab (session storage). */
  readonly restoreKey = input<string | undefined>(undefined);
  /** Fade a soft shadow in at each edge the content can still scroll towards. */
  readonly edgeShadow = input(false, { transform: booleanAttribute });
  /** Make the scroller a tab stop so keyboard users can scroll it. */
  readonly focusable = input(true, { transform: booleanAttribute });
  /** Accessible name; also gives the scroller `role="region"`. */
  readonly ariaLabel = input<string | undefined>(undefined, {
    alias: 'aria-label',
  });
  readonly ariaLabelledby = input<string | undefined>(undefined, {
    alias: 'aria-labelledby',
  });
  /** CSS class(es) added to both scrollbars (tracks). */
  readonly scrollbarClass = input<string | string[]>('');
  /** CSS class(es) added to both thumbs. */
  readonly thumbClass = input<string | string[]>('');
  /** CSS class(es) added to the native scroll container. */
  readonly viewportClass = input<string | string[]>('');
  /** CSS class(es) added to the wrapper around the projected content. */
  readonly contentClass = input<string | string[]>('');

  /** Emits on every scroll with the new position. */
  readonly scrolled = output<AndesScrollPosition>();
  /** The reader arrived at the end: the bottom, or the inline end when only the horizontal
   *  axis scrolls. Load the next page here. It emits once per arrival, never for content that
   *  does not overflow. */
  readonly reachedEnd = output<void>();
  /** Like `reachedEnd`, for the top (or the inline start): load older content here. */
  readonly reachedStart = output<void>();

  private readonly viewportRef = viewChild<ElementRef<HTMLElement>>('viewport');
  private readonly contentRef = viewChild<ElementRef<HTMLElement>>('content');
  private readonly verticalBar =
    viewChild<ElementRef<HTMLElement>>('verticalBar');
  private readonly horizontalBar =
    viewChild<ElementRef<HTMLElement>>('horizontalBar');

  protected readonly showVertical = computed(
    () => this.orientation() !== 'horizontal',
  );
  protected readonly showHorizontal = computed(
    () => this.orientation() !== 'vertical',
  );
  protected readonly showCorner = computed(() => this.orientation() === 'both');
  protected readonly jumpOffered = computed(() => {
    const m = this.vertical();
    return (
      m.overflow && !(this.showScrollButton() === 'top' ? m.atStart : m.atEnd)
    );
  });

  protected readonly vertical = signal<AxisMetrics>(NO_OVERFLOW);
  protected readonly horizontal = signal<AxisMetrics>(NO_OVERFLOW);
  protected readonly rtl = signal(false);

  private readonly hovered = signal(false);
  protected readonly scrolling = signal(false);
  private readonly barHovered = signal(false);
  protected readonly dragging = signal(false);

  private readonly timers = new Map<
    'hover' | 'scroll' | 'bar',
    ReturnType<typeof setTimeout>
  >();

  protected readonly verticalState = computed(() =>
    this.visible(this.vertical()) ? 'visible' : 'hidden',
  );
  protected readonly horizontalState = computed(() =>
    this.visible(this.horizontal()) ? 'visible' : 'hidden',
  );

  protected readonly verticalThumbStyle = computed(() => {
    const m = this.vertical();
    return {
      height: `${m.thumb}px`,
      transform: `translateY(${m.offset}px)`,
      display: m.overflow ? null : 'none',
    };
  });
  protected readonly horizontalThumbStyle = computed(() => {
    const m = this.horizontal();
    const offset = this.rtl() ? -m.offset : m.offset;
    return {
      width: `${m.thumb}px`,
      transform: `translateX(${offset}px)`,
      display: m.overflow ? null : 'none',
    };
  });

  /** Whether `stickToBottom` still applies: true until the reader scrolls up. */
  private following = true;
  private lastTop = 0;

  /** The saved place still to be reached; content may arrive after the area does. */
  private pending: SavedScroll | undefined;
  private loadedKey: string | undefined;

  private drag:
    | {
        axis: Axis;
        pointerId: number;
        startPointer: number;
        startPosition: number;
      }
    | undefined;

  constructor() {
    effect((onCleanup) => {
      const viewport = this.viewportRef()?.nativeElement;
      const content = this.contentRef()?.nativeElement;
      // Re-measure when anything that changes the geometry changes.
      this.orientation();
      this.minThumbSize();
      this.verticalBar();
      this.horizontalBar();
      this.stickToBottom();
      this.restoreKey();
      if (!viewport) {
        return;
      }
      this.sync();
      if (typeof ResizeObserver === 'undefined') {
        return;
      }
      const observer = new ResizeObserver(() => this.sync());
      observer.observe(viewport);
      if (content) {
        observer.observe(content);
      }
      onCleanup(() => observer.disconnect());
    });

    this.destroyRef.onDestroy(() => {
      for (const timer of this.timers.values()) {
        clearTimeout(timer);
      }
    });
  }

  /** The native scroll container, for anything the API does not cover. */
  get viewport(): HTMLElement | null {
    return this.viewportRef()?.nativeElement ?? null;
  }

  /** Scrolls like `Element.scrollTo`. `behavior: 'smooth'` is ignored under reduced motion. */
  scrollTo(options: ScrollToOptions): void {
    const viewport = this.viewport;
    if (!viewport) {
      return;
    }
    this.pending = undefined;
    const behavior = this.prefersReducedMotion() ? 'auto' : options.behavior;
    const resolved: ScrollToOptions = { ...options };
    if (behavior === undefined) {
      delete resolved.behavior;
    } else {
      resolved.behavior = behavior;
    }
    if (typeof viewport.scrollTo === 'function') {
      viewport.scrollTo(resolved);
    } else {
      if (options.top !== undefined) {
        viewport.scrollTop = options.top;
      }
      if (options.left !== undefined) {
        viewport.scrollLeft = options.left;
      }
    }
  }

  /** Scrolls like `Element.scrollBy`. */
  scrollBy(options: ScrollToOptions): void {
    const viewport = this.viewport;
    if (!viewport) {
      return;
    }
    const target: ScrollToOptions = { ...options };
    if (options.top !== undefined) {
      target.top = viewport.scrollTop + options.top;
    }
    if (options.left !== undefined) {
      target.left = viewport.scrollLeft + options.left;
    }
    this.scrollTo(target);
  }

  scrollToTop(behavior: ScrollBehavior = 'auto'): void {
    this.scrollTo({ top: 0, behavior });
  }

  scrollToBottom(behavior: ScrollBehavior = 'auto'): void {
    const viewport = this.viewport;
    if (viewport) {
      this.scrollTo({ top: viewport.scrollHeight, behavior });
    }
  }

  /** Re-reads the geometry and repositions the thumbs. Done automatically on scroll and resize. */
  update(): void {
    const viewport = this.viewport;
    if (!viewport) {
      return;
    }
    this.rtl.set(isRtl(viewport));
    const min = this.minThumbSize();
    this.vertical.set(
      this.showVertical()
        ? axisMetrics(
            viewport.clientHeight,
            viewport.scrollHeight,
            viewport.scrollTop,
            this.verticalBar()?.nativeElement.clientHeight ?? 0,
            min,
          )
        : NO_OVERFLOW,
    );
    this.horizontal.set(
      this.showHorizontal()
        ? axisMetrics(
            viewport.clientWidth,
            viewport.scrollWidth,
            Math.abs(viewport.scrollLeft),
            this.horizontalBar()?.nativeElement.clientWidth ?? 0,
            min,
          )
        : NO_OVERFLOW,
    );
  }

  protected onScroll(): void {
    const before = this.mainAxis();
    this.update();
    this.trackReader();
    this.savePosition();
    this.announceArrival(before, this.mainAxis());
    this.scrolling.set(true);
    this.later('scroll', () => this.scrolling.set(false));
    const viewport = this.viewport;
    if (viewport) {
      const v = this.vertical();
      const h = this.horizontal();
      this.scrolled.emit({
        top: viewport.scrollTop,
        left: Math.abs(viewport.scrollLeft),
        scrollHeight: viewport.scrollHeight,
        scrollWidth: viewport.scrollWidth,
        clientHeight: viewport.clientHeight,
        clientWidth: viewport.clientWidth,
        atTop: v.atStart,
        atBottom: v.atEnd,
        atStart: h.atStart,
        atEnd: h.atEnd,
      });
    }
  }

  /** Moves the content where the inputs want it, then measures it, so the move is never
   *  mistaken for the reader arriving somewhere. */
  private sync(): void {
    this.loadSaved();
    this.restore();
    this.follow();
    this.update();
  }

  private follow(): void {
    const viewport = this.viewport;
    const following = this.following && !this.pending;
    if (!viewport || !this.stickToBottom() || !following) {
      return;
    }
    viewport.scrollTop = viewport.scrollHeight - viewport.clientHeight;
    this.lastTop = viewport.scrollTop;
  }

  private loadSaved(): void {
    const key = this.restoreKey();
    if (key === this.loadedKey) {
      return;
    }
    const changed = this.loadedKey !== undefined;
    this.loadedKey = key;
    const storage = this.storage();
    const saved = key ? readSaved(storage, key) : undefined;
    // A new key on a living area must not inherit the position of the previous one.
    this.pending = saved ?? (changed && key ? TOP : undefined);
    if (saved?.atBottom && this.stickToBottom()) {
      this.pending = undefined;
    }
    this.following = !this.pending;
  }

  private restore(): void {
    const viewport = this.viewport;
    const target = this.pending;
    if (!viewport || !target) {
      return;
    }
    viewport.scrollTop = target.top;
    viewport.scrollLeft = isRtl(viewport) ? -target.left : target.left;
    this.lastTop = viewport.scrollTop;
    if (
      viewport.scrollHeight - viewport.clientHeight >= target.top &&
      viewport.scrollWidth - viewport.clientWidth >= target.left
    ) {
      this.pending = undefined;
    }
  }

  private savePosition(): void {
    const viewport = this.viewport;
    const key = this.restoreKey();
    // A position still being restored is a clamped one: saving it would lose the real place.
    if (!viewport || !key || this.pending) {
      return;
    }
    writeSaved(this.storage(), key, {
      top: viewport.scrollTop,
      left: Math.abs(viewport.scrollLeft),
      atBottom: this.vertical().atEnd,
    });
  }

  /** `undefined` on the server, and where the browser refuses access to storage. */
  private storage(): Storage | undefined {
    try {
      return this.viewport?.ownerDocument.defaultView?.sessionStorage;
    } catch {
      return undefined;
    }
  }

  /** Only an upward move stops the following: content that grows between a jump and its
   *  scroll event leaves the position short of the bottom without the reader doing anything. */
  private trackReader(): void {
    const top = this.viewport?.scrollTop ?? 0;
    if (this.vertical().atEnd) {
      this.following = true;
    } else if (top < this.lastTop) {
      this.following = false;
    }
    this.lastTop = top;
  }

  /** The axis the end outputs follow. */
  private mainAxis(): AxisMetrics {
    return this.orientation() === 'horizontal'
      ? this.horizontal()
      : this.vertical();
  }

  private announceArrival(before: AxisMetrics, now: AxisMetrics): void {
    if (!now.overflow) {
      return;
    }
    if (now.atEnd && !before.atEnd) {
      this.reachedEnd.emit();
    }
    if (now.atStart && !before.atStart) {
      this.reachedStart.emit();
    }
  }

  /** The reader moving on their own ends a restore that is still waiting for content. */
  protected onReaderInput(): void {
    this.pending = undefined;
  }

  protected onHostEnter(): void {
    clearTimeout(this.timers.get('hover'));
    this.hovered.set(true);
  }

  protected onHostLeave(): void {
    this.later('hover', () => this.hovered.set(false));
  }

  protected onBarEnter(): void {
    clearTimeout(this.timers.get('bar'));
    this.barHovered.set(true);
  }

  protected onBarLeave(): void {
    this.later('bar', () => this.barHovered.set(false));
  }

  protected jump(towards: AndesScrollAreaButton, event: Event): void {
    const viewport = this.viewport;
    if (!viewport) {
      return;
    }
    // The button leaves once it arrives; a keyboard user on it would be left with no focus.
    const wrapper = event.currentTarget as HTMLElement;
    if (wrapper.contains(viewport.ownerDocument.activeElement)) {
      viewport.focus({ preventScroll: true });
    }
    if (towards === 'bottom') {
      this.following = true;
      this.scrollToBottom('smooth');
    } else {
      this.scrollToTop('smooth');
    }
  }

  /** A press on the empty track pages towards the pointer; the thumb itself is handled apart. */
  protected onTrackPointerDown(event: PointerEvent, axis: Axis): void {
    if (event.button !== 0 || event.target !== event.currentTarget) {
      return;
    }
    const viewport = this.viewport;
    if (!viewport) {
      return;
    }
    const track = event.currentTarget as HTMLElement;
    const rect = track.getBoundingClientRect();
    const metrics = axis === 'vertical' ? this.vertical() : this.horizontal();
    let pointer: number;
    if (axis === 'vertical') {
      pointer = event.clientY - rect.top;
    } else {
      pointer = this.rtl()
        ? rect.right - event.clientX
        : event.clientX - rect.left;
    }
    const direction = pointer < metrics.offset ? -1 : 1;
    if (
      pointer >= metrics.offset &&
      pointer <= metrics.offset + metrics.thumb
    ) {
      return;
    }
    event.preventDefault();
    if (axis === 'vertical') {
      this.scrollBy({
        top: direction * viewport.clientHeight,
        behavior: 'smooth',
      });
    } else {
      const sign = this.rtl() ? -1 : 1;
      this.scrollBy({
        left: sign * direction * viewport.clientWidth,
        behavior: 'smooth',
      });
    }
  }

  protected onThumbPointerDown(event: PointerEvent, axis: Axis): void {
    const viewport = this.viewport;
    if (event.button !== 0 || !viewport) {
      return;
    }
    event.preventDefault();
    try {
      (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    } catch {
      // A pointer that already ended cannot be captured; the drag still tracks moves.
    }
    this.drag = {
      axis,
      pointerId: event.pointerId,
      startPointer: axis === 'vertical' ? event.clientY : event.clientX,
      startPosition:
        axis === 'vertical'
          ? viewport.scrollTop
          : Math.abs(viewport.scrollLeft),
    };
    this.dragging.set(true);
  }

  protected onThumbPointerMove(event: PointerEvent): void {
    const drag = this.drag;
    const viewport = this.viewport;
    if (!drag || !viewport || event.pointerId !== drag.pointerId) {
      return;
    }
    const metrics =
      drag.axis === 'vertical' ? this.vertical() : this.horizontal();
    if (metrics.travel <= 0) {
      return;
    }
    const pointer = drag.axis === 'vertical' ? event.clientY : event.clientX;
    let delta = pointer - drag.startPointer;
    if (drag.axis === 'horizontal' && this.rtl()) {
      delta = -delta;
    }
    const position = Math.min(
      metrics.range,
      Math.max(
        0,
        drag.startPosition + (delta * metrics.range) / metrics.travel,
      ),
    );
    if (drag.axis === 'vertical') {
      viewport.scrollTop = position;
    } else {
      viewport.scrollLeft = this.rtl() ? -position : position;
    }
  }

  protected onThumbPointerEnd(event: PointerEvent): void {
    if (this.drag && event.pointerId === this.drag.pointerId) {
      (event.currentTarget as HTMLElement).releasePointerCapture?.(
        event.pointerId,
      );
      this.drag = undefined;
      this.dragging.set(false);
    }
  }

  private visible(metrics: AxisMetrics): boolean {
    switch (this.type()) {
      case 'always':
        return true;
      case 'auto':
        return metrics.overflow;
      case 'scroll':
        return (
          metrics.overflow &&
          (this.scrolling() || this.dragging() || this.barHovered())
        );
      case 'hover':
        return (
          metrics.overflow &&
          (this.hovered() || this.scrolling() || this.dragging())
        );
    }
  }

  private later(key: 'hover' | 'scroll' | 'bar', action: () => void): void {
    clearTimeout(this.timers.get(key));
    this.timers.set(key, setTimeout(action, this.hideDelay()));
  }

  private prefersReducedMotion(): boolean {
    const view = this.viewport?.ownerDocument.defaultView;
    return (
      typeof view?.matchMedia === 'function' &&
      view.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }
}
