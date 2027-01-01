/*
  The values of the items picked lately, kept in the browser's local storage and nowhere else.
  Storage can be missing (a server), blocked or full: the palette then simply forgets.
*/

type Window = (globalThis.Window & typeof globalThis) | null;

export function andesCommandReadRecents(view: Window, key: string): string[] {
  try {
    const stored: unknown = JSON.parse(view?.localStorage.getItem(key) ?? '[]');
    return Array.isArray(stored)
      ? stored.filter((value): value is string => typeof value === 'string')
      : [];
  } catch {
    // Unreadable or refused: there is nothing to show, and the next pick overwrites it.
    return [];
  }
}

/** Puts `value` first, stores the list and returns it. */
export function andesCommandRememberRecent(
  view: Window,
  key: string,
  recents: readonly string[],
  value: string,
  max: number,
): string[] {
  const next = [value, ...recents.filter((other) => other !== value)].slice(
    0,
    Math.max(max, 0),
  );
  try {
    view?.localStorage.setItem(key, JSON.stringify(next));
  } catch {
    // Full or refused: the list lasts as long as the page does.
  }
  return next;
}
