import { signal } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideChartColumn,
  lucideHouse,
  lucidePackage,
  lucideSettings,
} from '@ng-icons/lucide';

import { AndesLayout } from './layout';
import { AndesLayoutContent } from './layout-content';
import { AndesLayoutFooter } from './layout-footer';
import { AndesLayoutHeader } from './layout-header';
import { AndesLayoutSider } from './layout-sider';

/** The demos' icons are lucide, at 16px, through `ng-icon` (each story registers them). */
const ICON = (name: string) => `<ng-icon name="${name}" size="16" />`;
const HOME = ICON('lucideHouse');
const BOX = ICON('lucidePackage');
const CHART = ICON('lucideChartColumn');
const GEAR = ICON('lucideSettings');

/** Each sider of a story names its region and its navigation: landmarks must be told apart. */
const nav = (label = 'Sections') => `
  <nav class="nav" aria-label="${label}">
    <a class="nav__item nav__item--active" href="#home">${HOME}<span class="label">Dashboard</span></a>
    <a class="nav__item" href="#orders">${BOX}<span class="label">Orders</span></a>
    <a class="nav__item" href="#reports">${CHART}<span class="label">Reports</span></a>
    <a class="nav__item" href="#settings">${GEAR}<span class="label">Settings</span></a>
  </nav>`;

const STYLES = `
  .frame { display: flex; height: 22rem; border: 1px solid var(--andes-color-border); border-radius: var(--andes-radius-lg); overflow: hidden; }
  .frame--scroll { overflow: auto; display: block; }
  .pad { padding: 1rem; }
  .title { font: 600 16px/24px var(--andes-font-family), sans-serif; }
  .nav { display: flex; flex-direction: column; gap: 2px; padding: 0.5rem; }
  .nav__item { display: flex; align-items: center; gap: 0.5rem; height: 2rem; padding: 0 0.5rem; border-radius: var(--andes-radius-md); color: inherit; text-decoration: none; white-space: nowrap; overflow: hidden; font: 14px/22px var(--andes-font-family), sans-serif; }
  .nav__item:hover { background: color-mix(in srgb, currentColor 8%, transparent); }
  .nav__item--active { font-weight: 500; background: color-mix(in srgb, currentColor 12%, transparent); }
  .nav__item:focus-visible { outline: 2px solid var(--andes-color-focus-ring); outline-offset: -2px; }
  .nav ng-icon { display: flex; flex: none; }
  andes-layout-sider[data-collapsed] .label { display: none; }
  andes-layout-sider[data-collapsed] .nav__item { justify-content: center; padding: 0; }
  .tall { height: 60rem; }
  .menu { display: inline-flex; align-items: center; justify-content: center; width: 1.5rem; height: 1.5rem; font-weight: 600; }
`;

const meta: Meta<AndesLayout> = {
  title: 'Layout/Layout/Classic',
  component: AndesLayout,
  subcomponents: {
    AndesLayoutHeader,
    AndesLayoutContent,
    AndesLayoutFooter,
    AndesLayoutSider,
  },
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      providers: [
        provideIcons({
          lucideChartColumn,
          lucideHouse,
          lucidePackage,
          lucideSettings,
        }),
      ],
      imports: [
        NgIcon,
        AndesLayoutHeader,
        AndesLayoutContent,
        AndesLayoutFooter,
        AndesLayoutSider,
      ],
    }),
  ],
  parameters: { layout: 'padded' },
  render: () => ({
    styles: [STYLES],
    template: `
      <div class="frame">
        <andes-layout>
          <andes-layout-header><span class="title">Acme ERP</span></andes-layout-header>
          <andes-layout-content class="pad">Content</andes-layout-content>
          <andes-layout-footer>Acme ERP ©2026</andes-layout-footer>
        </andes-layout>
      </div>`,
  }),
};

export default meta;

type Story = StoryObj<AndesLayout>;
/** Header, content and footer in a column. */
export const Basic: Story = {};

/** A sider makes the outer layout a row; the inner layout holds the header, content and footer. */
export const WithSider: Story = {
  render: () => ({
    styles: [STYLES],
    template: `
      <div class="frame">
        <andes-layout>
          <andes-layout-sider label="Main">${nav()}</andes-layout-sider>
          <andes-layout>
            <andes-layout-header><span class="title">Dashboard</span></andes-layout-header>
            <andes-layout-content class="pad">Content</andes-layout-content>
            <andes-layout-footer>Acme ERP ©2026</andes-layout-footer>
          </andes-layout>
        </andes-layout>
      </div>`,
  }),
};

/**
 * The built-in toggle collapses the sider to a 64px rail (the width animates for 200ms) and `collapsed` is two-way.
 * With a collapsed width of 0 the sider disappears and a tab at its edge brings it back. The toggle can be any
 * content passed as `trigger` - use non-interactive content, it sits inside the toggle button.
 */
