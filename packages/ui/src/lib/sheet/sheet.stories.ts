import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronRight } from '@ng-icons/lucide';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { AndesButton } from '../button';
import { AndesInput } from '../input';
import { AndesSheet } from './sheet';
import { AndesSheetClose } from './sheet-close';
import { AndesSheetContent } from './sheet-content';
import {
  AndesSheetDescription,
  AndesSheetFooter,
  AndesSheetHeader,
  AndesSheetTitle,
} from './sheet-parts';
import { AndesSheetTrigger } from './sheet-trigger';

const imports = [
  AndesButton,
  AndesInput,
  AndesSheet,
  AndesSheetTrigger,
  AndesSheetHeader,
  AndesSheetTitle,
  AndesSheetDescription,
  AndesSheetFooter,
  AndesSheetClose,
  AndesSheetContent,
];

const fieldStyle =
  'display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.875rem;';
const profileForm = `
  <div style="display: flex; flex-direction: column; gap: 0.75rem;">
    <label style="${fieldStyle}">
      Name
      <andes-input value="Jane Doe" />
    </label>
    <label style="${fieldStyle}">
      Username
      <andes-input value="@janedoe" />
    </label>
  </div>
`;

const meta: Meta<AndesSheet> = {
  title: 'Feedback/Sheet/Basics',
  component: AndesSheet,
  tags: ['autodocs'],
  argTypes: {
    side: { control: 'select', options: ['top', 'right', 'bottom', 'left'] },
    size: { control: 'select', options: ['default', 'large'] },
    width: { control: 'text' },
    height: { control: 'text' },
    mask: { control: 'boolean' },
    closable: { control: 'boolean' },
    closeOnEscape: { control: 'boolean' },
    closeOnOutsideClick: { control: 'boolean' },
    loading: { control: 'boolean' },
    closePlacement: { control: 'inline-radio', options: ['start', 'end'] },
    closeDisabled: { control: 'boolean' },
    maskBlur: { control: 'boolean' },
    resizable: { control: 'boolean' },
  },
  args: {
    side: 'right',
    size: 'default',
    width: null,
    height: null,
    mask: true,
    closable: true,
    closeOnEscape: true,
    closeOnOutsideClick: true,
    loading: false,
    closePlacement: 'end',
    closeDisabled: false,
    maskBlur: false,
    resizable: false,
  },
  render: (args) => ({
    moduleMetadata: { imports },
    props: args,
    template: `
      <andes-sheet
        [side]="side"
        [size]="size"
        [width]="width"
        [height]="height"
        [mask]="mask"
        [closable]="closable"
        [closeOnEscape]="closeOnEscape"
        [closeOnOutsideClick]="closeOnOutsideClick"
        [loading]="loading"
        [closePlacement]="closePlacement"
        [closeDisabled]="closeDisabled"
        [maskBlur]="maskBlur"
        [resizable]="resizable"
      >
        <andes-button variant="primary" andesSheetTrigger>Open sheet</andes-button>

        <andes-sheet-header>
          <andes-sheet-title>Edit profile</andes-sheet-title>
          <andes-sheet-description>Make changes to your profile here. Click save when you're done.</andes-sheet-description>
        </andes-sheet-header>

        ${profileForm}

        <andes-sheet-footer>
          <andes-button variant="outline" andesSheetClose>Cancel</andes-button>
          <andes-button variant="primary" andesSheetClose>Save changes</andes-button>
        </andes-sheet-footer>
      </andes-sheet>
    `,
  }),
};

export default meta;

type Story = StoryObj<AndesSheet>;

/** The playground: use the controls to try every sheet input on one sheet. */
export const Default: Story = {};

/**
 * Builds a labelled trigger plus a sheet carrying `attrs`, so a story can show several
 * configurations of the same sheet side by side.
 */
const sheetDemo = (attrs: string, label: string, text: string): string => `
  <andes-sheet ${attrs}>
    <andes-button variant="outline" andesSheetTrigger>${label}</andes-button>
    <andes-sheet-header>
      <andes-sheet-title>${label}</andes-sheet-title>
      <andes-sheet-description>${text}</andes-sheet-description>
    </andes-sheet-header>
    ${profileForm}
    <andes-sheet-footer>
      <andes-button variant="outline" andesSheetClose>Cancel</andes-button>
      <andes-button variant="primary" andesSheetClose>Save changes</andes-button>
    </andes-sheet-footer>
  </andes-sheet>
`;

