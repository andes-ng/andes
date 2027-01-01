import { signal } from '@angular/core';
import { type Meta, type StoryObj } from '@storybook/angular-vite';

import {
  LAYOUT_STYLES,
  entry,
  MENU,
  shell,
  withDescription,
  withLayoutKit,
} from '../../testing/layout-story-kit';
import { about } from '../../testing/result-story-kit';
import { AndesSidebar } from './sidebar';

const meta: Meta<AndesSidebar> = {
  title: 'Layout/Layout/Sidebar navigation',
  component: AndesSidebar,
  tags: ['autodocs'],
  decorators: [withDescription, withLayoutKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesSidebar>;

export const GroupsAndBadges: Story = {
  parameters: about(
    'Entries sit in labelled groups, a badge counts what waits and the active one marks the current page.',
  ),
  render: () => ({
    styles: [LAYOUT_STYLES],
    template: shell('collapsible="icon"', { menu: `${MENU}` }),
  }),
};

export const Submenu: Story = {
  parameters: about(
    'A button with the expanded model folds the submenu of its item, and pressed on the icon rail it opens the sidebar first.',
  ),
  render: () => {
    const orders = signal(true);
    return {
      styles: [LAYOUT_STYLES],
      props: { orders },
      template: shell('collapsible="icon"', {
        menu: `<andes-sidebar-content>
          <andes-sidebar-group>
            <andes-sidebar-group-label>Sales</andes-sidebar-group-label>
            <andes-sidebar-menu>
              <andes-sidebar-menu-item>
                <andes-sidebar-menu-button tooltip="Orders" [(expanded)]="orders"><ng-icon name="lucideShoppingCart" size="16" /><span>Orders</span></andes-sidebar-menu-button>
                <andes-sidebar-menu-sub>
                  <andes-sidebar-menu-item><andes-sidebar-menu-button href="#open" size="sm"><span>Open</span></andes-sidebar-menu-button></andes-sidebar-menu-item>
                  <andes-sidebar-menu-item><andes-sidebar-menu-button href="#shipped" size="sm"><span>Shipped</span></andes-sidebar-menu-button></andes-sidebar-menu-item>
                </andes-sidebar-menu-sub>
              </andes-sidebar-menu-item>
            </andes-sidebar-menu>
          </andes-sidebar-group>
        </andes-sidebar-content>`,
      }),
    };
  },
};

export const SizesAndStates: Story = {
  parameters: about(
    'Buttons come in three sizes, with an outline variant and a disabled state.',
  ),
  render: () => ({
    styles: [LAYOUT_STYLES],
    template: shell('collapsible="icon"', {
      menu: `<andes-sidebar-content>
          <andes-sidebar-group>
            <andes-sidebar-group-label>Projects</andes-sidebar-group-label>
            <andes-sidebar-menu>
              ${entry('lucideHouse', 'Small', 'size="sm"')}
              ${entry('lucidePackage', 'Medium')}
              ${entry('lucideUsers', 'Large', 'size="lg"')}
              ${entry('lucideChartColumn', 'Outline', 'variant="outline"')}
              ${entry('lucideSettings', 'Disabled', 'disabled')}
            </andes-sidebar-menu>
          </andes-sidebar-group>
        </andes-sidebar-content>`,
    }),
  }),
};

export const AppRouting: Story = {
  parameters: about(
    'In an app with a router, cancel the link in its click handler and navigate from code, keeping the real href.',
  ),
  render: () => {
    const page = signal('Dashboard');
    const go = (event: MouseEvent, next: string) => {
      // A modified click still opens the real address in a new tab.
      if (event.metaKey || event.ctrlKey || event.shiftKey) {
        return;
      }
      event.preventDefault();
      page.set(next);
    };
    return {
      styles: [LAYOUT_STYLES],
      props: { page, go },
      template: shell('collapsible="icon"', {
        menu: `<andes-sidebar-content>
          <andes-sidebar-group>
            <andes-sidebar-group-label>Pages</andes-sidebar-group-label>
            <andes-sidebar-menu>
              ${entry('lucideHouse', 'Dashboard', `href="#dashboard" [active]="page() === 'Dashboard'" (click)="go($event, 'Dashboard')"`)}
              ${entry('lucideShoppingCart', 'Orders', `href="#orders" [active]="page() === 'Orders'" (click)="go($event, 'Orders')"`)}
            </andes-sidebar-menu>
          </andes-sidebar-group>
        </andes-sidebar-content>`,
      }),
    };
  },
};
