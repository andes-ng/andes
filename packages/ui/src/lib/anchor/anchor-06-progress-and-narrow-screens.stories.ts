import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import {
  anchorFrame,
  anchorPanel,
  anchorRow,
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

const meta: Meta<AndesAnchor> = {
  title: 'Navigation/Anchor/Progress and narrow screens',
  component: AndesAnchor,
  decorators: [moduleMetadata({ imports: [AndesAnchor] })],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesAnchor>;

/** The line fills as the panel is read. */
export const ReadingProgress: Story = {
  name: 'Reading progress',
  render: () => ({
    props: { items: items('progress') },
    template: `
      <div style="${anchorRow}">
        <andes-anchor style="width: 180px; flex: none;" [items]="items" [container]="scroller" showProgress />
        ${anchorPanel(anchorSections(sections('progress')), 'Order')}
      </div>`,
  }),
};

/** Below 768px of viewport width the list turns into a selector. Narrow the window to see it. */
export const NarrowScreens: Story = {
  name: 'Narrow screens',
  render: () => ({
    props: { items: items('narrow') },
    template: `
      <div style="${anchorFrame}">
        <andes-anchor [items]="items" [container]="scroller" [compactBelow]="768" showProgress />
        ${anchorPanel(anchorSections(sections('narrow')), 'Order')}
      </div>`,
  }),
};

/** A breakpoint wider than any screen, to try the selector without resizing. */
export const CompactSelector: Story = {
  name: 'Compact selector',
  render: () => ({
    props: { items: items('compact') },
    template: `
      <div style="${anchorFrame} max-width: 360px;">
        <andes-anchor [items]="items" [container]="scroller" [compactBelow]="100000" showProgress />
        ${anchorPanel(anchorSections(sections('compact')), 'Order')}
      </div>`,
  }),
};
