/** Helpers for the keyboard contract specs. Never published. */

/** `ListKeyManager` and the CDK read the legacy `keyCode`, which jsdom leaves at 0. */
const KEY_CODES: Readonly<Record<string, number>> = {
  Tab: 9,
  Enter: 13,
  Escape: 27,
  ' ': 32,
  End: 35,
  Home: 36,
  ArrowLeft: 37,
  ArrowUp: 38,
  ArrowRight: 39,
  ArrowDown: 40,
  Delete: 46,
};

export function pressKey(target: Element, key: string): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
  });
  const code = KEY_CODES[key] ?? key.toUpperCase().charCodeAt(0);
  Object.defineProperty(event, 'keyCode', { get: () => code });
  target.dispatchEvent(event);
  return event;
}

/** The element that has focus, which a keyboard user is on. */
export function focused(): HTMLElement {
  return document.activeElement as HTMLElement;
}

/**
 * jsdom reports zero geometry, which the CDK reads as invisible and therefore untabbable. A
 * nominal size is the only way to run real focus trapping and restoring there.
 */
export function withElementGeometry(): void {
  const properties = ['offsetWidth', 'offsetHeight'] as const;
  const originals = properties.map((property) =>
    Object.getOwnPropertyDescriptor(HTMLElement.prototype, property),
  );

  beforeAll(() => {
    for (const property of properties) {
      Object.defineProperty(HTMLElement.prototype, property, {
        configurable: true,
        get: () => 1,
      });
    }
  });

  afterAll(() => {
    properties.forEach((property, index) => {
      const original = originals[index];
      if (original) {
        Object.defineProperty(HTMLElement.prototype, property, original);
      } else {
        delete (HTMLElement.prototype as unknown as Record<string, unknown>)[
          property
        ];
      }
    });
  });
}
