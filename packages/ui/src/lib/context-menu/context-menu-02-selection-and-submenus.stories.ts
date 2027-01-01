import type { Meta, StoryObj } from '@storybook/angular-vite';

import { AndesDropdownMenuCheckboxItem } from '../dropdown-menu';
import { AndesDropdownMenuItem } from '../dropdown-menu';
import { AndesDropdownMenuLabel } from '../dropdown-menu';
import { AndesDropdownMenuRadioGroup } from '../dropdown-menu';
import { AndesDropdownMenuRadioItem } from '../dropdown-menu';
import { AndesDropdownMenuSeparator } from '../dropdown-menu';
import { AndesDropdownMenuSub } from '../dropdown-menu';
import { AndesDropdownMenuSubContent } from '../dropdown-menu';
import { AndesDropdownMenuSubTrigger } from '../dropdown-menu';
import { AREA_STYLE, OUTPUT_STYLE } from '../../testing/context-menu-story-kit';
import { AndesContextMenu } from './context-menu';
import { AndesContextMenuTrigger } from './context-menu-trigger';

const CORE_IMPORTS = [
  AndesContextMenu,
  AndesContextMenuTrigger,
  AndesDropdownMenuItem,
  AndesDropdownMenuSeparator,
];

const meta: Meta<AndesContextMenu> = {
  title: 'Navigation/Context Menu/Selection and submenus',
  component: AndesContextMenu,
};

export default meta;

type Story = StoryObj<AndesContextMenu>;

export const CheckboxAndRadioItems: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [
        ...CORE_IMPORTS,
        AndesDropdownMenuCheckboxItem,
        AndesDropdownMenuLabel,
        AndesDropdownMenuRadioGroup,
        AndesDropdownMenuRadioItem,
      ],
    },
    props: { grid: true, rulers: false, zoom: '100' },
    template: `
      <andes-context-menu>
        <div
          andesContextMenuTrigger
          tabindex="0"
          role="region"
          aria-label="Canvas view options. Right-click for options."
          style="${AREA_STYLE}"
        >
          Right-click to change the view
        </div>
        <andes-dropdown-menu-label>Show</andes-dropdown-menu-label>
        <andes-dropdown-menu-checkbox-item [(checked)]="grid">
          Grid
        </andes-dropdown-menu-checkbox-item>
        <andes-dropdown-menu-checkbox-item [(checked)]="rulers">
          Rulers
        </andes-dropdown-menu-checkbox-item>
        <andes-dropdown-menu-separator />
        <andes-dropdown-menu-radio-group [(value)]="zoom">
          <andes-dropdown-menu-label>Zoom</andes-dropdown-menu-label>
          <andes-dropdown-menu-radio-item value="50">50%</andes-dropdown-menu-radio-item>
          <andes-dropdown-menu-radio-item value="100">100%</andes-dropdown-menu-radio-item>
          <andes-dropdown-menu-radio-item value="200">200%</andes-dropdown-menu-radio-item>
        </andes-dropdown-menu-radio-group>
      </andes-context-menu>
      <p style="${OUTPUT_STYLE}" aria-live="polite">
        Grid {{ grid ? 'on' : 'off' }}, rulers {{ rulers ? 'on' : 'off' }}, zoom {{ zoom }}%
      </p>
    `,
  }),
};

export const Submenus: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [
        ...CORE_IMPORTS,
        AndesDropdownMenuSub,
        AndesDropdownMenuSubTrigger,
        AndesDropdownMenuSubContent,
      ],
    },
    props: { last: 'Nothing chosen yet' },
    template: `
      <andes-context-menu (itemClick)="last = $event.keyPath.join(' / ')">
        <div
          andesContextMenuTrigger
          tabindex="0"
          role="region"
          aria-label="Files. Right-click for actions."
          style="${AREA_STYLE}"
        >
          Right-click for nested actions
        </div>
        <andes-dropdown-menu-item key="open">Open</andes-dropdown-menu-item>
        <andes-dropdown-menu-sub key="share">
          <andes-dropdown-menu-sub-trigger>Share</andes-dropdown-menu-sub-trigger>
          <andes-dropdown-menu-sub-content>
            <andes-dropdown-menu-item key="email">Email link</andes-dropdown-menu-item>
            <andes-dropdown-menu-item key="copy-link">Copy link</andes-dropdown-menu-item>
            <andes-dropdown-menu-sub key="export">
              <andes-dropdown-menu-sub-trigger>Export as</andes-dropdown-menu-sub-trigger>
              <andes-dropdown-menu-sub-content>
                <andes-dropdown-menu-item key="pdf">PDF</andes-dropdown-menu-item>
                <andes-dropdown-menu-item key="csv">CSV</andes-dropdown-menu-item>
              </andes-dropdown-menu-sub-content>
            </andes-dropdown-menu-sub>
          </andes-dropdown-menu-sub-content>
        </andes-dropdown-menu-sub>
        <andes-dropdown-menu-separator />
        <andes-dropdown-menu-item key="delete" variant="destructive">Delete</andes-dropdown-menu-item>
      </andes-context-menu>
      <p style="${OUTPUT_STYLE}" aria-live="polite">{{ last }}</p>
    `,
  }),
};
