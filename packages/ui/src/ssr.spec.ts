// @vitest-environment node
/*
  Every component renders on a server (R1): a real server platform draws each tree into a document of
  its own, in a process without a browser. There is no `window` or `document` global, no layout and no
  after-render hook; a component that reads one of them while it renders reports an error here.
*/
import '@angular/compiler';
import { ɵgetDOM } from '@angular/common';
import {
  Component,
  ErrorHandler,
  Type,
  provideZonelessChangeDetection,
} from '@angular/core';
import { getTestBed } from '@angular/core/testing';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  provideServerRendering,
  renderApplication,
  ɵDominoAdapter as DominoAdapter,
} from '@angular/platform-server';

import * as ui from './index';

/** Globals a browser has and this runtime may define too; a server must not rely on them. */
const BROWSER_ONLY = [
  'window',
  'document',
  'navigator',
  'localStorage',
  'sessionStorage',
  'location',
  'history',
  'screen',
  'matchMedia',
  'getComputedStyle',
  'getSelection',
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'ResizeObserver',
  'MutationObserver',
  'IntersectionObserver',
];

const exported = Object.values(ui) as unknown[];
const isComponent = (value: unknown): value is Type<unknown> =>
  typeof value === 'function' && 'ɵcmp' in value;
// A class may be exported under a second name (an alias); each one is rendered once.
const declarables = [
  ...new Set(
    exported.filter(
      (value): value is Type<unknown> =>
        typeof value === 'function' && ('ɵcmp' in value || 'ɵdir' in value),
    ),
  ),
];
const components = declarables.filter(isComponent);

