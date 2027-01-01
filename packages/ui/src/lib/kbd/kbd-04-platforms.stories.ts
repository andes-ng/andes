import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  AndesTable,
  AndesTableBody,
  AndesTableCell,
  AndesTableHead,
  AndesTableHeader,
  AndesTableRow,
} from '../table';
import { AndesKbd } from './kbd';

const meta: Meta<AndesKbd> = {
  title: 'General/Kbd/Platforms',
  component: AndesKbd,
  tags: ['autodocs'],
};

export default meta;

type Story = StoryObj<AndesKbd>;

export const PerPlatform: Story = {
  render: () => ({
    template: `
      <div style="display: grid; grid-template-columns: auto auto; gap: 0.75rem 2rem; align-items: center; font-size: 0.875rem; line-height: 1.375rem;">
        <span>Mac</span><andes-kbd shortcut="Mod+Shift+P" platform="mac" />
        <span>Windows</span><andes-kbd shortcut="Mod+Shift+P" platform="windows" />
        <span>Linux</span><andes-kbd shortcut="Meta+Alt+T" platform="linux" />
      </div>
    `,
  }),
};

/** The same combinations on the three platforms, then as the current browser reads them. */
export const CommonShortcuts: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [
        AndesKbd,
        AndesTable,
        AndesTableBody,
        AndesTableCell,
        AndesTableHead,
        AndesTableHeader,
        AndesTableRow,
      ],
    },
    props: {
      platforms: ['mac', 'windows', 'linux', 'auto'],
      rows: [
        { label: 'Save', shortcut: 'Mod+S' },
        { label: 'Redo', shortcut: 'Mod+Shift+Z' },
        { label: 'New terminal', shortcut: 'Meta+Enter' },
        { label: 'Rename', shortcut: 'Alt+R' },
      ],
    },
    template: `
      <andes-table style="display: block; max-width: calc(100vw - 2rem);">
        <thead andesTableHeader>
          <tr andesTableRow>
            <th andesTableHead>Action</th>
            @for (platform of platforms; track platform) { <th andesTableHead>{{ platform }}</th> }
          </tr>
        </thead>
        <tbody andesTableBody>
          @for (row of rows; track row.label) {
            <tr andesTableRow>
              <td andesTableCell>{{ row.label }}</td>
              @for (platform of platforms; track platform) {
                <td andesTableCell><andes-kbd [shortcut]="row.shortcut" [platform]="platform" /></td>
              }
            </tr>
          }
        </tbody>
      </andes-table>
    `,
  }),
};
