import type { AndesCalendarEvent } from './event-calendar-model';
import {
  AndesEventFeedLoader,
  type AndesEventCalendarFeed,
} from './event-calendar-source';
import type { AndesEventCalendarRange } from './event-calendar-types';
import { must } from '../../testing/must';

const range = (from: number, to: number): AndesEventCalendarRange => ({
  start: new Date(2026, 2, from),
  end: new Date(2026, 2, to),
  view: 'month',
});

const event = (id: string): AndesCalendarEvent => ({
  id,
  title: id,
  start: new Date(2026, 2, 11),
});

function setup() {
  const done = vi.fn();
  const fail = vi.fn();
  const start = vi.fn();
  const loader = new AndesEventFeedLoader({ start, done, fail }, 100);
  return { loader, done, fail, start };
}

describe('event feed loader', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('asks at once the first time, then waits for quiet, and sends one request for a burst', async () => {
    const { loader, done, start } = setup();
    const feed = vi.fn<AndesEventCalendarFeed>(async () => [event('a')]);

    loader.request(feed, range(1, 8));
    expect(feed).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(0);
    expect(done).toHaveBeenCalledTimes(1);

    loader.request(feed, range(8, 15));
    loader.request(feed, range(15, 22));
    loader.request(feed, range(22, 29));
    expect(feed).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(100);
    expect(feed).toHaveBeenCalledTimes(2);
    expect(must(feed.mock.calls[1])[0].start).toEqual(new Date(2026, 2, 22));
    expect(start).toHaveBeenCalledTimes(2);
  });

  it('does not ask again for a range inside what was loaded, unless forced', async () => {
    const { loader } = setup();
    const feed = vi.fn<AndesEventCalendarFeed>(async () => []);

    loader.request(feed, range(1, 29));
    await vi.advanceTimersByTimeAsync(0);

    expect(loader.request(feed, range(8, 15))).toBe(false);
    expect(feed).toHaveBeenCalledTimes(1);
    expect(loader.request(feed, range(8, 15), true)).toBe(true);
    await vi.advanceTimersByTimeAsync(100);
    expect(feed).toHaveBeenCalledTimes(2);
  });

  it('aborts the old request and ignores its late answer', async () => {
    const { loader, done } = setup();
    let signal: AbortSignal | undefined;
    let release: (events: AndesCalendarEvent[]) => void = () => undefined;
    const slow: AndesEventCalendarFeed = (_range, abort) => {
      signal = abort;
      return new Promise((resolve) => (release = resolve));
    };

    loader.request(slow, range(1, 8));
    loader.request(async () => [event('new')], range(8, 15));

    expect(signal?.aborted).toBe(true);
    release([event('old')]);
    await vi.advanceTimersByTimeAsync(100);
    expect(done).toHaveBeenCalledTimes(1);
    expect(must(done.mock.calls[0])[0][0].id).toBe('new');
  });

  it('reports a failure, from a rejection or a throw, and lets a retry through', async () => {
    const { loader, done, fail } = setup();

    loader.request(async () => Promise.reject(new Error('down')), range(1, 8));
    await vi.advanceTimersByTimeAsync(0);
    expect(fail).toHaveBeenCalledTimes(1);

    loader.request(
      () => {
        throw new Error('sync');
      },
      range(1, 8),
      true,
    );
    await vi.advanceTimersByTimeAsync(100);
    expect(fail).toHaveBeenCalledTimes(2);

    loader.request(async () => [event('ok')], range(1, 8), true);
    await vi.advanceTimersByTimeAsync(100);
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('forgets what was loaded on reset, and drops a waiting request on cancel', async () => {
    const { loader, done } = setup();
    const feed = vi.fn<AndesEventCalendarFeed>(async () => []);

    loader.request(feed, range(1, 29));
    await vi.advanceTimersByTimeAsync(0);
    loader.reset();
    expect(loader.request(feed, range(8, 15))).toBe(true);
    loader.cancel();
    await vi.advanceTimersByTimeAsync(500);

    expect(feed).toHaveBeenCalledTimes(1);
    expect(done).toHaveBeenCalledTimes(1);
  });
});
