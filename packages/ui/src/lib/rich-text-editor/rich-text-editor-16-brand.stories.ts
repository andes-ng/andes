import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  SAMPLE_BRAND,
  SAMPLE_VARIABLES,
  WELCOME_HTML,
} from '../../testing/rich-text-document-kit';
import {
  about,
  shared,
  withDescription,
  withRichTextKit,
} from '../../testing/rich-text-story-kit';
import { AndesRichTextEditor } from './rich-text-editor';

/* The brand kit: logo, colours, fonts, buttons, footer and social links. */

const meta: Meta<AndesRichTextEditor> = {
  title: 'Data Entry/Rich Text Editor/Brand',
  component: AndesRichTextEditor,
  decorators: [withDescription, withRichTextKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesRichTextEditor>;

/** Brand blocks. */
export const BrandBlocks: Story = {
  name: 'Brand blocks',
  parameters: about(
    'With a brand, the brand menu inserts its logo, a header, a footer with the legal line, address and social links, a call-to-action button, a divider or a spacer, styled with the brand colours and fonts.',
  ),
  render: () => ({
    props: {
      ...shared,
      kit: SAMPLE_BRAND,
      catalogue: SAMPLE_VARIABLES,
      doc: signal(
        '<p>Hi {{ customer.firstName }},</p><p>Use the brand menu to add a header, a button and a footer.</p>',
      ),
    },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Brand email" mode="email" [brand]="kit" [variables]="catalogue" [(value)]="doc" />
      </div>`,
  }),
};

/** Brand colours. */
export const BrandColors: Story = {
  name: 'Brand colours in the colour menus',
  parameters: about(
    'The text colour and highlight menus list the brand colours first and then a calm default set, and colours are written as plain values so they survive in email.',
  ),
  render: () => ({
    props: {
      ...shared,
      kit: SAMPLE_BRAND,
      doc: signal('<p>Select some text and give it a brand colour.</p>'),
    },
    template: `
      <div [style]="column">
        <andes-rich-text-editor aria-label="Colours" mode="document" [brand]="kit" [toolbar]="['bold', 'italic', 'separator', 'textColor', 'highlight', 'align']" [(value)]="doc" minHeight="8rem" />
        <pre [style]="mono">{{ shortData(doc()) }}</pre>
      </div>`,
  }),
};

/** Another brand. */
export const BrandSwitch: Story = {
  name: 'Same template, another brand',
  parameters: about(
    'The brand is an input, so the same template can be shown and exported in another brand by changing it, without touching the content.',
  ),
  render: () => {
    const other = {
      ...SAMPLE_BRAND,
      name: 'Café Cusco',
      colors: {
        ...SAMPLE_BRAND.colors,
        primary: '#7c2d12',
        link: '#9a3412',
        background: '#f7f1ea',
      },
      button: { background: '#7c2d12', color: '#ffffff', radius: 20 },
      fonts: { body: "Georgia, 'Times New Roman', serif" },
    };
    return {
      props: {
        ...shared,
        kits: [SAMPLE_BRAND, other],
        current: signal(0),
        catalogue: SAMPLE_VARIABLES,
        doc: signal(WELCOME_HTML),
      },
      template: `
        <div [style]="wide">
          <div [style]="row">
            <andes-button size="sm" variant="secondary" (click)="current.set(0)">Northwind Andes</andes-button>
            <andes-button size="sm" variant="secondary" (click)="current.set(1)">Café Cusco</andes-button>
          </div>
          <andes-rich-text-editor aria-label="Welcome" mode="email" [brand]="kits[current()]" [variables]="catalogue" [(value)]="doc" />
        </div>`,
    };
  },
};
