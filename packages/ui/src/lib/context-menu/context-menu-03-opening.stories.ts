import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor, within } from 'storybook/test';

import { AndesButton } from '../button';
import { AndesDropdownMenuItem } from '../dropdown-menu';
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
  title: 'Navigation/Context Menu/Opening',
  component: AndesContextMenu,
};

export default meta;

type Story = StoryObj<AndesContextMenu>;

/**
 * Where the native menu stays. A disabled menu (`[disabled]`) leaves the browser's own menu
 * in its area; with an enabled menu shared by two areas, `[andesContextMenuDisabled]` turns
 * the custom menu off for just one of them.
 */
export const Disabled: Story = {
  render: () => ({
    moduleMetadata: { imports: CORE_IMPORTS },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <andes-context-menu [disabled]="true">
          <div
            andesContextMenuTrigger
            tabindex="0"
            role="region"
            aria-label="Disabled menu. The browser menu is used here."
            style="${AREA_STYLE}"
          >
            Disabled: right-click shows the browser's own menu
          </div>
          <andes-dropdown-menu-item key="copy">Copy</andes-dropdown-menu-item>
        </andes-context-menu>
        <andes-context-menu #menu="andesContextMenu">
          <andes-dropdown-menu-item key="open">Open</andes-dropdown-menu-item>
          <andes-dropdown-menu-item key="rename">Rename</andes-dropdown-menu-item>
        </andes-context-menu>
        <div style="display: flex; flex-wrap: wrap; gap: 1rem; max-width: calc(100vw - 2rem);">
          <div
            [andesContextMenuTrigger]="menu"
            tabindex="0"
            role="region"
            aria-label="Enabled area"
            style="${AREA_STYLE} width: 12rem;"
          >
            Custom menu here
          </div>
          <div
            [andesContextMenuTrigger]="menu"
            [andesContextMenuDisabled]="true"
            tabindex="0"
            role="region"
            aria-label="Disabled area"
            style="${AREA_STYLE} width: 12rem;"
          >
            Browser menu here
          </div>
        </div>
      </div>
    `,
  }),
};

/** `openAt(x, y)` and `close()` for opening the menu from code, for example from a toolbar button. */
export const ImperativeOpen: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [
        AndesButton,
        AndesContextMenu,
        AndesDropdownMenuItem,
        AndesDropdownMenuSeparator,
      ],
    },
    props: { log: 'Closed' },
    template: `
      <andes-context-menu
        #menu="andesContextMenu"
        (openStateChange)="log = ($event.open ? 'Opened' : 'Closed') + ' (' + $event.source + ')'"
      >
        <andes-dropdown-menu-item key="one">First action</andes-dropdown-menu-item>
        <andes-dropdown-menu-item key="two">Second action</andes-dropdown-menu-item>
        <andes-dropdown-menu-separator />
        <andes-dropdown-menu-item key="three" variant="destructive">Danger</andes-dropdown-menu-item>
      </andes-context-menu>
      <div style="display: flex; gap: 0.5rem;">
        <andes-button variant="outline" (click)="menu.openAt(200, 120)">Open at 200, 120</andes-button>
        <andes-button variant="outline" (click)="menu.close()">Close</andes-button>
      </div>
      <p style="${OUTPUT_STYLE}" aria-live="polite">{{ log }}</p>
    `,
  }),
};

/** The panel keeps itself inside the viewport: drag the divider to the bottom-right and right-click there. */
export const NearViewportEdges: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    moduleMetadata: { imports: CORE_IMPORTS },
    template: `
      <andes-context-menu>
        <div
          andesContextMenuTrigger
          tabindex="0"
          role="region"
          aria-label="Full-page area. Right-click near an edge."
          style="${AREA_STYLE} width: 100vw; height: 100vh; border-radius: 0; border-style: dotted;"
        >
          Right-click near any edge or corner: the menu flips and shifts to stay on screen
        </div>
        <andes-dropdown-menu-item key="a">Reply</andes-dropdown-menu-item>
        <andes-dropdown-menu-item key="b">Forward</andes-dropdown-menu-item>
        <andes-dropdown-menu-item key="c">Archive</andes-dropdown-menu-item>
        <andes-dropdown-menu-item key="d">Mark as unread</andes-dropdown-menu-item>
        <andes-dropdown-menu-separator />
        <andes-dropdown-menu-item key="e" variant="destructive">Delete</andes-dropdown-menu-item>
      </andes-context-menu>
    `,
  }),
};

/** Right to left: the menu reads from the right and its submenu opens to the left. */
export const Rtl: Story = {
  parameters: { layout: 'centered' },
  render: () => ({
    moduleMetadata: {
      imports: [
        ...CORE_IMPORTS,
        AndesDropdownMenuSub,
        AndesDropdownMenuSubTrigger,
        AndesDropdownMenuSubContent,
      ],
    },
    template: `
      <div dir="rtl">
        <andes-context-menu>
          <div
            andesContextMenuTrigger
            tabindex="0"
            role="region"
            aria-label="منطقة. انقر بزر الفأرة الأيمن."
            style="${AREA_STYLE}"
          >
            انقر بزر الفأرة الأيمن هنا
          </div>
          <andes-dropdown-menu-item key="open">فتح</andes-dropdown-menu-item>
          <andes-dropdown-menu-sub key="share">
            <andes-dropdown-menu-sub-trigger>مشاركة</andes-dropdown-menu-sub-trigger>
            <andes-dropdown-menu-sub-content>
              <andes-dropdown-menu-item key="mail">بريد</andes-dropdown-menu-item>
              <andes-dropdown-menu-item key="link">رابط</andes-dropdown-menu-item>
            </andes-dropdown-menu-sub-content>
          </andes-dropdown-menu-sub>
          <andes-dropdown-menu-separator />
          <andes-dropdown-menu-item key="delete" variant="destructive">حذف</andes-dropdown-menu-item>
        </andes-context-menu>
      </div>
    `,
  }),
};

/** Run by the story tests only, so the story above opens untouched. */
export const RtlBehavior: Story = {
  ...Rtl,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('region').focus();
    await userEvent.keyboard('{Shift>}{F10}{/Shift}');

    const page = within(document.body);
    const menu = await page.findByRole('menu');
    await expect(getComputedStyle(menu).direction).toBe('rtl');

    page.getByRole('menuitem', { name: 'مشاركة' }).focus();
    await userEvent.keyboard('{ArrowLeft}');
    await waitFor(async () => {
      const menus = page.getAllByRole('menu');
      await expect(menus).toHaveLength(2);
      const [parent, sub] = menus as [HTMLElement, HTMLElement];
      await expect(getComputedStyle(sub).direction).toBe('rtl');
      await expect(sub.getBoundingClientRect().right).toBeLessThanOrEqual(
        parent.getBoundingClientRect().left + 8,
      );
    });
    await userEvent.keyboard('{ArrowRight}{Escape}');
  },
};