/** Each entry is one tree as a consumer writes it; together they use every exported component. */
const TEMPLATES: Record<string, string> = {
  accordion: `<andes-accordion><andes-accordion-item value="a">
    <andes-accordion-trigger>T</andes-accordion-trigger><andes-accordion-content>C</andes-accordion-content>
    </andes-accordion-item></andes-accordion>`,
  richTextEditor: `<andes-rich-text-editor aria-label="Text" value="<p>A</p>" />`,
  toolbar: `<andes-toolbar aria-label="Tools"><ng-container andesToolbarGroup>
    <ng-template andesToolbarItem><andes-button>B</andes-button></ng-template>
    </ng-container></andes-toolbar>`,
  alert: `<andes-alert heading="H" [closable]="true">Body</andes-alert>`,
  alertDialog: `<andes-alert-dialog><andes-alert-dialog-content>
    <andes-alert-dialog-icon type="warning" />
    <andes-alert-dialog-impact [items]="[]" /><andes-alert-dialog-confirm-phrase phrase="yes" />
    <andes-alert-dialog-acknowledge>ok</andes-alert-dialog-acknowledge>
    <andes-alert-dialog-countdown [seconds]="3" /><andes-alert-dialog-error />
    </andes-alert-dialog-content></andes-alert-dialog>`,
  anchor: `<andes-anchor [compactBelow]="768" [showProgress]="true" [items]="[{ key: 'a', href: '#a', title: 'A' }]">
    <andes-anchor-link href="#b" title="B" /></andes-anchor>`,
  avatar: `<andes-avatar><andes-avatar-image src="a.png" alt="A" /><andes-avatar-fallback>AB</andes-avatar-fallback>
    <andes-avatar-badge label="online" /><andes-avatar-icon label="user" /></andes-avatar>
    <andes-avatar-group><andes-avatar /><andes-avatar-group-count [count]="3" /></andes-avatar-group>`,
  badge: `<andes-badge [count]="3"><span>x</span></andes-badge><andes-badge-ribbon text="new">x</andes-badge-ribbon>`,
  breadcrumb: `<andes-breadcrumb><andes-breadcrumb-ellipsis /></andes-breadcrumb>`,
  button: `<andes-button-group><andes-button [loading]="true">A</andes-button></andes-button-group>`,
  calendar: `<andes-calendar />`,
  'event-calendar': `<andes-event-calendar aria-label="E" /><andes-event-calendar-editor [draft]="draft" />`,
  'recurrence-picker': `<andes-recurrence-picker aria-label="R" />`,
  card: `<andes-card [loading]="true" /><andes-card [tabList]="[{ key: 'a', label: 'A' }]">
    <andes-card-header><andes-card-title>T</andes-card-title><andes-card-description>D</andes-card-description>
    <andes-card-action>x</andes-card-action></andes-card-header>
    <andes-card-content><andes-card-meta title="M" /><andes-card-grid>G</andes-card-grid></andes-card-content>
    <andes-card-actions><span>a</span></andes-card-actions><andes-card-footer>F</andes-card-footer></andes-card>`,
  carousel: `<andes-carousel aria-label="c" [autoplay]="true" #c>
    <andes-carousel-slide>1</andes-carousel-slide><andes-carousel-slide>2</andes-carousel-slide></andes-carousel>
    <andes-carousel-thumbs [carousel]="c" />
    <andes-carousel-scroller aria-label="s"><andes-carousel-scroller-item>1</andes-carousel-scroller-item>
    </andes-carousel-scroller>`,
  cascader: `<andes-cascader [options]="[{ value: 'a', label: 'A' }]" />`,
  checkbox: `<andes-checkbox-group><andes-checkbox value="a">A</andes-checkbox></andes-checkbox-group>
    <andes-checkable-tag-group [options]="['a']" />`,
  collapsible: `<andes-collapsible group="g" [open]="true"><andes-button andesCollapsibleTrigger>T</andes-button>
    <andes-collapsible-content collapsedHeight="2rem">C</andes-collapsible-content></andes-collapsible>`,
  colorPicker: `<andes-color-picker /><andes-color-picker-panel />`,
  combobox: `<andes-combobox [items]="['a']" />`,
  command: `<andes-command [items]="[{ heading: 'G', items: [{ value: 'a' }] }, { separator: true }, { value: 'b' }]" />
    <andes-command-dialog />`,
  contextMenu: `<andes-context-menu><div andesContextMenuTrigger>area</div>
    <andes-dropdown-menu-items [items]="[]" /></andes-context-menu>`,
  datePicker: `<andes-date-picker /><andes-date-picker mode="range" />`,
  dialog: `<andes-dialog><andes-dialog-content></andes-dialog-content></andes-dialog>`,
  divider: `<andes-divider>T</andes-divider><andes-separator />`,
  dropdownMenu: `<andes-dropdown-button [items]="[]">A</andes-dropdown-button>
    <andes-dropdown-menu><andes-dropdown-menu-content><andes-dropdown-menu-label>L</andes-dropdown-menu-label>
    <andes-dropdown-menu-group><andes-dropdown-menu-item>I<andes-dropdown-menu-shortcut>K</andes-dropdown-menu-shortcut>
    </andes-dropdown-menu-item></andes-dropdown-menu-group><andes-dropdown-menu-separator />
    <andes-dropdown-menu-checkbox-item>C</andes-dropdown-menu-checkbox-item>
    <andes-dropdown-menu-radio-group><andes-dropdown-menu-radio-item value="a">R</andes-dropdown-menu-radio-item>
    </andes-dropdown-menu-radio-group>
    <andes-dropdown-menu-sub><andes-dropdown-menu-sub-trigger>S</andes-dropdown-menu-sub-trigger>
    <andes-dropdown-menu-sub-content></andes-dropdown-menu-sub-content></andes-dropdown-menu-sub>
    </andes-dropdown-menu-content></andes-dropdown-menu>`,
  drawer: `<andes-drawer><andes-button andesDrawerTrigger>open</andes-button>
    <andes-drawer-header><andes-drawer-title>T</andes-drawer-title><andes-drawer-description>D</andes-drawer-description>
    </andes-drawer-header><andes-drawer-footer><andes-button andesDrawerClose>close</andes-button></andes-drawer-footer>
    </andes-drawer>`,
  empty: `<andes-empty />`,
  formField: `<form andesForm [formGroup]="form"><andes-form-fieldset legend="L"><andes-form-field>
    <andes-form-label>L</andes-form-label><andes-input formControlName="name" />
    <andes-form-description>D</andes-form-description><andes-form-error />
    </andes-form-field></andes-form-fieldset></form>`,
  hoverCard: `<andes-hover-card [open]="true"><a href="#a" andesHoverCardTrigger>A</a><ng-template andesHoverCardContent>Preview</ng-template></andes-hover-card>`,
  image: `<andes-image-group><andes-image src="a.png" alt="A" /></andes-image-group>
    <andes-image-preview [items]="[{ src: 'a.png', alt: 'A' }]" />`,
  input: `<andes-input-group><andes-input [clearable]="true" /></andes-input-group><andes-input-number />
    <andes-input-otp /><andes-input-password /><andes-input-search />
    <andes-textarea [autoSize]="true" /><andes-mentions [options]="[]" />`,
  kbd: `<andes-kbd shortcut="Mod+K" listen /><button type="button" andesShortcut="Mod+K">S</button><andes-kbd-group listen [keys]="['K']" /><andes-kbd-group><andes-kbd>K</andes-kbd></andes-kbd-group>`,
  markdown: `<andes-markdown source="**Bold** text" />`,
  masonry: `<andes-masonry><andes-masonry-item>a</andes-masonry-item></andes-masonry>`,
  layout: `<andes-layout><andes-layout-header>H</andes-layout-header>
    <andes-layout><andes-layout-sider>S</andes-layout-sider><andes-layout-content>C</andes-layout-content></andes-layout>
    <andes-layout-footer>F</andes-layout-footer></andes-layout>
    <andes-sidebar-provider><andes-sidebar><andes-sidebar-header>H</andes-sidebar-header>
    <andes-sidebar-content><andes-sidebar-group><andes-sidebar-group-label>G</andes-sidebar-group-label>
    <andes-sidebar-menu><andes-sidebar-menu-item><andes-sidebar-menu-button [expanded]="false" tooltip="t">B</andes-sidebar-menu-button>
    <andes-sidebar-menu-badge>1</andes-sidebar-menu-badge><andes-sidebar-menu-sub>S</andes-sidebar-menu-sub>
    </andes-sidebar-menu-item></andes-sidebar-menu></andes-sidebar-group></andes-sidebar-content>
    <andes-sidebar-separator /><andes-sidebar-footer>F</andes-sidebar-footer></andes-sidebar>
    <andes-sidebar-inset><andes-sidebar-trigger />C</andes-sidebar-inset></andes-sidebar-provider>`,
  orgChart: `<andes-org-chart [data]="[{ key: '1', label: 'A' }]" />`,
  pagination: `<andes-pagination [total]="100" />`,
  popover: `<andes-popover content="c"><button type="button">x</button></andes-popover>
    <andes-popover><andes-popover-content></andes-popover-content></andes-popover>
    <andes-popconfirm title="t"><button type="button">x</button></andes-popconfirm>
    <andes-tooltip content="c"><button type="button">x</button></andes-tooltip>`,
  progress: `<andes-progress [percent]="60" aria-label="bar" />
    <andes-progress type="circle" [percent]="50" aria-label="circle" />
    <andes-progress type="dashboard" [percent]="50" aria-label="dashboard" />`,
  qrCode: `<andes-qr-code value="andes" />`,
  radio: `<andes-radio-group><andes-radio value="a">A</andes-radio></andes-radio-group>`,
  rate: `<andes-rate />`,
  result: `<andes-result status="success" title="T" subTitle="S"><span slot="extra">x</span>B</andes-result>
    <andes-result status="404" /><andes-result [icon]="false" />`,
  recurrencePicker: `<andes-recurrence-picker aria-label="Repeat" />`,
  scrollArea: `<andes-scroll-area>x</andes-scroll-area>
    <andes-scroll-area restoreKey="sections" stickToBottom showScrollButton="bottom">x</andes-scroll-area>`,
  segmented: `<andes-segmented [options]="['a', 'b']" />
    <andes-segmented><andes-segmented-option value="a">A</andes-segmented-option></andes-segmented>`,
  select: `<andes-select><andes-select-trigger><andes-select-value /></andes-select-trigger>
    <andes-select-content><andes-select-group><andes-select-label>L</andes-select-label>
    <andes-select-item value="a">A</andes-select-item></andes-select-group><andes-select-separator />
    </andes-select-content></andes-select>`,
  sheet: `<andes-sheet><andes-button andesSheetTrigger>open</andes-button>
    <andes-sheet-header><andes-sheet-title>T</andes-sheet-title><andes-sheet-description>D</andes-sheet-description>
    </andes-sheet-header><andes-sheet-footer><andes-button andesSheetClose>close</andes-button></andes-sheet-footer>
    </andes-sheet>`,
  skeleton: `<andes-skeleton /><andes-skeleton-avatar /><andes-skeleton-button /><andes-skeleton-image />
    <andes-skeleton-input /><andes-skeleton-node /><andes-skeleton-text />`,
  slider: `<andes-slider aria-label="s" />`,
  spinner: `<andes-spinner percent="auto" /><andes-spin [minDuration]="500">C</andes-spin>
    <andes-spin fullscreen [delay]="100" />`,
  splitter: `<andes-splitter><andes-splitter-panel>A</andes-splitter-panel>
    <andes-splitter-panel>B</andes-splitter-panel></andes-splitter>`,
  space: `<andes-space split="|"><span andesSpaceItem>a</span><span>b</span></andes-space>
    <andes-space-compact><andes-space-addon>S/</andes-space-addon><andes-button>A</andes-button></andes-space-compact>`,
  steps: `<andes-steps><andes-step title="A" /><andes-step title="B" />
    <andes-step-panel /></andes-steps>`,
  switchToggle: `<andes-switch aria-label="s" /><andes-toggle aria-label="t">t</andes-toggle>
    <andes-toggle-group aria-label="g"><andes-toggle value="a">a</andes-toggle></andes-toggle-group>`,
  table: `<andes-table><andes-table-column-settings [columns]="[]" [order]="[]" />
    <andes-table-filter column="a"><andes-table-text-filter /><andes-table-range-filter />
    <andes-table-date-range-filter /></andes-table-filter>
    <table><thead><tr><th andesTableHead><andes-table-select-all /><andes-table-expand-all [keys]="[]" /></th></tr></thead>
    <tbody><tr><td andesTableCell><andes-table-selection rowKey="1" /><andes-table-expand-toggle rowKey="1" /></td></tr></tbody>
    </table><andes-table-empty /></andes-table>`,
  tabs: `<andes-tabs value="a"><andes-tabs-list><andes-tabs-trigger value="a">A</andes-tabs-trigger></andes-tabs-list>
    <andes-tabs-content value="a">C</andes-tabs-content></andes-tabs>`,
  tag: `<andes-tag [closable]="true">t</andes-tag>`,
  timeline: `<andes-timeline orientation="horizontal" pending="P" reverse>
    <andes-timeline-item label="L" heading="H" icon="x" time="2026-01-01">A</andes-timeline-item>
    </andes-timeline>`,
  toast: `<andes-toast-viewport />`,
  tree: `<andes-tree [nodes]="[{ key: 'a', title: 'A' }]" /><andes-tree-select [nodes]="[{ key: 'a', title: 'A' }]" />`,
  typography: `<andes-title copyable editable [ellipsis]="true">T</andes-title>
    <andes-paragraph [ellipsis]="{ rows: 2, expandable: true, tooltip: true }">P</andes-paragraph>
    <andes-text copyable>t</andes-text><andes-link href="/a" external>L</andes-link>`,
  upload: `<andes-upload><andes-button>u</andes-button></andes-upload><andes-upload-dragger />`,
  watermark: `<andes-watermark content="c" [print]="true"><p>x</p></andes-watermark><div andesWatermarkInherit></div>`,
};

