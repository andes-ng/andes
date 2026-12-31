import { signal } from '@angular/core';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import {
  HEADING,
  MUTED,
  ORDER_LINES,
  PURCHASE_ORDER,
  SHEET,
  WATERMARK_STORY_IMPORTS,
} from '../../testing/watermark-story-kit';
import { ANDES_DIALOG_IMPORTS } from '../dialog';
import { AndesWatermark } from './watermark';
import { andesWatermarkDataUrl } from './watermark-canvas';

const LOGO = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="120" viewBox="0 0 240 120"><rect x="2" y="2" width="236" height="116" rx="16" fill="none" stroke="gray" stroke-width="4"/><text x="120" y="72" font-family="sans-serif" font-size="40" font-weight="700" text-anchor="middle" fill="gray">ANDES</text></svg>',
)}`;

const meta: Meta<AndesWatermark> = {
  title: 'Data Display/Watermark/Overview',
  component: AndesWatermark,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [...WATERMARK_STORY_IMPORTS, ...ANDES_DIALOG_IMPORTS],
    }),
  ],
  parameters: { layout: 'padded' },
  argTypes: {
    content: { control: 'object' },
    vars: { control: 'object' },
    layout: { control: 'inline-radio', options: ['repeat', 'single'] },
    print: { control: 'boolean' },
    rotate: { control: 'number' },
    gap: { control: 'object' },
    offset: { control: 'object' },
    zIndex: { control: 'number' },
    width: { control: 'number' },
    height: { control: 'number' },
    font: { control: 'object' },
    inherit: { control: 'boolean' },
  },
  args: {
    content: 'Confidential',
    layout: 'repeat',
    print: true,
    rotate: -22,
    gap: [100, 100],
    offset: [0, 0],
    zIndex: 9,
    inherit: true,
  },
  render: (args) => ({
    props: { ...args, lines: ORDER_LINES },
    template: `
      <andes-watermark [content]="content" [vars]="vars" [layout]="layout" [print]="print" [rotate]="rotate" [gap]="gap" [offset]="offset" [zIndex]="zIndex" [width]="width" [height]="height" [font]="font" [inherit]="inherit">
        <div style="${SHEET}">${PURCHASE_ORDER}</div>
      </andes-watermark>`,
  }),
};

export default meta;
type Story = StoryObj<AndesWatermark>;

export const Default: Story = {};

/**
 * Text marks, four ways: several lines (`content` as an array), a custom `font` with a tighter
 * `gap`, the `rotate`, `gap` and `offset` controls, and `layout="single"`, one centred stamp.
 */
export const TextMarks: Story = {
  name: 'Text marks',
  render: () => ({
    props: {
      identity: ['Internal use only', 'sam@example.com', '14 Mar 2026 09:41'],
      draftFont: { size: 28, weight: 700, color: 'rgba(220, 38, 38, 0.18)' },
      stampFont: { size: 40, weight: 700, color: 'rgba(37, 99, 235, 0.2)' },
    },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); gap: 16px;">
        <andes-watermark [content]="identity">
          <div style="${SHEET} height: 220px;"><strong>Several lines</strong><p style="margin: 4px 0 0;">One line per entry of <code>content</code>.</p></div>
        </andes-watermark>
        <andes-watermark content="DRAFT" [font]="draftFont" [gap]="[60, 60]">
          <div style="${SHEET} height: 220px;"><strong>Custom font</strong><p style="margin: 4px 0 0;">Size, weight and colour through <code>font</code>.</p></div>
        </andes-watermark>
        <andes-watermark content="Copy" [rotate]="0" [gap]="[40, 24]" [offset]="[20, 10]">
          <div style="${SHEET} height: 220px;"><strong>Rotation, gap and offset</strong><p style="margin: 4px 0 0;">Flat text with its own spacing and origin.</p></div>
        </andes-watermark>
        <andes-watermark content="PAID" layout="single" [font]="stampFont">
          <div style="${SHEET} height: 220px;"><strong>Single stamp</strong><p style="margin: 4px 0 0;">One mark in the centre.</p></div>
        </andes-watermark>
      </div>`,
  }),
};

