import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { HERO_SRC, LOGO_SRC } from '../../testing/rich-text-document-kit';
import {
  about,
  shared,
  withDescription,
  withRichTextKit,
} from '../../testing/rich-text-story-kit';
import { AndesRichTextEditor } from './rich-text-editor';
import type { AndesRichTextUploadHandler } from './rich-text-editor-types';

/* Images: inserting, uploading, resizing, aligning, captions and alternative text. */

const meta: Meta<AndesRichTextEditor> = {
  title: 'Data Entry/Rich Text Editor/Images',
  component: AndesRichTextEditor,
  decorators: [withDescription, withRichTextKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesRichTextEditor>;

const FIGURES = `<p>Click an image to select it: drag a side handle to resize it, and use the bar above it to align it, set its width, its alternative text, caption and link, replace or remove it.</p><figure data-align="center"><im${'g'} src="${HERO_SRC}" alt="Mountain road at dawn" width="420"><figcaption>The road to Huaraz</figcaption></figure><p>An image without alternative text is flagged until it has one:</p><figure data-align="left"><im${'g'} src="${LOGO_SRC}" alt="" width="64"></figure><p>Text after the images.</p>`;

/** Images in the text. */
export const ImageBasics: Story = {
  name: 'Images in the text',
  parameters: about(
    'With images on, the toolbar inserts an image by upload, drop or address, and a selected image gets resize handles and a bar for alignment, width, alternative text, caption, link, replace and remove.',
  ),
  render: () => ({
    props: { ...shared, doc: signal(FIGURES) },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Article" [images]="true" [(value)]="doc" minHeight="16rem" />
        <pre [style]="mono">{{ shortData(doc()) }}</pre>
      </div>`,
  }),
};

/** Wrapping text around an image. */
export const ImageWrap: Story = {
  name: 'Text wrapping an image',
  parameters: about(
    'An image aligned to wrap floats at the start of the text so the paragraphs flow beside it, which suits a portrait or a small product photo.',
  ),
  render: () => ({
    props: {
      ...shared,
      doc: signal(
        `<figure data-align="float-left"><im${'g'} src="${LOGO_SRC}" alt="Northwind Andes logo" width="96"></figure><p>Northwind Andes plans safe routes for delivery fleets across the Andes. Its planners combine road reports, weather and altitude to choose the safest road for each truck, and its drivers get the plan on their phone before they leave.</p><p>Since 2019 the company has planned more than two million kilometres of routes.</p>`,
      ),
    },
    template: `
      <div [style]="column">
        <andes-rich-text-editor aria-label="About us" [images]="true" [(value)]="doc" minHeight="12rem" />
      </div>`,
  }),
};

const slowUpload: AndesRichTextUploadHandler = (
  _file,
  { signal: abort, progress },
) =>
  new Promise((resolve, reject) => {
    let done = 0;
    const timer = setInterval(() => {
      done += 0.2;
      progress(done);
      if (done >= 1) {
        clearInterval(timer);
        resolve(HERO_SRC);
      }
    }, 300);
    abort.addEventListener('abort', () => {
      clearInterval(timer);
      reject(new Error('cancelled'));
    });
  });

/** Uploading with progress. */
export const ImageUpload: Story = {
  name: 'Upload with progress and cancel',
  parameters: about(
    'An upload handler receives each chosen, dropped or pasted image with a progress callback and an abort signal, and the editor shows the progress with a cancel button and inserts the address it resolves to.',
  ),
  render: () => ({
    props: {
      ...shared,
      doc: signal('<p>Choose, drop or paste an image here.</p>'),
      upload: slowUpload,
      errors: signal<string[]>([]),
    },
    template: `
      <div [style]="column">
        <andes-rich-text-editor
          aria-label="Upload"
          [images]="true"
          [uploadHandler]="upload"
          [imageMaxSize]="2000000"
          [(value)]="doc"
          (imageError)="errors.update(list => [...list, $event])"
          minHeight="10rem"
        />
        @for (error of errors(); track $index) { <span [style]="muted">{{ error }}</span> }
      </div>`,
  }),
};

/** Images in Markdown. */
export const ImageMarkdown: Story = {
  name: 'Images in Markdown',
  parameters: about(
    'In the Markdown format an image is a line of its own with its caption as the title, and it reads back as the same image.',
  ),
  render: () => ({
    props: {
      ...shared,
      md: signal(
        '# Field report\n\n![Mountain road at dawn](' +
          HERO_SRC +
          ' "The road to Huaraz")\n\nThe road was clear all day.',
      ),
    },
    template: `
      <div [style]="split">
        <andes-rich-text-editor aria-label="Markdown" format="markdown" [images]="true" [(value)]="md" minHeight="12rem" />
        <pre [style]="mono">{{ shortData(md()) }}</pre>
      </div>`,
  }),
};
