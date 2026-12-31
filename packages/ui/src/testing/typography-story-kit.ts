import { moduleMetadata, type Decorator } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';

import { AndesLink } from '../lib/typography/link';
import { AndesParagraph } from '../lib/typography/paragraph';
import { AndesText } from '../lib/typography/text';
import { AndesTitle } from '../lib/typography/title';

/*
 * What the Typography stories share: the four components, the description decorator, a few
 * layout styles and the check that an action sits on its text's line. Internal to the stories:
 * excluded from the library build in `tsconfig.lib.json`.
 */

export { about, withDescription } from './button-story-kit';

export const withTypographyKit: Decorator = moduleMetadata({
  imports: [AndesTitle, AndesText, AndesParagraph, AndesLink],
});

/** Blocks stacked one under the other; the screen, not the components, spaces them. */
export const stack =
  'display: flex; flex-direction: column; gap: 1rem; max-width: 36rem;';

export const LONG_TEXT =
  'Invoices are issued per series and numbered sequentially. A document that was rejected by the tax authority keeps its number until it is voided or corrected, so the next one in the series carries the following number. Review rejected documents every morning before the daily summary is sent.';

/**
 * Every button that follows a text shares the last line of that text and starts where the words
 * end, instead of on a line of its own underneath or away at the side of the box. A collapsed
 * text is judged by its visible box, since the words past the cut are not on screen.
 */
export async function expectActionsOnTheTextLine(
  canvas: HTMLElement,
  expected: number,
): Promise<void> {
  const selector = '.andes-typography__action, .andes-typography__expander';
  // The expander only appears once the text has been measured.
  await waitFor(() =>
    expect(canvas.querySelectorAll(selector).length).toBe(expected),
  );
  for (const button of canvas.querySelectorAll<HTMLElement>(selector)) {
    const text = button.parentElement?.querySelector<HTMLElement>(
      '.andes-typography__text',
    );
    if (!text) {
      throw new Error('a typography button without its text');
    }
    const range = canvas.ownerDocument.createRange();
    range.selectNodeContents(text);
    const state = button.parentElement?.getAttribute('data-state');
    const words = [...range.getClientRects()];
    const end =
      state === 'collapsed'
        ? text.getBoundingClientRect()
        : (words.at(-1) ?? text.getBoundingClientRect());
    const lineHeight = parseFloat(getComputedStyle(text).lineHeight);
    const box = button.getBoundingClientRect();
    const middle = box.top + box.height / 2;
    await expect(middle).toBeGreaterThan(end.bottom - lineHeight);
    await expect(middle).toBeLessThan(end.bottom);
    // The first button in a row follows the words; the others follow that button.
    if (button === button.parentElement?.querySelector(selector)) {
      await expect(box.left - end.right).toBeLessThan(16);
    }
  }
}
