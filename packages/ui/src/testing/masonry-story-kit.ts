import { moduleMetadata, type Decorator } from '@storybook/angular-vite';

import { AndesButton } from '../lib/button';
import {
  AndesCard,
  AndesCardContent,
  AndesCardHeader,
  AndesCardTitle,
} from '../lib/card';
import { AndesImage } from '../lib/image';
import { AndesMasonry, AndesMasonryItem } from '../lib/masonry';
import { AndesSwitch } from '../lib/switch';
import { AndesText } from '../lib/typography';

/*
 * What the Masonry stories share: the imports, the description printed above each example and
 * the cards most examples are made of. Internal to the stories: excluded from the library
 * build in `tsconfig.lib.json`.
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
        template: `<div style="max-width: 40rem; padding-block-end: var(--andes-space-5);"><andes-text type="secondary">${description.replaceAll('`', '')}</andes-text></div>${rendered.template}`,
      }
    : rendered;
};

/** The components the Masonry stories draw with. */
export const withMasonryKit: Decorator = moduleMetadata({
  imports: [
    AndesMasonry,
    AndesMasonryItem,
    AndesButton,
    AndesCard,
    AndesCardContent,
    AndesCardHeader,
    AndesCardTitle,
    AndesImage,
    AndesSwitch,
    AndesText,
  ],
});

/** One column on a phone, so a card never gets too narrow to read. */
export const COLUMNS = '[columns]="{ xs: 1, sm: 2, lg: 3 }"';

/** A row of controls above an example. */
export const TOOLBAR =
  'display: flex; flex-wrap: wrap; align-items: center; gap: var(--andes-space-3); padding-block-end: var(--andes-space-4);';

const TOPICS = [
  'Quarterly stock count',
  'Supplier onboarding',
  'Credit note approval',
  'Warehouse transfer',
  'Payroll closing',
  'Price list update',
  'Customer statement',
  'Tax declaration',
  'Asset depreciation',
  'Purchase requisition',
  'Bank reconciliation',
  'Production order',
];

export interface Document {
  title: string;
  lines: number;
}

/** Documents with a deterministic spread of lengths, so the columns visibly interlock. */
export function documents(count: number, from = 0) {
  return Array.from({ length: count }, (_, i) => {
    const n = from + i;
    return {
      key: n + 1,
      data: {
        title: TOPICS[n % TOPICS.length] ?? '',
        lines: 1 + ((n * 7) % 5),
      },
    };
  });
}

export const lines = (count: number) =>
  Array.from({ length: count }, (_, i) => i + 1);

/** One card: a title and any body. */
export function card(title: string, body: string): string {
  return `<andes-card><andes-card-header><andes-card-title>${title}</andes-card-title></andes-card-header><andes-card-content>${body}</andes-card-content></andes-card>`;
}

/** The body of a card, one paragraph per sentence. */
export function text(...sentences: string[]): string {
  return sentences
    .map((sentence) => `<div><andes-text>${sentence}</andes-text></div>`)
    .join('');
}

/**
 * The template for data-driven documents, used as `[itemTemplate]="doc"`. Needs `lines` in the
 * story's props.
 */
export const DOCUMENT_TEMPLATE = `
  <ng-template #doc let-item>
    ${card(
      '{{ item.data.title }}',
      `@for (n of lines(item.data.lines); track n) {
        <div><andes-text type="secondary">Line {{ n }} of document {{ item.key }}.</andes-text></div>
      }`,
    )}
  </ng-template>`;
