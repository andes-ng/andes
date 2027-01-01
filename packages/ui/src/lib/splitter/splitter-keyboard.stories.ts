import { signal } from '@angular/core';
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
  title: 'Layout/Splitter/Features/Keyboard',
  component: AndesSplitter,
  decorators: [
    moduleMetadata({ imports: [AndesSplitter, AndesSplitterPanel] }),
  ],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesSplitter>;

/** `step` sets how far an arrow key moves a handle; Shift moves it five steps. */
export const Step: Story = {
  render: () => ({
    props: { sizes: signal<number[] | undefined>(undefined) },
    template: `
      <div style="${frame}">
        <andes-splitter step="40" [(sizes)]="sizes">
          <andes-splitter-panel size="40%" min="120"><div style="${pane}"><strong>Step of 40px</strong><p style="${muted}">Focus the line. Arrows move 40px, Shift and an arrow move 200px, Home and End go to the limits, Enter folds a collapsible pane.</p></div></andes-splitter-panel>
          <andes-splitter-panel min="120"><div style="${pane}">Second pane</div></andes-splitter-panel>
        </andes-splitter>
      </div>
      <p style="${pane}">Sizes: {{ sizes()?.join(' / ') }} px</p>`,
  }),
};