export const ImageMark: Story = {
  name: 'Image mark',
  render: () => ({
    props: { logo: LOGO, lines: ORDER_LINES },
    template: `
      <andes-watermark [image]="logo" [width]="96" [gap]="[80, 80]" [rotate]="-15">
        <div style="${SHEET}">${PURCHASE_ORDER}</div>
      </andes-watermark>`,
  }),
};

export const FullPage: Story = {
  name: 'Full page',
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { lines: ORDER_LINES },
    template: `
      <andes-watermark [fullPage]="true" content="Preview build">
        <div style="padding: 24px;"><div style="${SHEET}">${PURCHASE_ORDER}</div></div>
      </andes-watermark>`,
  }),
};

/** A dialog renders in the page body, outside the watermark, so it opts in with `andesWatermarkInherit`. */
export const InheritedByOverlays: Story = {
  name: 'Inherited by dialogs and panels',
  render: () => ({
    template: `
      <andes-watermark content="Confidential">
        <div style="${SHEET} min-height: 220px;">
          <h3 style="${HEADING}">Supplier file</h3>
          <p style="${MUTED}">Open the dialog: it carries the same mark.</p>
          <andes-dialog>
            <andes-button andesDialogTrigger variant="secondary">Open details</andes-button>
            <andes-dialog-content *andesDialogContent>
              <div andesWatermarkInherit style="min-height: 14rem;">
                <div andesDialogHeader>
                  <h2 andesDialogTitle>Northwind Supplies</h2>
                  <p andesDialogDescription>Payment terms: 30 days.</p>
                </div>
              </div>
            </andes-dialog-content>
          </andes-dialog>
        </div>
      </andes-watermark>`,
  }),
};

export const TamperProtection: Story = {
  name: 'Tamper protection',
  render: () => {
    const reports = signal(0);
    const overlayIn = (box: HTMLElement) =>
      box.querySelector<HTMLElement>('[data-slot="watermark-overlay"]');
    return {
      props: {
        reports,
        report: () => reports.update((count) => count + 1),
        removeOverlay: (box: HTMLElement) => overlayIn(box)?.remove(),
        hideOverlay: (box: HTMLElement) =>
          overlayIn(box)?.style.setProperty('display', 'none'),
      },
      template: `
        <div #box>
          <andes-watermark content="Do not remove" (tampered)="report()">
            <div style="${SHEET}">
              <p style="margin: 0 0 12px;">Removing or restyling the overlay (here, or in the element inspector) puts it straight back and emits <code>tampered</code>.</p>
              <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                <andes-button size="sm" variant="outline" (click)="removeOverlay(box)">Remove the overlay</andes-button>
                <andes-button size="sm" variant="outline" (click)="hideOverlay(box)">Hide the overlay</andes-button>
              </div>
              <p style="margin: 12px 0 0;" aria-live="polite">Times tampered with: {{ reports() }}</p>
            </div>
          </andes-watermark>
        </div>`,
    };
  },
};

export const ReusableDataUrl: Story = {
  name: 'Reusable data URL',
  render: () => {
    const url = signal<string | null>(null);
    void andesWatermarkDataUrl(
      { content: 'Draft', font: { color: 'gray' } },
      { document },
    ).then((value) => url.set(value));
    return {
      props: { url },
      template: `
        <div style="${SHEET}">
          <p style="margin: 0 0 8px;">andesWatermarkDataUrl() renders the tile without any component, for exports or a custom overlay.</p>
          @if (url(); as src) {
            <div style="height: 160px; border: 1px solid var(--andes-color-border); border-radius: var(--andes-radius-md); background-repeat: repeat;" [style.background-image]="'url(' + src + ')'"></div>
          }
        </div>`,
    };
  },
};
