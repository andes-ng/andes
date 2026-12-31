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
import { AndesAnchor } from './anchor';
import { AndesAnchorLink } from './anchor-link';

const SECTIONS: AnchorStorySection[] = [
  { id: 'auto-orders', title: 'Orders' },
  { id: 'auto-create', title: 'Create an order', level: 3 },
  { id: 'auto-cancel', title: 'Cancel an order', level: 3 },
  { id: 'auto-invoices', title: 'Invoices' },
  { id: 'auto-credit', title: 'Credit notes', level: 3 },
  { id: 'auto-reports', title: 'Reports' },
];

const PROJECTED: AnchorStorySection[] = [
  { id: 'nest-guide', title: 'Guide' },
  { id: 'nest-setup', title: 'Setup', level: 3 },
  { id: 'nest-api', title: 'Reference' },
  { id: 'nest-inputs', title: 'Inputs', level: 3 },
];

const meta: Meta<AndesAnchor> = {
  title: 'Navigation/Anchor/Automatic from headings',
  component: AndesAnchor,
  decorators: [moduleMetadata({ imports: [AndesAnchor, AndesAnchorLink] })],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesAnchor>;

/** No list to maintain: the links are the `h2` and `h3` of the content, nested by level. */
export const FromHeadings: Story = {
  name: 'From headings',
  render: () => ({
    template: `
      <div style="${anchorRow}">
        <andes-anchor style="width: 200px; flex: none;" [headingsFrom]="scroller" [container]="scroller" [offsetTop]="24" />
        ${anchorPanel(anchorSections(SECTIONS, 180), 'Help article')}
      </div>`,
  }),
};

/** Only the branch being read stays open. */
export const CollapsedBranches: Story = {
  name: 'Collapsed branches',
  render: () => ({
    template: `
      <div style="${anchorRow}">
        <andes-anchor style="width: 200px; flex: none;" [container]="scroller" collapseNested>
          <andes-anchor-link href="#nest-guide" title="Guide">
            <andes-anchor-link href="#nest-setup" title="Setup" />
          </andes-anchor-link>
          <andes-anchor-link href="#nest-api" title="Reference">
            <andes-anchor-link href="#nest-inputs" title="Inputs" />
          </andes-anchor-link>
        </andes-anchor>
        ${anchorPanel(anchorSections(PROJECTED), 'Reference')}
      </div>`,
  }),
};
