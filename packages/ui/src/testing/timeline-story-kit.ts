import { provideIcons } from '@ng-icons/core';
import {
  lucideCircleAlert,
  lucideCircleCheck,
  lucideCircleX,
  lucideClock,
  lucideMail,
  lucidePackage,
  lucideTruck,
  lucideUser,
} from '@ng-icons/lucide';
import { moduleMetadata, type Decorator } from '@storybook/angular-vite';

/*
 * What the Timeline stories share: the description printed over each example, the captioned
 * layout, the events most examples start from, and the icons they draw. Internal to the
 * stories: excluded from the library build in `tsconfig.lib.json`.
 */

const font = 'font-family: var(--andes-font-family), sans-serif;';

const muted = `${font} font-size: 0.875rem; line-height: 1.25rem; color: var(--andes-color-muted-foreground);`;

/** Secondary text under the title of an entry. */
export const detail = `margin: 0.25rem 0 0; color: var(--andes-color-muted-foreground);`;

/** A centred column for a single example, so it does not stretch across the canvas. */
export const column = 'max-width: 32rem; margin-inline: auto;';

/** A row of buttons that never touch, wrapping when the room runs out. */
export const actions =
  'display: flex; flex-wrap: wrap; gap: 0.5rem; margin-block-start: 0.5rem;';

/** Captioned examples side by side, one per line when narrow. */
export function grid(
  min: string,
  ...items: [label: string, markup: string][]
): string {
  const cells = items.map(
    ([label, markup]) =>
      `<div><p style="${muted} margin: 0 0 0.75rem;">${label}</p>${markup}</div>`,
  );
  return `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(${min}, 100%), 1fr)); gap: 2.5rem;">${cells.join('')}</div>`;
}

/** Three events, the record most examples start from. */
export const EVENTS = `
  <andes-timeline-item color="success">Order created by Lucia Paredes</andes-timeline-item>
  <andes-timeline-item>Sent to supplier Andes Metals</andes-timeline-item>
  <andes-timeline-item color="warning">Delivery date moved to 12 Nov</andes-timeline-item>`;

/** The parameters of a story with its one-sentence description. */
export function about(story: string) {
  return { docs: { description: { story } } };
}

/** Prints the story's description above the example, so it reads in the canvas too. */
export const withDescription: Decorator = (story, context) => {
  const rendered = story();
  const description = context.parameters['docs']?.description?.story;
  return description
    ? {
        ...rendered,
        template: `<p style="max-width: 40rem; margin: 0 0 1.5rem; ${muted}">${description}</p>${rendered.template}`,
      }
    : rendered;
};

/** The icons the Timeline stories draw, registered for the story's module. */
export const withTimelineIcons: Decorator = moduleMetadata({
  providers: [
    provideIcons({
      lucideCircleAlert,
      lucideCircleCheck,
      lucideCircleX,
      lucideClock,
      lucideMail,
      lucidePackage,
      lucideTruck,
      lucideUser,
    }),
  ],
});
