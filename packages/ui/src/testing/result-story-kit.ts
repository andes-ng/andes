import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideRocket } from '@ng-icons/lucide';
import { moduleMetadata, type Decorator } from '@storybook/angular-vite';

import { AndesButton } from '../lib/button';
import { AndesCard, AndesCardContent } from '../lib/card';
import { AndesResult } from '../lib/result';
import { AndesLink, AndesText } from '../lib/typography';

/*
 * What the Result stories share: the imports, the description printed above each example and
 * the centred rows of panels they are laid out in. Internal to the stories: excluded from the
 * library build in `tsconfig.lib.json`.
 */

/** The story's one-sentence description, for `parameters`. */
export function about(story: string) {
  return { docs: { description: { story } } };
}

/** Prints the description above the example, so it reads in the canvas as well as in the docs. */
export const withDescription: Decorator = (story, context) => {
  const rendered = story();
  const description = context.parameters['docs']?.description?.story;
  return description
    ? {
        ...rendered,
        template: `<div style="max-width: 40rem; margin-inline: auto; padding-block-end: var(--andes-space-5); text-align: center;"><andes-text type="secondary">${description.replaceAll('`', '')}</andes-text></div>${rendered.template}`,
      }
    : rendered;
};

/** The components and icons the Result stories draw with. */
export const withResultKit: Decorator = moduleMetadata({
  imports: [
    AndesResult,
    AndesButton,
    AndesCard,
    AndesCardContent,
    AndesLink,
    AndesText,
    NgIcon,
  ],
  providers: [provideIcons({ lucideRocket })],
});

/** Panels side by side, centred as a group, so a last one alone on its row stays in the middle. */
export const ROW =
  'display: flex; flex-wrap: wrap; justify-content: center; align-items: stretch; gap: var(--andes-space-4);';

const PANEL = 'flex: 0 1 26rem; justify-content: center; max-width: 100%;';

/** One framed example of a row. */
export function panel(content: string): string {
  return `<andes-card style="${PANEL}">${content}</andes-card>`;
}

/** A row of framed examples. */
export function row(...contents: string[]): string {
  return `<div style="${ROW}">${contents.map(panel).join('')}</div>`;
}
