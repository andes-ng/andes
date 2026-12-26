import type { Observable } from 'rxjs';

export function start(
  host: HTMLElement,
  view: Window,
  events: Observable<void>,
  renderer: { listen(target: unknown, name: string, run: () => void): void },
  act: () => void,
): void {
  setTimeout(act, 100);
  view.requestAnimationFrame(act);
  const kept = setInterval(act, 100);
  host.addEventListener('click', act);
  host.addEventListener('scroll', () => act());
  renderer.listen(host, 'click', act);
  new ResizeObserver(act).observe(host);
  const observer = new MutationObserver(act);
  observer.observe(host);
  events.subscribe(act);
  const subscription = events.subscribe(act);
  host.dataset['started'] = `${kept}${String(subscription)}`;
}
