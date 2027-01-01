import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideChartColumn,
  lucideHouse,
  lucidePackage,
  lucideSettings,
  lucideShoppingCart,
  lucideUsers,
} from '@ng-icons/lucide';
import { moduleMetadata, type Decorator } from '@storybook/angular-vite';

import { AndesAvatar, AndesAvatarFallback } from '../lib/avatar';
import { AndesButton } from '../lib/button';
import { AndesCard, AndesCardContent } from '../lib/card';
import { AndesInput } from '../lib/input';
import { AndesKbd } from '../lib/kbd';
import {
  AndesLayout,
  AndesLayoutContent,
  AndesLayoutFooter,
  AndesLayoutHeader,
  AndesLayoutSider,
  AndesSidebar,
  AndesSidebarContent,
  AndesSidebarFooter,
  AndesSidebarGroup,
  AndesSidebarGroupLabel,
  AndesSidebarHeader,
  AndesSidebarInset,
  AndesSidebarMenu,
  AndesSidebarMenuBadge,
  AndesSidebarMenuButton,
  AndesSidebarMenuItem,
  AndesSidebarMenuSub,
  AndesSidebarProvider,
  AndesSidebarSeparator,
  AndesSidebarTrigger,
} from '../lib/layout';
import {
  AndesTable,
  AndesTableBody,
  AndesTableCaption,
  AndesTableCell,
  AndesTableHead,
  AndesTableHeader,
  AndesTableRow,
} from '../lib/table';
import { AndesText } from '../lib/typography';

/*
 * What the Layout and Sidebar stories share: the imports, the icons, the framed stage each
 * example sits in, the navigation most examples draw and their styles. Internal to the stories:
 * excluded from the library build in `tsconfig.lib.json`.
 */

export const withLayoutKit: Decorator = moduleMetadata({
  imports: [
    AndesAvatar,
    AndesAvatarFallback,
    AndesButton,
    AndesCard,
    AndesCardContent,
    AndesInput,
    AndesKbd,
    AndesLayout,
    AndesLayoutContent,
    AndesLayoutFooter,
    AndesLayoutHeader,
    AndesLayoutSider,
    AndesSidebar,
    AndesSidebarContent,
    AndesSidebarFooter,
    AndesSidebarGroup,
    AndesSidebarGroupLabel,
    AndesSidebarHeader,
    AndesSidebarInset,
    AndesSidebarMenu,
    AndesSidebarMenuBadge,
    AndesSidebarMenuButton,
    AndesSidebarMenuItem,
    AndesSidebarMenuSub,
    AndesSidebarProvider,
    AndesSidebarSeparator,
    AndesSidebarTrigger,
    AndesTable,
    AndesTableBody,
    AndesTableCaption,
    AndesTableCell,
    AndesTableHead,
    AndesTableHeader,
    AndesTableRow,
    AndesText,
    NgIcon,
  ],
  providers: [
    provideIcons({
      lucideChartColumn,
      lucideHouse,
      lucidePackage,
      lucideSettings,
      lucideShoppingCart,
      lucideUsers,
    }),
  ],
});

/**
 * The description above the example, left out where the story fills the viewport: a fixed bar or
 * sidebar would cover it. Written left to right, as it is English in the right-to-left stories.
 */
export const withDescription: Decorator = (story, context) => {
  const rendered = story();
  const description = context.parameters['docs']?.description?.story;
  return description && !context.parameters['fillsViewport']
    ? {
        ...rendered,
        template: `<div dir="ltr" style="max-width: 40rem; margin-inline: auto; padding-block-end: var(--andes-space-5); text-align: center;"><andes-text type="secondary">${description}</andes-text></div>${rendered.template}`,
      }
    : rendered;
};

const icon = (name: string, slot = '') =>
  `<ng-icon ${slot}name="${name}" size="16" />`;

