import { DOCUMENT } from '@angular/common';
import { DestroyRef, inject, Signal, signal } from '@angular/core';

/** Below this width of the window, a form opens in a drawer instead of floating by its object. */
const NARROW = '(max-width: 639.98px)';

/** Whether the window is as narrow as a phone held upright; follows it as it changes. */
export function injectAndesRichTextNarrow(): Signal<boolean> {
  const media = inject(DOCUMENT).defaultView?.matchMedia?.(NARROW);
  const narrow = signal(media?.matches ?? false);
  const follow = () => narrow.set(!!media?.matches);
  media?.addEventListener?.('change', follow);
  inject(DestroyRef).onDestroy(() =>
    media?.removeEventListener?.('change', follow),
  );
  return narrow;
}
