import { type Meta, type StoryObj } from '@storybook/angular-vite';
import { AndesLayoutContent } from './layout-content';
import { AndesLayoutFooter } from './layout-footer';
import { AndesLayoutHeader } from './layout-header';
import { AndesLayoutSider } from './layout-sider';

import {
  LAYOUT_STYLES,
  siderNav,
  withDescription,
  withLayoutKit,
} from '../../testing/layout-story-kit';
import { about } from '../../testing/result-story-kit';
import { AndesLayout } from './layout';

const meta: Meta<AndesLayout> = {
  title: 'Layout/Layout/Overview',
  component: AndesLayout,
  tags: ['autodocs'],
  decorators: [withDescription, withLayoutKit],
  parameters: { layout: 'padded' },
  subcomponents: {
    AndesLayoutHeader,
    AndesLayoutContent,
    AndesLayoutFooter,
    AndesLayoutSider,
  },
};

export default meta;

type Story = StoryObj<AndesLayout>;

export const Basic: Story = {
  parameters: about(
    'A page frame with a header, a content region and a footer in one column.',
  ),
  render: () => ({
    styles: [LAYOUT_STYLES],
    template: `
      <div class="frame">
        <andes-layout>
          <andes-layout-header><span class="title">Acme ERP</span></andes-layout-header>
          <andes-layout-content class="pad">Content</andes-layout-content>
          <andes-layout-footer>Acme ERP 2026</andes-layout-footer>
        </andes-layout>
      </div>`,
  }),
};

export const WithSider: Story = {
  parameters: about(
    'A sider turns the outer layout into a row, beside an inner layout with its own header, content and footer.',
  ),
  render: () => ({
    styles: [LAYOUT_STYLES],
    template: `
      <div class="frame">
        <andes-layout>
          <andes-layout-sider label="Main">${siderNav()}</andes-layout-sider>
          <andes-layout>
            <andes-layout-header><span class="title">Dashboard</span></andes-layout-header>
            <andes-layout-content class="pad">Content</andes-layout-content>
            <andes-layout-footer>Acme ERP 2026</andes-layout-footer>
          </andes-layout>
        </andes-layout>
      </div>`,
  }),
};

export const ForcedRow: Story = {
  parameters: about(
    'The hasSider input lays the parts in a row when the sider is wrapped and cannot be detected.',
  ),
  render: () => ({
    styles: [LAYOUT_STYLES],
    template: `
      <div class="frame">
        <andes-layout hasSider>
          <div style="display: flex"><andes-layout-sider label="Wrapped">${siderNav('Wrapped sections')}</andes-layout-sider></div>
          <andes-layout><andes-layout-content class="pad">Content</andes-layout-content></andes-layout>
        </andes-layout>
      </div>`,
  }),
};
