import { DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type { Observable } from 'rxjs';

export function start(
  host: HTMLElement,
  view: Window,
  events: Observable<void>,
  renderer: {
    listen(target: unknown, name: string, run: () => void): () => void;
  },
  act: () => void,
): void {
  const timers = new Set<number>();
  timers.add(view.setTimeout(act, 100));
  const frame = view.requestAnimationFrame(act);
  const interval = view.setInterval(act, 100);
  host.addEventListener('click', act);
  const ended = new AbortController();
  host.addEventListener('scroll', () => act(), { signal: ended.signal });
  const unlisten = renderer.listen(host, 'click', act);
  const observer = new ResizeObserver(act);
  observer.observe(host);
  events.pipe(takeUntilDestroyed()).subscribe(act);
  const subscription = events.subscribe(act);
  // What only releases a resource runs whether or not the component is still there.
  const url = URL.createObjectURL(new Blob());
  setTimeout(() => URL.revokeObjectURL(url), 0);
  const ghost = host.cloneNode() as Element;
  setTimeout(() => ghost.remove());

  inject(DestroyRef).onDestroy(() => {
    for (const timer of timers) view.clearTimeout(timer);
    view.cancelAnimationFrame(frame);
    view.clearInterval(interval);
    host.removeEventListener('click', act);
    ended.abort();
    unlisten();
    observer.disconnect();
    subscription.unsubscribe();
  });
}
