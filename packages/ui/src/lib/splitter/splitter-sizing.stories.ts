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
  title: 'Layout/Splitter/Features/Sizing',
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

/** `min` and `max` (pixels or percentages) bound a pane, and `[resizable]="false"` pins one so its handle cannot be dragged. */
export const Limits: Story = {
  render: () => ({
    template: `
      <div style="display: grid; gap: 1rem;">
        <div style="${frame}">
          <andes-splitter>
            <andes-splitter-panel size="50%" min="25%" max="75%"><div style="${pane}">Between 25% and 75%</div></andes-splitter-panel>
            <andes-splitter-panel><div style="${pane}">Takes whatever is left</div></andes-splitter-panel>
          </andes-splitter>
        </div>
        <div style="${frame}">
          <andes-splitter>
            <andes-splitter-panel size="180" [resizable]="false"><div style="${pane}">Fixed rail - its handle cannot be dragged.</div></andes-splitter-panel>
            <andes-splitter-panel><div style="${pane}">Flexible area</div></andes-splitter-panel>
          </andes-splitter>
        </div>
      </div>`,
  }),
};

/** A drag that comes within 10px of a `snap` size is held on it; the keyboard stays exact. */
export const SnapSizes: Story = {
  render: () => ({
    props: { sizes: signal<number[] | undefined>(undefined) },
    template: `
      <div style="${frame}">
        <andes-splitter [(sizes)]="sizes">
          <andes-splitter-panel size="30%" min="120" [snap]="[200, '50%']"><div style="${pane}"><strong>List</strong><p style="${muted}">Drag towards 200px or the middle: the line holds there.</p></div></andes-splitter-panel>
          <andes-splitter-panel min="120"><div style="${pane}">Detail</div></andes-splitter-panel>
        </andes-splitter>
      </div>
      <p style="${pane}">Sizes: {{ sizes()?.join(' / ') }} px</p>`,
  }),
};

/** A double click on a handle puts every pane back to the size it declares. */
export const DoubleClickToRestore: Story = {
  render: () => ({
    props: { log: signal('Drag the line, then double click it.') },
    template: `
      <div style="${frame}">
        <andes-splitter (resizeEnd)="log.set('Sizes: ' + $event.sizes[0].toFixed(0) + ' / ' + $event.sizes[1].toFixed(0) + ' px')">
          <andes-splitter-panel size="30%" min="120"><div style="${pane}">Declared at 30%</div></andes-splitter-panel>
          <andes-splitter-panel min="120"><div style="${pane}">Takes the rest</div></andes-splitter-panel>
        </andes-splitter>
      </div>
      <p style="${pane}">{{ log() }}</p>`,
  }),
};

export const ControlledSizes: Story = {
  render: () => ({
    props: { sizes: signal<number[] | undefined>(undefined), log: signal('') },
    template: `
      <div style="${frame}">
        <andes-splitter [(sizes)]="sizes" (resizeEnd)="log.set('Released at ' + $event.sizes.map(s => s.toFixed(0)).join(' / ') + ' px')">
          <andes-splitter-panel size="40%" min="120"><div style="${pane}">A</div></andes-splitter-panel>
          <andes-splitter-panel min="120"><div style="${pane}">B</div></andes-splitter-panel>
        </andes-splitter>
      </div>
      <p style="${pane}">Sizes: {{ sizes()?.join(' / ') }} px. {{ log() }}</p>
      <andes-button size="sm" variant="outline" style="margin-inline-start:16px" (click)="sizes.set([200, 400])">Set 200 / 400</andes-button>`,
  }),
};

export const Persisted: Story = {
  render: () => ({
    template: `
      <div style="${frame}">
        <andes-splitter storageKey="storybook-orders-layout">
          <andes-splitter-panel size="35%" min="140" collapsible><div style="${pane}">Resize or collapse me, then reload the page: the layout is restored from <code>storageKey</code>.</div></andes-splitter-panel>
          <andes-splitter-panel><div style="${pane}">Detail</div></andes-splitter-panel>
        </andes-splitter>
      </div>`,
  }),
};
