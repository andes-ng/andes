/*
  Every component renders where there is no browser window (R1). A server render has a document to write into
  and nothing else: no `window`, no `document` global, no layout, and no after-render hooks. This takes those
  away and renders each component with what it needs around it; a component that reads one of them while it
  renders throws here.
*/
import '@angular/compiler';
import { ɵgetDOM } from '@angular/common';
import { Component, DOCUMENT, PLATFORM_ID, Type } from '@angular/core';
import { TestBed, TestComponentRenderer } from '@angular/core/testing';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';

import * as ui from './index';

/** The browser globals a server process does not have. */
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
const declarables = exported.filter(
  (value): value is Type<unknown> =>
    typeof value === 'function' && ('ɵcmp' in value || 'ɵdir' in value),
);
const components = declarables.filter(isComponent);

/** Each entry is one tree as a consumer writes it; together they use every exported component. */
const TEMPLATES: Record<string, string> = {
  accordion: `<andes-accordion><andes-accordion-item value="a">
    <andes-accordion-trigger>T</andes-accordion-trigger><andes-accordion-content>C</andes-accordion-content>
    </andes-accordion-item></andes-accordion>`,
  alert: `<andes-alert heading="H" [closable]="true">Body</andes-alert>`,
  alertDialog: `<andes-alert-dialog><andes-alert-dialog-content>
    <andes-alert-dialog-icon type="warning" />
    <andes-alert-dialog-impact [items]="[]" /><andes-alert-dialog-confirm-phrase phrase="yes" />
    <andes-alert-dialog-acknowledge>ok</andes-alert-dialog-acknowledge>
    <andes-alert-dialog-countdown [seconds]="3" /><andes-alert-dialog-error />
    </andes-alert-dialog-content></andes-alert-dialog>`,
  avatar: `<andes-avatar><andes-avatar-image src="a.png" alt="A" /><andes-avatar-fallback>AB</andes-avatar-fallback>
    <andes-avatar-badge label="online" /><andes-avatar-icon label="user" /></andes-avatar>
    <andes-avatar-group><andes-avatar /><andes-avatar-group-count [count]="3" /></andes-avatar-group>`,
  badge: `<andes-badge [count]="3"><span>x</span></andes-badge><andes-badge-ribbon text="new">x</andes-badge-ribbon>`,
  breadcrumb: `<andes-breadcrumb><andes-breadcrumb-ellipsis /></andes-breadcrumb>`,
  button: `<andes-button-group><andes-button [loading]="true">A</andes-button></andes-button-group>`,
  calendar: `<andes-calendar />`,
  carousel: `<andes-carousel aria-label="c" [autoplay]="true" #c>
    <andes-carousel-slide>1</andes-carousel-slide><andes-carousel-slide>2</andes-carousel-slide></andes-carousel>
    <andes-carousel-thumbs [carousel]="c" />
    <andes-carousel-scroller aria-label="s"><andes-carousel-scroller-item>1</andes-carousel-scroller-item>
    </andes-carousel-scroller>`,
  cascader: `<andes-cascader [options]="[{ value: 'a', label: 'A' }]" />`,
  checkbox: `<andes-checkbox-group><andes-checkbox value="a">A</andes-checkbox></andes-checkbox-group>
    <andes-checkable-tag-group [options]="['a']" />`,
  colorPicker: `<andes-color-picker /><andes-color-picker-panel />`,
  combobox: `<andes-combobox [items]="['a']" />`,
  datePicker: `<andes-date-picker /><andes-date-picker mode="range" />`,
  dialog: `<andes-dialog><andes-dialog-content></andes-dialog-content></andes-dialog>`,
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
  empty: `<andes-empty />`,
  formField: `<form andesForm [formGroup]="form"><andes-form-fieldset legend="L"><andes-form-field>
    <andes-form-label>L</andes-form-label><andes-input formControlName="name" />
    <andes-form-description>D</andes-form-description><andes-form-error />
    </andes-form-field></andes-form-fieldset></form>`,
  image: `<andes-image-group><andes-image src="a.png" alt="A" /></andes-image-group>
    <andes-image-preview [items]="[{ src: 'a.png', alt: 'A' }]" />`,
  input: `<andes-input-group><andes-input [clearable]="true" /></andes-input-group><andes-input-number />
    <andes-input-otp /><andes-input-password /><andes-input-search />
    <andes-textarea [autoSize]="true" /><andes-mentions [options]="[]" />`,
  orgChart: `<andes-org-chart [data]="[{ key: '1', label: 'A' }]" />`,
  pagination: `<andes-pagination [total]="100" />`,
  popover: `<andes-popover content="c"><button type="button">x</button></andes-popover>
    <andes-popover><andes-popover-content></andes-popover-content></andes-popover>
    <andes-popconfirm title="t"><button type="button">x</button></andes-popconfirm>
    <andes-tooltip content="c"><button type="button">x</button></andes-tooltip>`,
  qrCode: `<andes-qr-code value="andes" />`,
  radio: `<andes-radio-group><andes-radio value="a">A</andes-radio></andes-radio-group>`,
  rate: `<andes-rate />`,
  segmented: `<andes-segmented [options]="['a', 'b']" />
    <andes-segmented><andes-segmented-option value="a">A</andes-segmented-option></andes-segmented>`,
  select: `<andes-select><andes-select-trigger><andes-select-value /></andes-select-trigger>
    <andes-select-content><andes-select-group><andes-select-label>L</andes-select-label>
    <andes-select-item value="a">A</andes-select-item></andes-select-group><andes-select-separator />
    </andes-select-content></andes-select>`,
  skeleton: `<andes-skeleton /><andes-skeleton-avatar /><andes-skeleton-button /><andes-skeleton-image />
    <andes-skeleton-input /><andes-skeleton-node /><andes-skeleton-text />`,
  slider: `<andes-slider aria-label="s" />`,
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
  toast: `<andes-toast-viewport />`,
  tree: `<andes-tree [nodes]="[{ key: 'a', title: 'A' }]" /><andes-tree-select [nodes]="[{ key: 'a', title: 'A' }]" />`,
  upload: `<andes-upload><andes-button>u</andes-button></andes-upload><andes-upload-dragger />`,
};

