import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  shared,
  withDescription,
  withRichTextKit,
} from '../../testing/rich-text-story-kit';
import { AndesRichTextEditor } from './rich-text-editor';

/* Names, keyboard, announcements, translated texts and right-to-left. */

const meta: Meta<AndesRichTextEditor> = {
  title: 'Data Entry/Rich Text Editor/Accessibility',
  component: AndesRichTextEditor,
  decorators: [withDescription, withRichTextKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesRichTextEditor>;

/** Naming the editor. */
export const Naming: Story = {
  name: 'Naming the editor',
  parameters: about(
    'The writing area is a multiline textbox that needs a name from aria-label, from aria-labelledby or from the form field around it.',
  ),
  render: () => ({
    props: shared,
    template: `
      <div [style]="column">
        <div><span [style]="caption">aria-label</span><andes-rich-text-editor aria-label="Meeting notes" [compact]="true" minHeight="4rem" /></div>
        <div>
          <span id="notes-label" [style]="caption">aria-labelledby points at this caption</span>
          <andes-rich-text-editor aria-labelledby="notes-label" [compact]="true" minHeight="4rem" />
        </div>
      </div>`,
  }),
};

/** The toolbar pattern. */
export const ToolbarPattern: Story = {
  name: 'Toolbar keyboard pattern',
  parameters: about(
    'The toolbar is one tab stop, the arrow keys, Home and End move along it, Escape returns to the text, and Alt+F10 goes from the text to the bar.',
  ),
  render: () => ({
    props: shared,
    template: `
      <div [style]="column">
        <andes-rich-text-editor aria-label="Keyboard" value="<p>Click here, then press Alt+F10.</p>" />
        <span [style]="muted">Tab reaches the toolbar once, then the text. Controls that cannot be used are skipped.</span>
      </div>`,
  }),
};

/** Announcements. */
export const Announcements: Story = {
  name: 'Announcements',
  parameters: about(
    'Formatting changes are announced through a polite live region, as in bold on, heading 2, link added or undone, because the text itself does not change.',
  ),
  render: () => ({
    props: {
      ...shared,
      html: signal(
        '<p>Select this text and press Ctrl+B with a screen reader running.</p>',
      ),
    },
    template: `<div [style]="column"><andes-rich-text-editor aria-label="Announced" [(value)]="html" /></div>`,
  }),
};

/** Translated texts. */
export const Translated: Story = {
  name: 'Translated texts',
  parameters: about(
    'The labels input replaces any of the editor texts, the button names, the menu entries, the announcements and the keyboard hint, so the editor can speak the language of the page.',
  ),
  render: () => ({
    props: {
      ...shared,
      spanish: {
        toolbar: 'Formato de texto',
        undo: 'Deshacer',
        redo: 'Rehacer',
        blockType: 'Estilo de texto',
        paragraph: 'Párrafo',
        heading1: 'Título 1',
        heading2: 'Título 2',
        heading3: 'Título 3',
        quote: 'Cita',
        bulletList: 'Lista con viñetas',
        orderedList: 'Lista numerada',
        taskList: 'Lista de tareas',
        codeBlock: 'Bloque de código',
        divider: 'Separador',
        bold: 'Negrita',
        italic: 'Cursiva',
        underline: 'Subrayado',
        strike: 'Tachado',
        code: 'Código',
        link: 'Enlace',
        linkUrl: 'Dirección del enlace',
        linkApply: 'Aplicar',
        linkRemove: 'Quitar enlace',
        linkCancel: 'Cancelar',
        linkInvalid: 'Escribe un enlace web, de correo o de teléfono.',
        tabHint: 'Pulsa Escape y luego Tab para salir del editor.',
        on: 'activada',
        off: 'desactivada',
      },
      html: signal('<p>Un editor con los textos en español.</p>'),
    },
    template: `<div [style]="column"><andes-rich-text-editor aria-label="Notas" [labels]="spanish" [(value)]="html" /></div>`,
  }),
};

/** Right to left. */
export const RightToLeft: Story = {
  name: 'Right to left',
  parameters: {
    dir: 'rtl',
    ...about(
      'In a right-to-left page the toolbar arrows are reversed, lists, quotes and markers mirror, and every block takes its direction from its own text.',
    ),
  },
  render: () => ({
    props: {
      ...shared,
      html: signal(
        '<h2>مرحبا</h2><p>هذا محرر نصوص غني يدعم الكتابة من اليمين إلى اليسار.</p><ul><li>أولاً</li><li>ثانياً</li></ul><blockquote><p>اقتباس</p></blockquote>',
      ),
    },
    template: `<div dir="rtl" [style]="column"><andes-rich-text-editor aria-label="Arabic" [(value)]="html" /></div>`,
  }),
};

/** Mixed directions. */
export const MixedDirections: Story = {
  name: 'Mixed directions',
  parameters: about(
    'Each block sets its direction from its first strong character, so English and Arabic lines can share one document and each one lines up the way it reads.',
  ),
  render: () => ({
    props: {
      ...shared,
      html: signal(
        '<p>This paragraph is left to right.</p><p>هذه الفقرة من اليمين إلى اليسار.</p><ul><li>Left to right item</li><li>عنصر من اليمين</li></ul>',
      ),
    },
    template: `<div [style]="column"><andes-rich-text-editor aria-label="Mixed" [(value)]="html" /></div>`,
  }),
};

/** Reduced motion and contrast. */
export const Contrast: Story = {
  name: 'Focus and forced colors',
  parameters: about(
    'The focus ring follows the keyboard into the toolbar and the text, and in forced-colors mode it becomes a system outline that stays visible.',
  ),
  render: () => ({
    props: shared,
    template: `<div [style]="column"><andes-rich-text-editor aria-label="Focus" value="<p>Tab into this editor.</p>" [compact]="true" /></div>`,
  }),
};
