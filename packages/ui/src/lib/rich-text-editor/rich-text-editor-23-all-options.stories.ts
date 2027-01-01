import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  SAMPLE_BRAND,
  SAMPLE_SNIPPETS,
  SAMPLE_TEMPLATES,
  SAMPLE_VARIABLES,
  WELCOME_HTML,
} from '../../testing/rich-text-document-kit';
import {
  about,
  pretendConverters,
  shared,
  withDescription,
  withRichTextKit,
} from '../../testing/rich-text-story-kit';
import { AndesRichTextEditor } from './rich-text-editor';
import type { AndesRichTextToolbarItem } from './rich-text-editor-types';

/* Every feature at once, each one behind a control, to see how they live together. */

const EVERY_TOOL: readonly AndesRichTextToolbarItem[] = [
  'undo',
  'redo',
  'separator',
  'blockType',
  'fontSize',
  'separator',
  'bold',
  'italic',
  'underline',
  'strike',
  'code',
  'link',
  'textColor',
  'highlight',
  'clearFormatting',
  'separator',
  'align',
  'paragraph',
  'bulletList',
  'orderedList',
  'taskList',
  'outdent',
  'indent',
  'separator',
  'quote',
  'codeBlock',
  'divider',
  'separator',
  'image',
  'table',
  'columns',
  'signature',
  'pageBreak',
  'brand',
  'separator',
  'variable',
  'logic',
  'variableDisplay',
  'templates',
  'snippets',
  'preview',
  'separator',
  'find',
  'versions',
  'downloadWord',
  'downloadPdf',
];

/** The switches of the playground: each one turns a feature on or off. */
interface AllOptions {
  readonly kind: 'text' | 'email' | 'document';
  readonly useToolbar: boolean;
  readonly barPosition: 'top' | 'bottom';
  readonly barLayout: 'collapse' | 'wrap' | 'scroll';
  readonly barSize: 'sm' | 'md';
  readonly barSticky: boolean;
  readonly useBubble: boolean;
  readonly useImages: boolean;
  readonly useTables: boolean;
  readonly useSizes: boolean;
  readonly useLinks: boolean;
  readonly useVariables: boolean;
  readonly useTemplates: boolean;
  readonly useSnippets: boolean;
  readonly useVersions: boolean;
  readonly useDownloads: boolean;
  readonly useBrand: boolean;
  readonly useHeader: boolean;
  readonly useFooter: boolean;
  readonly usePreview: boolean;
  readonly useCount: boolean;
  readonly useShortcuts: boolean;
  readonly useAutoLink: boolean;
  readonly useSpelling: boolean;
  readonly lockReading: boolean;
  readonly lockOff: boolean;
}

/** Each switch, with the name of the editor feature its control shows. */
const TOGGLES = {
  useToolbar: 'toolbar',
  barSticky: 'toolbarSticky',
  useBubble: 'bubbleToolbar',
  useImages: 'images',
  useTables: 'tables',
  useSizes: 'fontSizes',
  useLinks: 'links',
  useVariables: 'variables',
  useTemplates: 'templates',
  useSnippets: 'snippets',
  useVersions: 'versions',
  useDownloads: 'converters',
  useBrand: 'brand',
  useHeader: 'header',
  useFooter: 'footer',
  usePreview: 'preview',
  useCount: 'showCount',
  useShortcuts: 'markdownShortcuts',
  useAutoLink: 'autoLink',
  useSpelling: 'spellcheck',
  lockReading: 'readonly',
  lockOff: 'disabled',
} as const;

const choice = (name: string, options: readonly string[]) => ({
  name,
  control: 'inline-radio' as const,
  options: [...options],
});

const meta: Meta<AllOptions> = {
  title: 'Data Entry/Rich Text Editor/All options',
  component: AndesRichTextEditor,
  decorators: [withDescription, withRichTextKit],
  parameters: { layout: 'padded' },
  argTypes: {
    kind: choice('mode', ['text', 'email', 'document']),
    barPosition: choice('toolbarPosition', ['top', 'bottom']),
    barLayout: choice('toolbarLayout', ['collapse', 'wrap', 'scroll']),
    barSize: choice('toolbarSize', ['sm', 'md']),
    ...Object.fromEntries(
      Object.entries(TOGGLES).map(([key, name]) => [
        key,
        { name, control: 'boolean' },
      ]),
    ),
  },
};

export default meta;

type Story = StoryObj<AllOptions>;

/** Everything on. */
export const EveryOption: Story = {
  name: 'Every option at once',
  parameters: about(
    'The email mode with every tool, brand, variables, templates, header and footer switched on, and a control to turn each one off.',
  ),
  args: {
    kind: 'email',
    useToolbar: true,
    barPosition: 'top',
    barLayout: 'collapse',
    barSize: 'sm',
    barSticky: true,
    useBubble: true,
    useImages: true,
    useTables: true,
    useSizes: true,
    useLinks: true,
    useVariables: true,
    useTemplates: true,
    useSnippets: true,
    useVersions: true,
    useDownloads: true,
    useBrand: true,
    useHeader: true,
    useFooter: true,
    usePreview: false,
    useCount: true,
    useShortcuts: true,
    useAutoLink: true,
    useSpelling: true,
    lockReading: false,
    lockOff: false,
  },
  render: (args) => ({
    props: {
      ...args,
      ...shared,
      doc: signal(WELCOME_HTML),
      writers: args.useDownloads ? pretendConverters('done') : null,
      items: args.useToolbar ? EVERY_TOOL : false,
      sizes: args.useSizes ? [12, 14, 18, 24, 32] : [],
      catalogue: args.useVariables ? SAMPLE_VARIABLES : null,
      starters: args.useTemplates ? SAMPLE_TEMPLATES : [],
      pieces: args.useSnippets ? SAMPLE_SNIPPETS : [],
      look: args.useBrand ? SAMPLE_BRAND : null,
      past: args.useVersions
        ? [
            {
              id: '1',
              date: '2026-11-12T09:40:00Z',
              author: 'Rosa Quispe',
              name: 'First draft',
              content: '<p>Welcome aboard.</p>',
            },
          ]
        : null,
    },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Everything" [(value)]="doc" [mode]="kind"
          [toolbar]="items" [toolbarPosition]="barPosition" [toolbarLayout]="barLayout"
          [toolbarSize]="barSize" [toolbarSticky]="barSticky" [bubbleToolbar]="useBubble"
          [images]="useImages" [tables]="useTables" [fontSizes]="sizes" [links]="useLinks" [variables]="catalogue"
          [templates]="starters" [snippets]="pieces" [versions]="past" [converters]="writers" [brand]="look" [showHeader]="useHeader" [showFooter]="useFooter"
          [preview]="usePreview" [showCount]="useCount" [markdownShortcuts]="useShortcuts"
          [autoLink]="useAutoLink" [spellcheck]="useSpelling" [readonly]="lockReading" [disabled]="lockOff"
          emailSubject="Welcome to Northwind Andes" emailPreheader="Your account is ready" emailFrom="Northwind Andes" />
      </div>`,
  }),
};