/** Runs `render` the way a server runs it: no browser globals and no after-render hooks. */
function onServer(render: () => void): void {
  const globals = globalThis as unknown as Record<string, unknown>;
  const removed = BROWSER_ONLY.map(
    (name) =>
      [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const,
  );
  try {
    for (const [name] of removed) delete globals[name];
    globals['ngServerMode'] = true;
    render();
  } finally {
    delete globals['ngServerMode'];
    for (const [name, descriptor] of removed) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
    }
  }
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
    components.forEach(recordInstances);
    // The runner installs the browser's DOM adapter, which answers this from the global document. A server
    // platform brings an adapter of its own, so answer it the same way here.
    vi.spyOn(ɵgetDOM(), 'getBaseHref').mockReturnValue('/');
  });

  it.each(Object.entries(TEMPLATES))(
    'renders the %s tree without a browser window',
    (_name, template) => {
      // Compiled when the test runs: the trees are data, and the build only compiles literal templates.
      const ServerHost = Component({
        imports: [...declarables, FormsModule, ReactiveFormsModule],
        template,
      })(
        class {
          readonly form = new FormGroup({ name: new FormControl('') });
        },
      );
      // A server's document has a `defaultView` that only takes listeners (`(window:resize)` works there):
      // nothing to measure with, no media queries, no frames.
      const serverDocument = document.implementation.createHTMLDocument();
      Object.defineProperty(serverDocument, 'defaultView', {
        value: new EventTarget(),
      });
      TestBed.configureTestingModule({
        providers: [
          { provide: PLATFORM_ID, useValue: 'server' },
          { provide: DOCUMENT, useValue: serverDocument },
          {
            // The test runner's own renderer writes into the global document.
            provide: TestComponentRenderer,
            useValue: {
              insertRootElement: (id: string) => {
                const root = serverDocument.createElement('div');
                root.id = id;
                serverDocument.body.append(root);
              },
              removeAllRootElements: () =>
                serverDocument.body.replaceChildren(),
            },
          },
        ],
      });
      TestBed.inject(DOCUMENT);

      onServer(() => {
        const fixture = TestBed.createComponent(ServerHost);
        fixture.detectChanges();
        expect(
          (fixture.nativeElement as HTMLElement).childElementCount,
        ).toBeGreaterThan(0);
        fixture.destroy();
      });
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
