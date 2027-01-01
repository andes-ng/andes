import {
  andesDetectKeyPlatform,
  andesParseShortcut,
  canonicalKey,
  type AndesKeyPlatform,
  type AndesKeyPlatformInput,
} from './kbd-key';

/** `match`: the shortcut was just completed. `pending`: the latest keys begin a sequence. */
export type AndesShortcutMatch = 'match' | 'pending' | 'none';

const MODIFIERS = new Set(['ctrl', 'meta', 'alt', 'shift']);

/** The id of the modifier or key a shortcut names: `Mod` depends on the platform. */
export function shortcutKey(name: string, platform: AndesKeyPlatform): string {
  const id = canonicalKey(name);
  if (id !== 'mod') {
    return id;
  }
  return platform === 'mac' ? 'meta' : 'ctrl';
}

/** A character some layouts only produce with Shift held, so Shift need not be named for it. */
function isSymbol(id: string): boolean {
  return id === 'plus' || (id.length === 1 && !/\p{L}/u.test(id));
}

/** The physical key, for when Alt or Shift changes the character (Alt+K types `˚` on a Mac). */
function physicalKey(code: string): string {
  return code.replace(/^(Key|Digit)/, '').toLowerCase();
}

function matchesStep(
  step: readonly string[],
  event: KeyboardEvent,
  platform: AndesKeyPlatform,
): boolean {
  const named = step.map((name) => shortcutKey(name, platform));
  const keys = named.filter((id) => !MODIFIERS.has(id));
  const [key] = keys;
  if (key === undefined || keys.length > 1) {
    return false;
  }
  const shiftIsFree = !named.includes('shift') && isSymbol(key);
  const modifiers =
    event.ctrlKey === named.includes('ctrl') &&
    event.metaKey === named.includes('meta') &&
    event.altKey === named.includes('alt') &&
    (shiftIsFree || event.shiftKey === named.includes('shift'));
  if (!modifiers) {
    return false;
  }
  const typed = canonicalKey(event.key);
  return (
    typed === key ||
    ((event.altKey || event.shiftKey) && physicalKey(event.code) === key)
  );
}

/**
 * Compares a shortcut (`'Mod+K'`, `'?'`, `'G then I'`) with the keys pressed so far, newest
 * last, and looks only at the most recent ones. It keeps no state and no clock: whoever records
 * the keys decides when a sequence has gone stale.
 *
 * Modifiers must be exactly the named ones, except Shift for a symbol that may need it (`?`).
 * Keydowns of the modifiers themselves are skipped, so a shortcut made only of modifiers never
 * matches. `auto` reads the platform from the window of the latest event.
 */
export function andesMatchShortcut(
  shortcut: string,
  events: KeyboardEvent | readonly KeyboardEvent[],
  platform: AndesKeyPlatformInput = 'auto',
): AndesShortcutMatch {
  const pressed = [events]
    .flat()
    .filter((event) => !MODIFIERS.has(canonicalKey(event.key)));
  const steps = andesParseShortcut(shortcut);
  const resolved =
    platform === 'auto'
      ? andesDetectKeyPlatform(pressed.at(-1)?.view?.navigator)
      : platform;
  for (
    let length = Math.min(steps.length, pressed.length);
    length > 0;
    length--
  ) {
    const recent = pressed.slice(-length);
    const fits = recent.every((event, index) =>
      matchesStep(steps[index] ?? [], event, resolved),
    );
    if (fits) {
      return length === steps.length ? 'match' : 'pending';
    }
  }
  return 'none';
}