const row = (...sheets: string[]): string =>
  `<div style="display: flex; flex-wrap: wrap; gap: 0.75rem;">${sheets.join('')}</div>`;

/** `side` anchors the sheet to the right (the default), left, top or bottom edge. */
export const Sides: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: row(
      sheetDemo('side="right"', 'Right', 'Slides in from the right edge.'),
      sheetDemo('side="left"', 'Left', 'Slides in from the left edge.'),
      sheetDemo('side="top"', 'Top', 'Slides down from the top edge.'),
      sheetDemo('side="bottom"', 'Bottom', 'Slides up from the bottom edge.'),
    ),
  }),
};

/**
 * Sizing: the default preset, `size="large"` (the 736px preset, capped at the viewport) and
 * `width` / `height`, which take a number (px) or any CSS length and win over `size`.
 */
export const Sizing: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: row(
      sheetDemo('', 'Default size', 'The default preset.'),
      sheetDemo('size="large"', 'Large size', 'The 736px preset.'),
      sheetDemo('width="50vw"', 'Custom width', 'width="50vw" wins over size.'),
    ),
  }),
};

/**
 * The backdrop darkens the page (`--andes-color-overlay`). `maskBlur` also blurs it; `[mask]="false"` drops it and makes the
 * sheet non-modal: the page stays usable.
 */
export const Mask: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: row(
      sheetDemo('', 'Dimmed (default)', 'The page behind is darkened.'),
      sheetDemo(
        'maskBlur',
        'Dimmed and blurred',
        'The page behind is darkened and blurred.',
      ),
      sheetDemo(
        '[mask]="false" [closeOnOutsideClick]="false"',
        'No mask',
        'Non-modal: the page behind stays usable.',
      ),
    ),
  }),
};

/**
 * Closing. `closePlacement="start"` moves the close button to the header's leading corner;
 * `closeOnOutsideClick` and `closeOnEscape` set to false leave only the sheet's own actions;
 * `closeDisabled` keeps the close button visible but inert (Escape and the backdrop still close).
 */
export const Dismissal: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: row(
      sheetDemo(
        'closePlacement="start"',
        'Close at start',
        'The close button sits in the leading corner.',
      ),
      sheetDemo(
        '[closeOnOutsideClick]="false" [closeOnEscape]="false"',
        'Not dismissible',
        'Neither Escape nor a backdrop click closes this one.',
      ),
      sheetDemo(
        'closeDisabled',
        'Close disabled',
        'The close button is visible but inert.',
      ),
    ),
  }),
};

/** `loading` swaps the body for a skeleton; header, footer and close stay usable. */
export const Loading: Story = {
  args: { loading: true },
};

/**
 * `andesSheetExtra` puts actions at the header's trailing end;
 * `[closeIcon]` swaps the X for a template; `closable=false` removes it.
 */
export const ExtraAndCloseIcon: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [...imports, NgIcon],
      providers: [provideIcons({ lucideChevronRight })],
    },
    template: `
      <ng-template #chevron>
        <ng-icon name="lucideChevronRight" size="16" />
      </ng-template>
      <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
        <andes-sheet [closeIcon]="chevron" closeLabel="Collapse panel">
          <andes-button variant="primary" andesSheetTrigger>Extra + custom close icon</andes-button>
          <andes-sheet-header>
            <andes-sheet-title>Order #1042</andes-sheet-title>
            <andes-sheet-description>Placed 2 hours ago</andes-sheet-description>
            <andes-button variant="outline" size="sm" andesSheetExtra>Print</andes-button>
          </andes-sheet-header>
          <p style="margin: 0;">3 items · $128.00</p>
          <andes-sheet-footer>
            <andes-button variant="primary" andesSheetClose>Done</andes-button>
          </andes-sheet-footer>
        </andes-sheet>

        <andes-sheet [closable]="false">
          <andes-button variant="outline" andesSheetTrigger>Not closable</andes-button>
          <andes-sheet-header>
            <andes-sheet-title>Confirm details</andes-sheet-title>
            <andes-sheet-description>Only the footer buttons, Escape or the backdrop close this sheet.</andes-sheet-description>
          </andes-sheet-header>
          <andes-sheet-footer>
            <andes-button variant="primary" andesSheetClose>Got it</andes-button>
          </andes-sheet-footer>
        </andes-sheet>
      </div>
    `,
  }),
};

