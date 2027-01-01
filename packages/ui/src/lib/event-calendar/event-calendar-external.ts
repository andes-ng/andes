import {
  computed,
  Directive,
  ElementRef,
  inject,
  Injectable,
  input,
  signal,
} from '@angular/core';

import type {
  AndesCalendarConstraint,
  AndesCalendarEvent,
} from './event-calendar-model';

/** The event an external element stands for, as the calendar creates it when it is dropped. */
export interface AndesExternalEvent {
  readonly id?: string;
  readonly title: string;
  /** Minutes, or `HH:MM`. Left out, the calendar uses one hour (all-day drops take one day). */
  readonly duration?: number | string;
  /** Force an all-day event (`true`) or a timed one (`false`); left out, the place it lands decides. */
  readonly allDay?: boolean;
  /** A palette hue or any CSS color. */
  readonly color?: string;
  /** Lands in this resource; left out, the column it is dropped on decides. */
  readonly resourceId?: string;
  /** Where the event may be put, as `AndesCalendarEvent.constraint`. */
  readonly constraint?: AndesCalendarConstraint;
  /** `false` keeps it from being put over other events. */
  readonly overlap?: boolean;
  /** Anything the application wants back. */
  readonly data?: unknown;
}

/** What `eventReceive` and `externalDrop` report. */
export interface AndesEventCalendarDrop {
  readonly external: AndesExternalEvent;
  readonly start: Date;
  /** Exclusive. */
  readonly end: Date;
  readonly allDay: boolean;
  readonly resourceId: string | null;
  readonly source: 'pointer' | 'keyboard';
}

/** `eventReceive`: an external element was dropped and the event it makes. The calendar never stores it. */
export interface AndesEventCalendarReceive extends AndesEventCalendarDrop {
  readonly event: AndesCalendarEvent;
}

/**
 * What is being carried to a calendar: set while an `andesEventDraggable` element is dragged or
 * picked up with the keyboard, read by every calendar that is `droppable`.
 */
@Injectable({ providedIn: 'root' })
export class AndesExternalEventDrag {
  /** The event that is being dragged or was picked up. */
  readonly payload = signal<AndesExternalEvent | null>(null);
  /** Picked up with the keyboard: the next Enter on a calendar cell drops it. */
  readonly armed = signal(false);
  /** Whether a pointer drag is under way. */
  readonly dragging = computed(() => this.payload() !== null && !this.armed());

  begin(payload: AndesExternalEvent, armed = false): void {
    this.payload.set(payload);
    this.armed.set(armed);
  }

  end(): void {
    this.payload.set(null);
    this.armed.set(false);
  }
}

/**
 * Makes any element a source of calendar events: drag it onto an `andes-event-calendar` with
 * `droppable`, or focus it, press Enter to pick it up, move to a day or a slot of the calendar
 * with the arrow keys and press Enter again (Escape puts it down).
 *
 * ```html
 * <div [andesEventDraggable]="{ title: 'Review', duration: 90, color: 'teal' }">Review</div>
 * <andes-button [andesEventDraggable]="{ title: 'Call', duration: 30 }">Call</andes-button>
 * ```
 *
 * A `div` or `span` gets a tab stop and the button role; give it a visible `:focus-visible` style.
 * A button, a link or an `andes-button` keeps its own tab stop and focus ring.
 */
@Directive({
  selector: '[andesEventDraggable]',
  host: {
    '[attr.draggable]': '"true"',
    '[attr.tabindex]': 'ownStop ? "0" : null',
    '[attr.role]': 'ownStop ? "button" : null',
    '[attr.aria-pressed]': 'armed() ? "true" : "false"',
    '[attr.data-event-draggable]': '""',
    '[style.cursor]': '"grab"',
    '[attr.data-carrying]': 'carrying() ? "" : null',
    '(dragstart)': 'onDragStart($event)',
    '(dragend)': 'onDragEnd()',
    '(keydown)': 'onKeydown($event)',
  },
})
export class AndesEventDraggable {
  private readonly drag = inject(AndesExternalEventDrag);

  /**
   * A host that is not focusable by itself (a `div`, a `span`) gets a tab stop and the button
   * role; a button, a link or an Andes button keeps its own, and its Enter key picks it up.
   */
  protected readonly ownStop = (() => {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const tag = element.tagName.toLowerCase();
    return !(
      tag === 'button' ||
      tag === 'a' ||
      tag === 'andes-button' ||
      element.hasAttribute('tabindex') ||
      element.hasAttribute('role')
    );
  })();

  /** The event this element stands for. */
  readonly andesEventDraggable = input.required<AndesExternalEvent>();

  protected readonly armed = computed(
    () =>
      this.drag.armed() && this.drag.payload() === this.andesEventDraggable(),
  );
  protected readonly carrying = computed(
    () => this.drag.payload() === this.andesEventDraggable(),
  );

  protected onDragStart(event: DragEvent): void {
    const payload = this.andesEventDraggable();
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'copyMove';
      event.dataTransfer.setData('text/plain', payload.title);
    }
    this.drag.begin(payload);
  }

  protected onDragEnd(): void {
    this.drag.end();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (this.armed()) {
        this.drag.end();
      } else {
        this.drag.begin(this.andesEventDraggable(), true);
      }
    } else if (event.key === 'Escape' && this.armed()) {
      this.drag.end();
    }
  }
}
