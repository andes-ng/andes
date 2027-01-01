import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import {
  SPLITTER_FRAME as frame,
  SPLITTER_MUTED as muted,
  SPLITTER_PANE as pane,
} from '../../testing/splitter-story-kit';
import { AndesSplitter } from './splitter';
import { AndesSplitterPanel } from './splitter-panel';

const meta: Meta<AndesSplitter> = {
  title: 'Layout/Splitter/Basics/Splitter',
  component: AndesSplitter,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({ imports: [AndesSplitter, AndesSplitterPanel] }),
  ],
  parameters: { layout: 'padded' },
  argTypes: {
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
    },
    lazy: { control: 'boolean' },
    step: { control: 'number' },
    stackBelow: { control: 'number' },
    storageKey: { control: 'text' },
  },
  args: { orientation: 'horizontal', lazy: false },
  render: (args) => ({
    props: args,
    template: `
      <div style="${frame}">
        <andes-splitter [orientation]="orientation" [lazy]="lazy">
          <andes-splitter-panel size="30%" min="140" max="60%">
            <div style="${pane}"><strong>Orders</strong><p style="${muted}">Drag the line, or focus it and use the arrow keys (Shift for bigger steps, Home and End for the limits). A double click puts the sizes back.</p></div>
          </andes-splitter-panel>
          <andes-splitter-panel min="200">
            <div style="${pane}"><strong>Order 10482</strong><p style="${muted}">Customer, lines, totals and the activity log live here.</p></div>
          </andes-splitter-panel>
        </andes-splitter>
      </div>`,
  }),
};

export default meta;
type Story = StoryObj<AndesSplitter>;
export const Default: Story = {};

/** Three panes with a fixed, a flexible and a percentage size; a vertical splitter; and splitters nested in each other. */
export const Layouts: Story = {
  render: () => ({
    template: `
      <div style="display: grid; gap: 1rem;">
        <div style="${frame}">
          <andes-splitter>
            <andes-splitter-panel size="200" min="80"><div style="${pane}">Filters (200px)</div></andes-splitter-panel>
            <andes-splitter-panel min="110"><div style="${pane}">Results (takes the rest)</div></andes-splitter-panel>
            <andes-splitter-panel size="25%" min="120"><div style="${pane}">Preview (25%)</div></andes-splitter-panel>
          </andes-splitter>
        </div>
        <div style="${frame}">
          <andes-splitter orientation="vertical">
            <andes-splitter-panel size="30%" min="60"><div style="${pane}">Vertical: top</div></andes-splitter-panel>
            <andes-splitter-panel min="60"><div style="${pane}">Vertical: bottom</div></andes-splitter-panel>
          </andes-splitter>
        </div>
        <div style="${frame} height: 360px;">
          <andes-splitter>
            <andes-splitter-panel size="220" min="140"><div style="${pane}"><strong>Explorer</strong></div></andes-splitter-panel>
            <andes-splitter-panel>
              <andes-splitter orientation="vertical">
                <andes-splitter-panel size="65%" min="80"><div style="${pane}"><strong>Editor</strong></div></andes-splitter-panel>
                <andes-splitter-panel min="60"><div style="${pane}"><strong>Console</strong></div></andes-splitter-panel>
              </andes-splitter>
            </andes-splitter-panel>
          </andes-splitter>
        </div>
      </div>`,
  }),
};

export const Lazy: Story = {
  args: { lazy: true },
  parameters: {
    docs: {
      description: {
        story:
          'Lazy mode keeps the panes still while dragging, shows a preview line, and applies the new size on release. Useful when the panes are expensive to re-render.',
      },
    },
  },
};

export const RightToLeft: Story = {
  render: () => ({
    template: `
      <div dir="rtl" style="${frame}">
        <andes-splitter>
          <andes-splitter-panel size="30%" min="140" collapsible><div style="${pane}">القائمة</div></andes-splitter-panel>
          <andes-splitter-panel><div style="${pane}">المحتوى - the arrow keys follow the reading direction.</div></andes-splitter-panel>
        </andes-splitter>
      </div>`,
  }),
};
