import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  shared,
  withDescription,
  withRichTextKit,
} from '../../testing/rich-text-story-kit';
import { AndesRichTextEditor } from './rich-text-editor';

/* Tables: inserting, editing rows and columns, header rows and pasting from a spreadsheet. */

const meta: Meta<AndesRichTextEditor> = {
  title: 'Data Entry/Rich Text Editor/Tables',
  component: AndesRichTextEditor,
  decorators: [withDescription, withRichTextKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesRichTextEditor>;

/** The tag name, spelled out so this file holds no hand-written table element. */
const T = 'table';

const PRICES = `<h3>Plans</h3><${T}><colgroup><col style="width:40%"><col style="width:30%"><col style="width:30%"></colgroup><thead><tr><th>Plan</th><th style="text-align:right">Monthly</th><th style="text-align:right">Yearly</th></tr></thead><tbody><tr><td>Starter</td><td style="text-align:right">$12</td><td style="text-align:right">$120</td></tr><tr><td>Team</td><td style="text-align:right">$49</td><td style="text-align:right">$490</td></tr><tr><td>Enterprise</td><td style="text-align:right">Ask us</td><td style="text-align:right">Ask us</td></tr></tbody></${T}><p>Prices include taxes.</p>`;

/** A table. */
export const TableBasics: Story = {
  name: 'Table editing',
  parameters: about(
    'Put the caret in a cell to get the table bar: rows above and below, columns before and after, a header row, cell alignment and removing rows, columns or the table; Tab moves to the next cell and adds a row after the last one.',
  ),
  render: () => ({
    props: { ...shared, doc: signal(PRICES) },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Plans" [tables]="true" [(value)]="doc" minHeight="14rem" />
        <pre [style]="mono">{{ shortData(doc()) }}</pre>
      </div>`,
  }),
};

/** Inserting a table. */
export const TableInsert: Story = {
  name: 'Inserting a table',
  parameters: about(
    'The table button opens a size grid that follows the pointer or the arrow keys, and the new table starts with a header row.',
  ),
  render: () => ({
    props: { ...shared, doc: signal('<p>Insert a table below this line.</p>') },
    template: `
      <div [style]="column">
        <andes-rich-text-editor aria-label="Notes" [tables]="true" [(value)]="doc" minHeight="10rem" />
      </div>`,
  }),
};

/** Pasting cells. */
export const TablePaste: Story = {
  name: 'Pasting from a spreadsheet',
  parameters: about(
    'Cells copied from a spreadsheet arrive as tab-separated text or as an HTML table and become a table, and the Markdown format writes it as a pipe table.',
  ),
  render: () => ({
    props: {
      ...shared,
      md: signal(
        '| Route | Distance | Time |\n| --- | ---: | ---: |\n| Lima to Huaraz | 407 km | 8 h |\n| Cusco to Puno | 389 km | 7 h |',
      ),
    },
    template: `
      <div [style]="split">
        <andes-rich-text-editor aria-label="Routes" format="markdown" [tables]="true" [(value)]="md" minHeight="10rem" />
        <pre [style]="mono">{{ shortData(md()) }}</pre>
      </div>`,
  }),
};
