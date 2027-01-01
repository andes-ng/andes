import type { AndesCalendarEvent } from './event-calendar-model';
import type { AndesEventCalendarRange } from './event-calendar-types';

/**
 * A function that gives the events of a range, now or later. The calendar calls it for the days
 * it shows (not again while they stay inside what was loaded) and gives it a signal that aborts
 * when the range changed before the answer came, so a request can be dropped.
 */
export type AndesEventCalendarFeed = (
  range: AndesEventCalendarRange,
  signal: AbortSignal,
) => readonly AndesCalendarEvent[] | Promise<readonly AndesCalendarEvent[]>;

/** What the loader tells its owner. */
export interface AndesEventFeedCallbacks {
  /** A request was sent. */
  readonly start: () => void;
  readonly done: (
    events: readonly AndesCalendarEvent[],
    range: AndesEventCalendarRange,
  ) => void;
  readonly fail: (error: unknown) => void;
}

/**
 * Loads the events of a feed lazily: the first request goes at once, the next ones wait for
 * `delay` ms of quiet (so stepping through weeks sends one request), a newer request aborts the
 * older one and only the newest answer is used, a forced request (a retry) goes at once, and a range inside the one already loaded is not
 * requested again unless `force` says so.
 */
export class AndesEventFeedLoader {
  private timer: ReturnType<typeof setTimeout> | null = null;
  private controller: AbortController | null = null;
  private sequence = 0;
  private covered: AndesEventCalendarRange | null = null;
  private first = true;

  constructor(
    private readonly callbacks: AndesEventFeedCallbacks,
    private readonly delay = 150,
  ) {}

  /** Asks for the events of `range`. Returns `false` when what was loaded already covers it. */
  request(
    feed: AndesEventCalendarFeed,
    range: AndesEventCalendarRange,
    force = false,
  ): boolean {
    if (
      !force &&
      this.covered &&
      this.covered.start.getTime() <= range.start.getTime() &&
      this.covered.end.getTime() >= range.end.getTime()
    ) {
      this.cancel();
      return false;
    }
    this.cancel();
    const mine = ++this.sequence;
    const run = () => {
      this.timer = null;
      const controller = new AbortController();
      this.controller = controller;
      this.callbacks.start();
      let result: ReturnType<AndesEventCalendarFeed>;
      try {
        result = feed(range, controller.signal);
      } catch (error) {
        this.settle(mine, () => this.callbacks.fail(error));
        return;
      }
      Promise.resolve(result).then(
        (events) =>
          this.settle(mine, () => {
            this.covered = range;
            this.callbacks.done(events, range);
          }),
        (error: unknown) => this.settle(mine, () => this.callbacks.fail(error)),
      );
    };
    if (this.first || force || this.delay <= 0) {
      this.first = false;
      run();
    } else {
      this.timer = setTimeout(run, this.delay);
    }
    return true;
  }

  private settle(sequence: number, action: () => void): void {
    if (sequence === this.sequence) {
      this.controller = null;
      action();
    }
  }

  /** Forgets what was loaded: the next request goes out whatever it covers. */
  reset(): void {
    this.covered = null;
  }

  /** Drops the request that waits or runs; its answer, if it comes, is ignored. */
  cancel(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.controller?.abort();
    this.controller = null;
    this.sequence++;
  }
}