export const LAYOUT_STYLES = `
  .frame { display: flex; height: 22rem; border: 1px solid var(--andes-color-border); border-radius: var(--andes-radius-lg); overflow: hidden; }
  .frame--scroll { display: block; overflow: auto; }
  .stack { display: grid; gap: 1rem; }
  .pad { padding: 1rem; }
  .tall { height: 60rem; }
  .title { font-weight: 600; }
  .after-tab { padding-inline-start: 2rem; }
  .nav { display: flex; flex-direction: column; gap: 2px; padding: 0.5rem; }
  andes-layout-sider[data-collapsed] .label { display: none; }
  .stage { height: 30rem; border: 1px solid var(--andes-color-border); border-radius: var(--andes-radius-lg); overflow: hidden; }
  .stage--short { height: 20rem; }
  .brand { display: flex; align-items: center; gap: 0.5rem; height: 2rem; padding: 0 0.25rem; overflow: hidden; white-space: nowrap; font-weight: 600; }
  .bar { display: flex; align-items: center; gap: 0.5rem; height: 3rem; padding: 0 0.75rem; border-bottom: 1px solid var(--andes-color-border); flex: none; }
  .grow { flex: 1; }
  .who { display: flex; align-items: center; gap: 0.5rem; overflow: hidden; white-space: nowrap; }
  .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); gap: 1rem; margin-block-end: 1rem; }
  .value { display: block; font-size: 1.5rem; line-height: 2rem; font-weight: 600; }
`;

/** A row of example entries for a plain sider; `label` tells two navigations apart. */
export function siderNav(label = 'Sections'): string {
  const entry = (name: string, text: string, current = false) =>
    `<andes-button fullWidth href="#${text.toLowerCase()}" variant="${current ? 'secondary' : 'ghost'}"${current ? ' aria-current="page"' : ''} aria-label="${text}">${icon(name, 'slot="icon-start" ')}<span class="label">${text}</span></andes-button>`;
  return `
    <nav class="nav" aria-label="${label}">
      ${entry('lucideHouse', 'Dashboard', true)}
      ${entry('lucidePackage', 'Orders')}
      ${entry('lucideChartColumn', 'Reports')}
      ${entry('lucideSettings', 'Settings')}
    </nav>`;
}

/** A menu entry; `attrs` goes on the button. */
export function entry(
  iconName: string,
  text: string,
  attrs = '',
  after = '',
): string {
  return `<andes-sidebar-menu-item><andes-sidebar-menu-button tooltip="${text}" ${attrs}>${icon(iconName)}<span>${text}</span>${after}</andes-sidebar-menu-button></andes-sidebar-menu-item>`;
}

const brand = `
  <andes-sidebar-header>
    <div class="brand"><andes-avatar size="sm" shape="square"><andes-avatar-fallback>A</andes-avatar-fallback></andes-avatar><span>Acme ERP</span></div>
  </andes-sidebar-header>`;

/** The sidebar content most examples start from: two groups, a badge and a submenu. */
export const MENU = `${brand}
  <andes-sidebar-content>
    <andes-sidebar-group>
      <andes-sidebar-group-label>Platform</andes-sidebar-group-label>
      <andes-sidebar-menu>
        ${entry('lucideHouse', 'Dashboard', 'href="#dashboard" [active]="true"')}
        ${entry('lucideShoppingCart', 'Orders', 'href="#orders"', '<andes-sidebar-menu-badge>12</andes-sidebar-menu-badge>')}
        ${entry('lucidePackage', 'Inventory', 'href="#inventory"')}
      </andes-sidebar-menu>
    </andes-sidebar-group>
    <andes-sidebar-group>
      <andes-sidebar-group-label>Insights</andes-sidebar-group-label>
      <andes-sidebar-menu>
        ${entry('lucideChartColumn', 'Reports', 'href="#reports"')}
        ${entry('lucideUsers', 'Customers', 'href="#customers"')}
      </andes-sidebar-menu>
    </andes-sidebar-group>
  </andes-sidebar-content>
  <andes-sidebar-separator />
  <andes-sidebar-footer>
    <andes-sidebar-menu>
      ${entry('lucideSettings', 'Settings')}
    </andes-sidebar-menu>
  </andes-sidebar-footer>`;

export const PAGE = `
  <div class="bar"><andes-sidebar-trigger /><andes-text strong>Dashboard</andes-text></div>
  <div class="pad">Press <andes-kbd shortcut="Mod+B" /> or use the button to toggle the sidebar.</div>`;

/** A contained app shell: sidebar and page inside a framed box. */
export function shell(
  sidebar: string,
  options: {
    provider?: string;
    menu?: string;
    page?: string;
    frame?: string;
  } = {},
): string {
  return `
    <div class="${options.frame ?? 'stage'}">
      <andes-sidebar-provider contained ${options.provider ?? ''}>
        <andes-sidebar ${sidebar}>${options.menu ?? MENU}</andes-sidebar>
        <andes-sidebar-inset>${options.page ?? PAGE}</andes-sidebar-inset>
      </andes-sidebar-provider>
    </div>`;
}