/** Runs `render` without the globals a server process should not be relied on to have. */
async function withoutBrowserGlobals<T>(render: () => Promise<T>): Promise<T> {
  const globals = globalThis as unknown as Record<string, unknown>;
  const removed = BROWSER_ONLY.map(
    (name) =>
      [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const,
  );
  try {
    for (const [name] of removed) delete globals[name];
    globals['ngServerMode'] = true;
    return await render();
  } finally {
    delete globals['ngServerMode'];
    for (const [name, descriptor] of removed) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
    }
  }
}

/** Draws one tree on the server platform and returns the page and whatever Angular reported. */
async function renderOnServer(
  template: string,
): Promise<{ html: string; errors: unknown[] }> {
  const errors: unknown[] = [];
  // Compiled when the test runs: the trees are data, and the build only compiles literal templates.
  const ServerHost = Component({
    selector: 'andes-server-host',
    imports: [...declarables, FormsModule, ReactiveFormsModule],
    template,
  })(
    class {
      readonly form = new FormGroup({ name: new FormControl('') });
      readonly draft = {
        id: null,
        title: '',
        start: new Date(2026, 2, 11, 9),
        end: new Date(2026, 2, 11, 10),
        allDay: false,
        color: null,
        resourceId: null,
        recurrence: null,
      };
    },
  );
  const html = await withoutBrowserGlobals(() =>
    renderApplication(
      (context) =>
        bootstrapApplication(
          ServerHost,
          {
            providers: [
              provideServerRendering(),
              provideZonelessChangeDetection(),
              {
                provide: ErrorHandler,
                useValue: {
                  handleError: (error: unknown) => errors.push(error),
                },
              },
            ],
          },
          context,
        ),
      {
        document:
          '<html><head></head><body><andes-server-host></andes-server-host></body></html>',
      },
    ),
  );
  return { html, errors };
}

