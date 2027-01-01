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
import { AndesButton } from '../button';
import { AndesSplitter } from './splitter';
import { AndesSplitterPanel } from './splitter-panel';

const meta: Meta<AndesSplitter> = {
  title: 'Layout/Splitter/Features/Collapsing',
  component: AndesSplitter,
  decorators: [
    moduleMetadata({
      imports: [AndesButton, AndesSplitter, AndesSplitterPanel],
    }),
  ],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesSplitter>;

/** A pane that collapses to nothing (with `[(collapsed)]` driven from outside), one that collapses to a narrow rail, and collapsible panes on both sides. */
export const Collapsible: Story = {
  render: () => ({
    props: { collapsed: signal(false) },
    template: `
      <div style="display: grid; gap: 1rem;">
        <div style="${frame}">
          <andes-splitter>
            <andes-splitter-panel size="240" min="160" collapsible [collapsedSize]="0" [(collapsed)]="collapsed">
              <div style="${pane}"><strong>Navigation</strong><p style="${muted}">Use the button on the handle, or press Enter while it is focused.</p></div>
            </andes-splitter-panel>
            <andes-splitter-panel><div style="${pane}">Main content</div></andes-splitter-panel>
          </andes-splitter>
        </div>
        <p style="${pane} margin: 0;">Navigation is {{ collapsed() ? 'collapsed' : 'open' }}.</p>
        <div style="${frame}">
          <andes-splitter>
            <andes-splitter-panel size="220" min="160" collapsible [collapsedSize]="48" [collapsed]="true">
              <div style="${pane} white-space: nowrap;">Workspaces</div>
            </andes-splitter-panel>
            <andes-splitter-panel><div style="${pane}">A collapsed pane can keep a narrow rail.</div></andes-splitter-panel>
          </andes-splitter>
        </div>
        <div style="${frame}">
          <andes-splitter>
            <andes-splitter-panel size="22%" min="120" collapsible><div style="${pane}">Left</div></andes-splitter-panel>
            <andes-splitter-panel><div style="${pane}">Centre</div></andes-splitter-panel>
            <andes-splitter-panel size="22%" min="120" collapsible><div style="${pane}">Right</div></andes-splitter-panel>
          </andes-splitter>
        </div>
      </div>`,
  }),
};

/** A pane slides when it folds from its handle button or from code. Dragging and the keyboard never animate, and reduced motion turns it off. */
export const Motion: Story = {
  render: () => ({
    props: { collapsed: signal(false) },
    template: `
      <andes-button size="sm" variant="outline" (click)="collapsed.set(!collapsed())">Toggle the sidebar</andes-button>
      <div style="${frame} margin-top: 12px;">
        <andes-splitter>
          <andes-splitter-panel size="240" min="160" collapsible [(collapsed)]="collapsed"><div style="${pane} white-space: nowrap;">Sidebar</div></andes-splitter-panel>
          <andes-splitter-panel><div style="${pane}">Content</div></andes-splitter-panel>
        </andes-splitter>
      </div>`,
  }),
};
