import { signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePlay, lucideRotateCcw } from '@ng-icons/lucide';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { NESTED_TREEITEM_A11Y } from '../../testing/a11y-nested-treeitem';
import {
  SPLITTER_BAR as bar,
  SPLITTER_FRAME as frame,
  SPLITTER_PANE as pane,
} from '../../testing/splitter-story-kit';
import { AndesButton } from '../button';
import { AndesTextarea } from '../textarea';
import { AndesTree, type AndesTreeNode } from '../tree';
import { AndesSplitter } from './splitter';
import { AndesSplitterPanel } from './splitter-panel';

const project: AndesTreeNode[] = [
  {
    key: 'src',
    title: 'src',
    children: [
      { key: 'main', title: 'main.ts' },
      { key: 'orders', title: 'orders.ts' },
    ],
  },
  { key: 'readme', title: 'readme.md' },
];

const source = `export function total(lines: number[]): number {
  return lines.reduce((sum, line) => sum + line, 0);
}`;

const meta: Meta<AndesSplitter> = {
  title: 'Layout/Splitter/Examples/Code editor',
  component: AndesSplitter,
  decorators: [
    moduleMetadata({
      imports: [
        AndesButton,
        AndesSplitter,
        AndesSplitterPanel,
        AndesTextarea,
        AndesTree,
        NgIcon,
      ],
      providers: [provideIcons({ lucidePlay, lucideRotateCcw })],
    }),
  ],
  parameters: { layout: 'padded', a11y: NESTED_TREEITEM_A11Y },
};

export default meta;
type Story = StoryObj<AndesSplitter>;

/** A file tree, an editor and a console: two splitters nested, with a collapsible sidebar. */
export const CodeEditor: Story = {
  render: () => ({
    props: {
      project,
      source,
      output: signal('Ready.'),
    },
    template: `
      <div style="${frame} height: 460px;">
        <andes-splitter>
          <andes-splitter-panel size="200" min="140" max="40%" collapsible>
            <div style="${pane}">
              <andes-tree aria-label="Project files" [nodes]="project" [expandedKeys]="['src']" [selectedKeys]="['orders']" />
            </div>
          </andes-splitter-panel>
          <andes-splitter-panel min="240">
            <andes-splitter orientation="vertical">
              <andes-splitter-panel size="68%" min="120">
                <div style="${bar}">
                  <andes-button size="sm" (click)="output.set('Build finished in 1.2 s.')"><ng-icon name="lucidePlay" />Run</andes-button>
                  <andes-button size="sm" variant="ghost" (click)="output.set('Ready.')"><ng-icon name="lucideRotateCcw" />Clear output</andes-button>
                </div>
                <div style="${pane}">
                  <andes-textarea aria-label="orders.ts" [rows]="8" [value]="source" />
                </div>
              </andes-splitter-panel>
              <andes-splitter-panel min="64" collapsible>
                <div style="${pane}" role="status"><code>{{ output() }}</code></div>
              </andes-splitter-panel>
            </andes-splitter>
          </andes-splitter-panel>
        </andes-splitter>
      </div>`,
  }),
};
