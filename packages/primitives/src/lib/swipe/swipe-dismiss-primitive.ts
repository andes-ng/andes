import {
  booleanAttribute,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  untracked,
} from '@angular/core';

/** A release faster than this, in px per ms, is a flick and counts on its own. */
const FLICK_VELOCITY = 0.5;
/** How far ahead, in ms, a release is projected to choose where it settles. */
const PROJECTION_MS = 200;
/** The share of a pull past the far rest that the panel follows. */
const RESISTANCE = 0.2;
const CONTROLS =
  'button, a[href], input, select, textarea, [contenteditable], [role="slider"], [role="separator"], [data-swipe-ignore]';

export interface AndesSwipeRelease {
  /** How far the panel is from fully shown, in px. */
  readonly offset: number;
  /** Speed at release, in px per ms; positive moves towards dismissal. */
  readonly velocity: number;
  /** The panel's size along the drag, in px. */
  readonly size: number;
  /** The offsets the panel may rest at, in px. */
  readonly rests: readonly number[];
  readonly canDismiss: boolean;
}

/** Where a released panel goes: one of its rests, or away. */
export function andesSwipeSettle(
  release: AndesSwipeRelease,
): number | 'dismiss' {
  const { offset, velocity, size, rests, canDismiss } = release;
  const projected = offset + velocity * PROJECTION_MS;
  const sorted = [...rests].sort((a, b) => a - b);
  const lowest = sorted[sorted.length - 1] ?? 0;
  const away = lowest + (size - lowest) / 2;
  const flicked = velocity > FLICK_VELOCITY && offset >= lowest;
  if (canDismiss && (flicked || projected > away)) {
    return 'dismiss';
  }
  return sorted.reduce(
    (best, rest) =>
      Math.abs(rest - projected) < Math.abs(best - projected) ? rest : best,
    sorted[0] ?? 0,
  );
}

/**
 * Lets a bottom panel be dragged down: it follows the pointer 1:1 and, on release, settles on a
 * rest or asks to be dismissed. It never closes anything itself. The offset is written on the
 * element's `translate`.
 */
@Directive({
  selector: '[andesSwipeDismiss]',
  host: { '(pointerdown)': 'onPointerDown($event)' },
})
export class AndesSwipeDismissPrimitive {
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** Whether the panel can be dragged at all. */
  readonly swipeEnabled = input(true, { transform: booleanAttribute });
  /** Whether a long or fast enough drag asks for dismissal. */
  readonly swipeCanDismiss = input(true, { transform: booleanAttribute });
  /** Selector of the areas a drag may start from. */
  readonly swipeDragFrom = input.required<string>();
  /**
   * The shares of the element's viewport height it may rest at, such as `[0.4, 0.9]`. Empty
   * means it only rests fully shown.
   */
  readonly swipeSnapPoints = input<readonly number[]>([]);
  /** The snap point the panel rests at. */
  readonly swipeSnapPoint = model<number | null>(null);

  /** A release that should close the panel. */
  readonly swipeDismissed = output<void>();
  /** How far towards dismissal the drag is, from 0 to 1; `null` once it is released. */
  readonly swipeProgress = output<number | null>();

  private stopDrag: (() => void) | null = null;
  private offset = 0;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stopDrag?.());
    effect(() => {
      const point = this.swipeSnapPoint();
      const points = this.swipeSnapPoints();
      untracked(() => {
        if (points.length > 0 && !this.stopDrag) {
          this.moveTo(this.offsetOf(point ?? points[0] ?? 0));
        }
      });
    });
  }

  protected onPointerDown(event: PointerEvent): void {
    const target = event.target as Element | null;
    const from = this.swipeDragFrom();
    // A control inside a drag area keeps its press; a handle may itself be a button.
    const control = target?.closest(CONTROLS);
    if (
      !this.swipeEnabled() ||
      this.stopDrag ||
      event.button !== 0 ||
      !target?.closest(from) ||
      (control && !control.matches(from))
    ) {
      return;
    }
    event.preventDefault();
    const element = this.element;
    const size = element.offsetHeight;
    const points = this.swipeSnapPoints();
    const rests = points.length ? points.map((p) => this.offsetOf(p)) : [0];
    const nearest = Math.min(...rests);
    const startOffset = this.currentOffset();
    let offset = startOffset;
    let last = { y: event.clientY, at: event.timeStamp };
    let velocity = 0;

    element.setPointerCapture?.(event.pointerId);
    element.setAttribute('data-swiping', '');

    const onMove = (move: PointerEvent) => {
      const elapsed = move.timeStamp - last.at;
      if (elapsed > 0) {
        velocity = (move.clientY - last.y) / elapsed;
      }
      last = { y: move.clientY, at: move.timeStamp };
      const raw = startOffset + move.clientY - event.clientY;
      offset = raw < nearest ? nearest + (raw - nearest) * RESISTANCE : raw;
      this.moveTo(offset);
      this.swipeProgress.emit(
        size > 0 ? Math.min(1, Math.max(0, offset / size)) : 0,
      );
    };
    const ends = ['pointerup', 'pointercancel', 'lostpointercapture'] as const;
    const stop = () => {
      element.removeEventListener('pointermove', onMove);
      for (const type of ends) {
        element.removeEventListener(type, onEnd);
      }
      element.removeAttribute('data-swiping');
      this.stopDrag = null;
    };
    const onEnd = (end: Event) => {
      // A pointer held still before lifting was not flicked.
      const still = end.timeStamp - last.at > 100;
      stop();
      this.swipeProgress.emit(null);
      const result =
        end.type === 'pointercancel'
          ? startOffset
          : andesSwipeSettle({
              offset,
              velocity: still ? 0 : velocity,
              size,
              rests,
              canDismiss: this.swipeCanDismiss(),
            });
      if (result === 'dismiss') {
        this.swipeDismissed.emit();
        return;
      }
      this.moveTo(result);
      const index = rests.indexOf(result);
      if (points.length && index >= 0) {
        this.swipeSnapPoint.set(points[index] ?? null);
      }
    };
    element.addEventListener('pointermove', onMove);
    for (const type of ends) {
      element.addEventListener(type, onEnd);
    }
    this.stopDrag = stop;
  }

  /** Puts the panel back fully shown, or at its snap point: a dismissal that was refused. */
  restore(): void {
    const point = this.swipeSnapPoint() ?? this.swipeSnapPoints()[0];
    this.moveTo(
      this.swipeSnapPoints().length && point !== undefined
        ? this.offsetOf(point)
        : 0,
    );
  }

  private offsetOf(point: number): number {
    const viewport = this.element.ownerDocument.defaultView?.innerHeight ?? 0;
    return Math.max(
      0,
      Math.round(this.element.offsetHeight - point * viewport),
    );
  }

  private currentOffset(): number {
    return this.offset;
  }

  // `translate` rather than a custom property, which would restyle everything inside the panel
  // on each move; and apart from `transform`, which the panel's own animations use.
  private moveTo(offset: number): void {
    this.offset = offset;
    if (offset === 0) {
      this.element.style.removeProperty('translate');
    } else {
      this.element.style.setProperty('translate', `0 ${offset}px`);
    }
  }
}
