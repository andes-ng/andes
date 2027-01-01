import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import {
  anchorPanel,
  anchorRow,
  anchorScroller,
  anchorSections,
} from '../../testing/anchor-story-kit';
import { AndesAnchor, type AndesAnchorItem } from './anchor';

const sections = (prefix: string) => [
  { id: `${prefix}-summary`, title: 'Summary' },
  { id: `${prefix}-lines`, title: 'Order lines' },
  { id: `${prefix}-taxes`, title: 'Taxes' },
  { id: `${prefix}-delivery`, title: 'Delivery' },
];
const items = (prefix: string): AndesAnchorItem[] =>
  sections(prefix).map(({ id, title }) => ({
    key: id,
    href: `#${id}`,
    title,
  }));

const HEADER =
  'position: sticky; top: 0; z-index: 2; height: 48px; margin: 0 -16px; padding: 0 16px; display: flex; align-items: center; font-weight: 600; background: var(--andes-color-card, #fff); border-bottom: 1px solid var(--andes-color-border, #d1d5db);';

const meta: Meta<AndesAnchor> = {
  title: 'Navigation/Anchor/Under a fixed header',
  component: AndesAnchor,
  decorators: [moduleMetadata({ imports: [AndesAnchor] })],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesAnchor>;

/** `offsetTop` is the header's height plus some air, so no section lands underneath it. */
export const Offset: Story = {
  render: () => ({
    props: { items: items('offset') },
    template: `
      <div style="${anchorRow}">
        <andes-anchor style="width: 180px; flex: none;" [items]="items" [container]="scroller" [offsetTop]="56" />
        ${anchorPanel(`<div style="${HEADER}">Page header</div>${anchorSections(sections('offset'))}`, 'Order', `${anchorScroller} padding-top: 0;`)}
      </div>`,
  }),
};

/** The anchor scrolls with the page and stays in view below the header. */
export const Affixed: Story = {
  render: () => ({
    props: { items: items('affixed') },
    template: `
      ${anchorPanel(
        `<div style="${HEADER}">Page header</div>
         <div style="${anchorRow}">
           <andes-anchor style="width: 180px; flex: none;" affix [offsetTop]="64" [items]="items" [container]="scroller" />
           <div style="flex: 1;">${anchorSections(sections('affixed'))}</div>
         </div>`,
        'Order',
        `${anchorScroller} padding-top: 0;`,
      )}`,
  }),
};
