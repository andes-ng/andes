import { signal } from '@angular/core';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { NESTED_TREEITEM_A11Y } from '../../testing/a11y-nested-treeitem';
import {
  SPLITTER_FRAME as frame,
  SPLITTER_MUTED as muted,
  SPLITTER_PANE as pane,
} from '../../testing/splitter-story-kit';
import { AndesInput } from '../input';
import { AndesTree, type AndesTreeKey, type AndesTreeNode } from '../tree';
import { AndesSplitter } from './splitter';
import { AndesSplitterPanel } from './splitter-panel';

const folders: AndesTreeNode[] = [
  {
    key: 'reports',
    title: 'reports',
    children: [
      { key: 'sales-2026', title: 'sales-2026.xlsx' },
      { key: 'sales-2025', title: 'sales-2025.xlsx' },
    ],
  },
  {
    key: 'invoices',
    title: 'invoices',
    children: [
      { key: 'inv-231', title: 'F001-000231.pdf' },
      { key: 'inv-232', title: 'F001-000232.pdf' },
    ],
  },
  { key: 'notes', title: 'notes.txt' },
];

const meta: Meta<AndesSplitter> = {
  title: 'Layout/Splitter/Examples/File explorer',
  component: AndesSplitter,
  decorators: [
    moduleMetadata({
      imports: [AndesInput, AndesSplitter, AndesSplitterPanel, AndesTree],
    }),
  ],
  parameters: { layout: 'padded', a11y: NESTED_TREEITEM_A11Y },
};

export default meta;
type Story = StoryObj<AndesSplitter>;

/** A filterable folder tree beside the preview of the selected file; the tree remembers its width. */
export const FileExplorer: Story = {
  render: () => ({
    props: {
      folders,
      filter: signal(''),
      selected: signal<AndesTreeKey[]>(['sales-2026']),
    },
    template: `
      <div style="${frame} height: 420px;">
        <andes-splitter storageKey="storybook-file-explorer">
          <andes-splitter-panel size="240" min="180" max="50%" collapsible [snap]="[240]">
            <div style="${pane}">
              <andes-input aria-label="Filter files" placeholder="Filter files" clearable [(value)]="filter" />
              <andes-tree aria-label="Files" directory [nodes]="folders" [filter]="filter()" [expandedKeys]="['reports']" [(selectedKeys)]="selected" />
            </div>
          </andes-splitter-panel>
          <andes-splitter-panel min="200">
            <div style="${pane}">
              <strong>{{ selected()[0] ?? 'Nothing selected' }}</strong>
              <p style="${muted}">The preview of the selected file goes here.</p>
            </div>
          </andes-splitter-panel>
        </andes-splitter>
      </div>`,
  }),
};
