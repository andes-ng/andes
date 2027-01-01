import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import {
  anchorPanel,
  anchorRow,
  anchorSections,
  type AnchorStorySection,
} from '../../testing/anchor-story-kit';
import { AndesAnchor, type AndesAnchorItem } from './anchor';

const SECTIONS: AnchorStorySection[] = [
  { id: 'docs-start', title: 'Getting started' },
  { id: 'docs-install', title: 'Installation', level: 3 },
  { id: 'docs-theme', title: 'Theme', level: 3 },
  { id: 'docs-forms', title: 'Forms' },
  { id: 'docs-fields', title: 'Fields', level: 3 },
  { id: 'docs-checks', title: 'Checks', level: 3 },
  { id: 'docs-release', title: 'Releases' },
];

const link = (id: string, title: string): AndesAnchorItem => ({
  key: id,
  href: `#${id}`,
  title,
});

const ITEMS: AndesAnchorItem[] = [
  {
    ...link('docs-start', 'Getting started'),
    children: [
      link('docs-install', 'Installation'),
      link('docs-theme', 'Theme'),
    ],
  },
  {
    ...link('docs-forms', 'Forms'),
    children: [link('docs-fields', 'Fields'), link('docs-checks', 'Checks')],
  },
  link('docs-release', 'Releases'),
];

const meta: Meta<AndesAnchor> = {
  title: 'Navigation/Anchor/Documentation page',
  component: AndesAnchor,
  decorators: [moduleMetadata({ imports: [AndesAnchor] })],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesAnchor>;

/** A long guide with its contents on the side: nested links, reading progress and the URL hash. */
export const DocumentationPage: Story = {
  name: 'Documentation page',
  render: () => ({
    props: { items: ITEMS },
    template: `
      <div style="${anchorRow}">
        ${anchorPanel(anchorSections(SECTIONS, 180), 'Guide')}
        <andes-anchor style="width: 200px; flex: none;" [items]="items" [container]="scroller" showProgress collapseNested updateHash />
      </div>`,
  }),
};
