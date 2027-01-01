import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideChevronDown,
  lucideChevronLeft,
  lucideChevronRight,
  lucideSearch,
} from '@ng-icons/lucide';
import { moduleMetadata, type Decorator } from '@storybook/angular-vite';

import { AndesButton } from '../lib/button';
import { AndesCheckbox } from '../lib/checkbox';
import { AndesDatePicker } from '../lib/date-picker';
import { AndesInput } from '../lib/input';
import { AndesInputNumber } from '../lib/input-number';
import { AndesSelect } from '../lib/select';
import { AndesSpace, AndesSpaceItem } from '../lib/space';
import { AndesSpaceAddon, AndesSpaceCompact } from '../lib/space';
import { AndesLink, AndesText } from '../lib/typography';

/*
 * What the Space stories share: the imports, the description printed above each example and the
 * placeholder boxes that make gaps visible. Internal to the stories: excluded from the library
 * build in `tsconfig.lib.json`.
 */

const font = 'font: 0.875rem/1.375rem var(--andes-font-family), sans-serif;';

/** A placeholder item, so the space between items is what shows. */
export const BOX = `display: flex; align-items: center; justify-content: center; min-width: 3rem; min-height: 2rem; padding-inline: 0.75rem; background: var(--andes-color-muted); color: var(--andes-color-foreground); border: 1px solid var(--andes-color-border); border-radius: var(--andes-radius-md); ${font}`;

/** The outline of a container, so alignment inside it shows. */
export const FRAME =
  'padding: 0.5rem; border: 1px dashed var(--andes-color-border); border-radius: var(--andes-radius-md);';

export const CAPTION = `margin: 0 0 0.5rem; ${font} color: var(--andes-color-muted-foreground);`;

/** Examples stacked with room between them, each at its own width. */
export const STACK =
  'display: grid; grid-template-columns: minmax(0, 1fr); justify-items: start; gap: 1.5rem;';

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
        template: `<div dir="auto" style="padding-block-end: var(--andes-space-4); max-width: 40rem;"><andes-text type="secondary">${description.replaceAll('`', '')}</andes-text></div>${rendered.template}`,
      }
    : rendered;
};

/** The components and icons the Space stories draw with. */
export const withSpaceKit: Decorator = moduleMetadata({
  imports: [
    AndesSpace,
    AndesSpaceItem,
    AndesSpaceCompact,
    AndesSpaceAddon,
    AndesButton,
    AndesCheckbox,
    AndesDatePicker,
    AndesInput,
    AndesInputNumber,
    AndesSelect,
    AndesLink,
    AndesText,
    NgIcon,
  ],
  providers: [
    provideIcons({
      lucideChevronDown,
      lucideChevronLeft,
      lucideChevronRight,
      lucideSearch,
    }),
  ],
});
