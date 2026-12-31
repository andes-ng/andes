import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  LONG_TEXT,
  stack,
  withDescription,
  withTypographyKit,
} from '../../testing/typography-story-kit';
import { AndesText } from './text';

/* What a keyboard or screen reader user gets. */

const meta: Meta<AndesText> = {
  title: 'General/Typography/Accessibility',
  component: AndesText,
  decorators: [withDescription, withTypographyKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesText>;

export const HeadingNames: Story = {
  parameters: about(
    'The buttons sit outside the heading element, so the heading is named by its words only.',
  ),
  render: () => ({
    template: `<div style="${stack}">
      <andes-title [level]="1" copyable editable>Annual report</andes-title>
      <andes-title [level]="2" [copyable]="{ label: 'Copy section title' }">Receivables</andes-title>
    </div>`,
  }),
};

export const Keyboard: Story = {
  parameters: about(
    'Tab reaches every button, link and text trigger. Enter opens the editor and Escape leaves it.',
  ),
  render: () => ({
    template: `<div style="${stack}">
      <andes-text copyable>F001-000123</andes-text>
      <andes-text [editable]="{ triggerType: 'text', fieldLabel: 'Report name' }">Press Enter to rename</andes-text>
      <andes-paragraph [ellipsis]="{ rows: 2, expandable: true, expandText: 'Show the whole note', collapseText: 'Show less of the note' }">${LONG_TEXT}</andes-paragraph>
    </div>`,
  }),
};

export const TranslatedNames: Story = {
  parameters: about(
    'Every word the components add can be replaced: button names, the confirmation, the field and the external arrow.',
  ),
  render: () => ({
    template: `<div lang="es" style="${stack}">
      <andes-text [copyable]="{ label: 'Copiar número', copiedLabel: 'Número copiado' }">F001-000123</andes-text>
      <andes-text [editable]="{ label: 'Editar nombre', fieldLabel: 'Nombre del reporte' }">Reporte de cobranzas</andes-text>
      <andes-link href="https://example.com" external externalLabel="(se abre en otra pestaña)">Centro de ayuda</andes-link>
    </div>`,
  }),
};