/**
 * `<ng-template andesSheetContent>` renders the body on first open. By default it
 * is kept alive between opens (type in the field, close, reopen: the text is
 * still there); `forceRender` creates it before the first open instead, and
 * `destroyOnHidden` recreates it on every open.
 */
export const LazyContent: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
        <andes-sheet>
          <andes-button variant="primary" andesSheetTrigger>Kept alive</andes-button>
          <andes-sheet-header>
            <andes-sheet-title>Kept alive</andes-sheet-title>
            <andes-sheet-description>Type something, close, reopen.</andes-sheet-description>
          </andes-sheet-header>
          <ng-template andesSheetContent>${profileForm.replace('Jane Doe', '')}</ng-template>
        </andes-sheet>

        <andes-sheet forceRender>
          <andes-button variant="outline" andesSheetTrigger>forceRender</andes-button>
          <andes-sheet-header>
            <andes-sheet-title>Rendered up front</andes-sheet-title>
            <andes-sheet-description>Created with the page, before the first open, and kept alive.</andes-sheet-description>
          </andes-sheet-header>
          <ng-template andesSheetContent>${profileForm}</ng-template>
        </andes-sheet>

        <andes-sheet destroyOnHidden>
          <andes-button variant="outline" andesSheetTrigger>destroyOnHidden</andes-button>
          <andes-sheet-header>
            <andes-sheet-title>Destroyed on close</andes-sheet-title>
            <andes-sheet-description>Type something, close, reopen: it starts fresh.</andes-sheet-description>
          </andes-sheet-header>
          <ng-template andesSheetContent>${profileForm.replace('Jane Doe', '')}</ng-template>
        </andes-sheet>
      </div>
    `,
  }),
};

/**
 * `push` on the outer sheet moves it aside while a nested sheet is open.
 * `(afterOpenChange)` fires once each slide finishes.
 */
export const NestedPush: Story = {
  render: () => ({
    moduleMetadata: { imports },
    props: { log: '' },
    template: `
      <andes-sheet push (afterOpenChange)="log = log + ' · outer ' + ($event ? 'opened' : 'closed')">
        <andes-button variant="primary" andesSheetTrigger>Open multi-level sheet</andes-button>
        <andes-sheet-header>
          <andes-sheet-title>Multi-level sheet</andes-sheet-title>
          <andes-sheet-description>Opening the second level pushes this one aside.</andes-sheet-description>
        </andes-sheet-header>

        <andes-sheet size="320" (afterOpenChange)="log = log + ' · inner ' + ($event ? 'opened' : 'closed')">
          <andes-button variant="outline" andesSheetTrigger>Open second level</andes-button>
          <andes-sheet-header>
            <andes-sheet-title>Second level</andes-sheet-title>
          </andes-sheet-header>
          <p style="margin: 0;">Close me to bring the first level back.</p>
          <andes-sheet-footer>
            <andes-button variant="primary" andesSheetClose>Close</andes-button>
          </andes-sheet-footer>
        </andes-sheet>
      </andes-sheet>
      <p data-testid="after-open-log" style="font-family: var(--andes-font-family), sans-serif; font-size: 0.875rem; color: var(--andes-color-muted-foreground);">
        afterOpenChange: {{ log || ' —' }}
      </p>
    `,
  }),
};

/**
 * `resizable` adds a handle on the inner edge: drag it, or focus it and use the
 * arrow keys (Shift for larger steps). `maxSize` caps it; `(resizeStart)`,
 * `(resizing)` and `(resizeEnd)` report the size in px.
 */
export const Resizable: Story = {
  render: () => ({
    moduleMetadata: { imports },
    props: { last: null },
    template: `
      <div style="display: flex; gap: 0.75rem; flex-wrap: wrap; align-items: center;">
        @for (edge of ['right', 'left', 'bottom']; track edge) {
          <andes-sheet [side]="edge" resizable [maxSize]="720" (resizeEnd)="last = $event">
            <andes-button variant="outline" andesSheetTrigger>Resizable ({{ edge }})</andes-button>
            <andes-sheet-header>
              <andes-sheet-title>Order lines</andes-sheet-title>
              <andes-sheet-description>Drag the inner edge to make room for more columns (up to 720px).</andes-sheet-description>
            </andes-sheet-header>
            <p style="margin: 0;">Last size: {{ last ?? '—' }}{{ last ? 'px' : '' }}</p>
          </andes-sheet>
        }
      </div>
    `,
  }),
};
