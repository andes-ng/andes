/** The words of the data features: loading, constraints and external drops. Replace any through `labels`. */
export interface AndesEventCalendarDataLabels {
  /** Announced and shown while a feed loads. */
  readonly loading: string;
  /** The message of the error state of a feed. */
  readonly loadError: string;
  /** The button of the error state. */
  readonly retry: string;
  /** Announced when a move, resize, selection or drop is refused. */
  readonly notAllowed: string;
  /** Announced when an external event was dropped. */
  readonly dropped: (title: string, when: string) => string;
  /** Announced when an external event is picked up with the keyboard. */
  readonly pickedUp: (title: string) => string;
  /** Announced when a picked up event is put down without a drop. */
  readonly cancelledDrop: string;
  /** The accessible name of a background band that has a title: "Closed: Spring holiday". */
  readonly background: (title: string) => string;
}

/** The English wording of the data features. */
export const ANDES_EVENT_CALENDAR_DATA_LABELS: AndesEventCalendarDataLabels = {
  loading: 'Loading events',
  loadError: 'The events could not be loaded.',
  retry: 'Retry',
  notAllowed: 'That time is not available.',
  dropped: (title, when) => `${title} added, ${when}`,
  pickedUp: (title) =>
    `${title} picked up. Move to a day or a time, press Enter to drop it, Escape to cancel.`,
  cancelledDrop: 'Drop cancelled',
  background: (title) => title,
};