export const Collapsible: Story = {
  render: () => {
    const collapsed = signal(false);
    const hidden = signal(true);
    return {
      styles: [STYLES],
      props: { collapsed, hidden },
      template: `
        <p style="margin:0 0 0.5rem;font:14px/22px var(--andes-font-family),sans-serif">collapsed = {{ collapsed() }}</p>
        <div class="frame">
          <andes-layout>
            <andes-layout-sider label="Main" collapsible [(collapsed)]="collapsed">${nav('Main sections')}</andes-layout-sider>
            <andes-layout>
              <andes-layout-header><span class="title">Dashboard</span></andes-layout-header>
              <andes-layout-content class="pad">Content</andes-layout-content>
            </andes-layout>
          </andes-layout>
        </div>
        <p style="margin:1rem 0 0.5rem;font:14px/22px var(--andes-font-family),sans-serif">Zero-width trigger</p>
        <div class="frame">
          <andes-layout>
            <andes-layout-sider label="Zero width" collapsible [collapsedWidth]="0" [(collapsed)]="hidden">${nav('Zero width sections')}</andes-layout-sider>
            <andes-layout>
              <andes-layout-header><span class="title">Dashboard</span></andes-layout-header>
              <andes-layout-content class="pad">Content</andes-layout-content>
            </andes-layout>
          </andes-layout>
        </div>
        <p style="margin:1rem 0 0.5rem;font:14px/22px var(--andes-font-family),sans-serif">Custom trigger</p>
        <ng-template #trigger><span style="font:500 12px/20px var(--andes-font-family),sans-serif">Toggle menu</span></ng-template>
        <div class="frame">
          <andes-layout>
            <andes-layout-sider label="Custom trigger" collapsible [trigger]="trigger" collapseLabel="Toggle menu" expandLabel="Toggle menu">${nav('Custom trigger sections')}</andes-layout-sider>
            <andes-layout><andes-layout-content class="pad">Content</andes-layout-content></andes-layout>
          </andes-layout>
        </div>`,
    };
  },
};

/** A dark sider (`theme="dark"`), and a sider on the end side: `side="end"` moves its border, `reverseArrow` flips the arrow. */
export const SiderVariants: Story = {
  render: () => ({
    styles: [STYLES],
    template: `
      <div class="frame">
        <andes-layout>
          <andes-layout-sider label="Dark" theme="dark" collapsible>${nav('Dark sections')}</andes-layout-sider>
          <andes-layout>
            <andes-layout-header><span class="title">Dark sider</span></andes-layout-header>
            <andes-layout-content class="pad">Content</andes-layout-content>
          </andes-layout>
        </andes-layout>
      </div>
      <div class="frame" style="margin-top:1rem">
        <andes-layout>
          <andes-layout>
            <andes-layout-header><span class="title">End side</span></andes-layout-header>
            <andes-layout-content class="pad">Content</andes-layout-content>
          </andes-layout>
          <andes-layout-sider label="End side" side="end" collapsible reverseArrow>${nav('End side sections')}</andes-layout-sider>
        </andes-layout>
      </div>`,
  }),
};

/** Below the breakpoint the sider collapses by itself (resize the window); the user can still toggle it. */
export const BreakpointCollapse: Story = {
  render: () => {
    const collapsed = signal(false);
    const broken = signal(false);
    return {
      styles: [STYLES],
      props: { collapsed, broken },
      template: `
        <p style="margin:0 0 0.5rem;font:14px/22px var(--andes-font-family),sans-serif">
          Collapses below 992px. Below the breakpoint: {{ broken() }}
        </p>
        <div class="frame">
          <andes-layout>
            <andes-layout-sider collapsible breakpoint="lg" [(collapsed)]="collapsed" (breakpointChange)="broken.set($event)">${nav()}</andes-layout-sider>
            <andes-layout>
              <andes-layout-header><span class="title">Dashboard</span></andes-layout-header>
              <andes-layout-content class="pad">Content</andes-layout-content>
            </andes-layout>
          </andes-layout>
        </div>`,
    };
  },
};

/** The header stays at the top while the content scrolls. */
export const StickyHeader: Story = {
  render: () => ({
    styles: [STYLES],
    template: `
      <div class="frame frame--scroll">
        <andes-layout-header position="sticky"><span class="title">Sticky header</span></andes-layout-header>
        <div class="pad tall">Scroll this box: the header stays put.</div>
        <andes-layout-footer position="sticky">Sticky footer</andes-layout-footer>
      </div>`,
  }),
};

export const RightToLeft: Story = {
  render: () => ({
    styles: [STYLES],
    template: `
      <div dir="rtl">
        <div class="frame">
          <andes-layout>
            <andes-layout-sider collapsible>${nav()}</andes-layout-sider>
            <andes-layout>
              <andes-layout-header><span class="title">لوحة التحكم</span></andes-layout-header>
              <andes-layout-content class="pad">المحتوى</andes-layout-content>
            </andes-layout>
          </andes-layout>
        </div>
      </div>`,
  }),
};
