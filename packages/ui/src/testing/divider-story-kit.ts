import { moduleMetadata, type Decorator } from '@storybook/angular-vite';

import { AndesButton } from '../lib/button';
import { AndesDivider, AndesSeparator } from '../lib/divider';
import { AndesTag } from '../lib/tag';

const font =
  'font: 0.875rem/1.375rem var(--andes-font-family), sans-serif; color: var(--andes-color-foreground);';

/** A readable column for a demo. */
export const column = `${font} max-width: 32rem;`;

/** A card surface around a demo. */
export const card = `${column} padding: 1.25rem 1.5rem; border: 1px solid var(--andes-color-border); border-radius: var(--andes-radius-lg); background: var(--andes-color-card);`;

export const muted = 'color: var(--andes-color-muted-foreground);';

export const caption = `margin: 0; font-size: 0.75rem; ${muted}`;

/** A horizontal row of items with vertical rules between them. */
export const row = 'display: flex; align-items: center; flex-wrap: wrap;';

/** The `parameters` of a story with its one-sentence description. */
export function about(story: string) {
  return { docs: { description: { story } } };
}

/** Draws the description of a story above it, so it reads in the canvas too. */
export const withDescription: Decorator = (story, context) => {
  const rendered = story();
  const description = context.parameters['docs']?.description?.story;
  return description
    ? {
        ...rendered,
        template: `<p dir="ltr" style="${column} margin: 0 0 1.5rem; ${muted}">${description}</p>${rendered.template}`,
      }
    : rendered;
};

/** Imports for every component the Divider stories compose. */
export const withDividerKit: Decorator = moduleMetadata({
  imports: [AndesButton, AndesDivider, AndesSeparator, AndesTag],
});
