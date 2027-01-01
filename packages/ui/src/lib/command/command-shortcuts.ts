import {
  andesMatchShortcut,
  andesParseShortcut,
  type AndesKeyPlatform,
} from '../kbd';
import {
  andesCommandIsGroup,
  andesCommandIsSeparator,
  type AndesCommandEntry,
  type AndesCommandItem,
} from './command-types';

/** An item a key press asked for, and the pages that lead to it. */
export interface AndesCommandShortcutHit {
  readonly item: AndesCommandItem;
  readonly pages: readonly AndesCommandItem[];
}

/** How long the next key of a sequence may take. */
const SEQUENCE_TIMEOUT_MS = 1000;
/** No sequence anyone can remember is longer than this. */
const LONGEST_SEQUENCE = 4;

const MODIFIER = /^(mod|ctrl|control|meta|cmd|command|alt|option)$/i;
const MODIFIER_KEYS = new Set(['Control', 'Meta', 'Alt', 'Shift']);

/** Where a key is text, or typeahead, and therefore not a command. */
const TEXT_ENTRY = [
  'textarea',
  'select',
  'input:not([type="button"], [type="submit"], [type="reset"], [type="checkbox"], [type="radio"])',
  '[contenteditable]:not([contenteditable="false"])',
  '[role="textbox"]',
  '[role="searchbox"]',
  '[role="combobox"]',
].join(', ');

/** Every item of every page that can run, with the pages that lead to it. */
export function andesCommandWalk(
  entries: readonly AndesCommandEntry[],
  pages: readonly AndesCommandItem[] = [],
): AndesCommandShortcutHit[] {
  return entries.flatMap((entry) => {
    if (andesCommandIsSeparator(entry)) {
      return [];
    }
    const items = andesCommandIsGroup(entry) ? entry.items : [entry];
    return items
      .filter((item) => !item.disabled)
      .flatMap((item) => [
        { item, pages },
        ...andesCommandWalk(item.children ?? [], [...pages, item]),
      ]);
  });
}

/** `['G', 'O']` is pressed one after the other, `['Mod', 'K']` together. */
function spell(shortcut: string | readonly string[]): string {
  if (typeof shortcut === 'string') {
    return shortcut.replace(/\s*\+\s*/g, '+');
  }
  return shortcut.join(shortcut.some((key) => MODIFIER.test(key)) ? '+' : ' ');
}

function isCombination(shortcut: string): boolean {
  return andesParseShortcut(shortcut).every((step) =>
    step.some((key) => MODIFIER.test(key)),
  );
}

function isTyping(event: KeyboardEvent): boolean {
  const [target] = event.composedPath();
  return (
    !!target &&
    'closest' in target &&
    (target as Element).closest(TEXT_ENTRY) !== null
  );
}

/** Whether the keys were pressed in a modal (or an inert region) that leaves `host` outside. */
export function andesCommandIsBehindModal(
  event: KeyboardEvent,
  host: HTMLElement,
): boolean {
  const [target] = event.composedPath();
  const modal =
    !!target && 'closest' in target
      ? (target as Element).closest('[aria-modal="true"]')
      : null;
  return (!!modal && !modal.contains(host)) || !!host.closest('[inert]');
}

/**
 * Finds the item a key press asks for. A combination (every step holds a modifier other than
 * Shift) counts wherever it is pressed; a sequence or a bare key only counts when the caller
 * allows it and nothing is being typed, so no text is ever lost. It remembers the latest keys,
 * so keep one per listener.
 */
export function andesCommandShortcutFinder() {
  let recent: KeyboardEvent[] = [];

  return (
    event: KeyboardEvent,
    entries: readonly AndesCommandEntry[],
    options: { sequences: boolean; platform: AndesKeyPlatform },
  ): AndesCommandShortcutHit | null => {
    if (
      event.repeat ||
      event.isComposing ||
      MODIFIER_KEYS.has(event.key ?? '')
    ) {
      return null;
    }
    // An autofill sends a `keydown` with no key.
    if (!event.key || event.defaultPrevented) {
      recent = [];
      return null;
    }
    const sequences = options.sequences && !isTyping(event);
    const previous = recent.at(-1);
    if (
      !sequences ||
      (previous && event.timeStamp - previous.timeStamp > SEQUENCE_TIMEOUT_MS)
    ) {
      recent = [];
    }
    recent = [...recent, event].slice(-LONGEST_SEQUENCE);

    const hit = andesCommandWalk(entries).find(({ item }) => {
      if (!item.shortcut?.length) {
        return false;
      }
      const shortcut = spell(item.shortcut);
      return (
        (sequences || isCombination(shortcut)) &&
        andesMatchShortcut(shortcut, recent, options.platform) === 'match'
      );
    });
    if (hit) {
      recent = [];
    }
    return hit ?? null;
  };
}