const rendered = new Set<Type<unknown>>();

/** Records every instance the trees create, projected or not, through each component's own factory. */
function recordInstances(component: Type<unknown>): void {
  const type = component as unknown as { ɵfac: (type?: unknown) => unknown };
  const factory = type.ɵfac;
  Object.defineProperty(component, 'ɵfac', {
    configurable: true,
    value: (subtype?: unknown) => {
      rendered.add(component);
      return factory(subtype);
    },
  });
}

describe('server render', () => {
  beforeAll(() => {
    // The runner starts a browser testing platform; only one platform can exist at a time.
    getTestBed().resetTestEnvironment();
    // The first DOM adapter registered wins for the life of the process, and the runner's browser
    // platform got there first. A server process only ever has the server's, so hand it that one.
    DominoAdapter.makeCurrent();
    Object.setPrototypeOf(ɵgetDOM(), DominoAdapter.prototype);
    components.forEach(recordInstances);
  });

  it('runs without a browser', () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');
  });

  it.each(Object.entries(TEMPLATES))(
    'renders the %s tree on a server',
    async (_name, template) => {
      const { html, errors } = await renderOnServer(template);

      expect(errors).toEqual([]);
      expect(html).toMatch(/<andes-server-host[^>]*>\s*</);
    },
  );

  it('rendered every exported component', () => {
    const missing = components
      .filter((component) => !rendered.has(component))
      .map((component) => component.name);

    expect(missing).toEqual([]);
    expect(rendered.size).toBe(components.length);
    expect(components.length).toBeGreaterThanOrEqual(130);
  });
});
