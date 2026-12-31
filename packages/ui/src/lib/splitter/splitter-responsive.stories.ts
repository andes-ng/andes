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
  title: 'Layout/Splitter/Examples/Responsive',
  component: AndesSplitter,
  decorators: [
    moduleMetadata({ imports: [AndesSplitter, AndesSplitterPanel] }),
  ],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesSplitter>;

/** `stackBelow` stacks the panes while the splitter is narrower than that, whatever the window measures. */
export const Responsive: Story = {
  render: () => ({
    template: `
      <div style="${frame} height: 420px; resize: horizontal; max-width: 100%;">
        <andes-splitter stackBelow="560">
          <andes-splitter-panel size="35%" min="80"><div style="${pane}"><strong>Customers</strong><p style="${muted}">Drag the corner of the box: under 560px the panes stack.</p></div></andes-splitter-panel>
          <andes-splitter-panel min="80"><div style="${pane}"><strong>Customer detail</strong></div></andes-splitter-panel>
        </andes-splitter>
      </div>`,
  }),
};
