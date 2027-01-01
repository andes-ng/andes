import { signal } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  link,
  shared,
  withDescription,
  withRichTextKit,
} from '../../testing/rich-text-story-kit';
import { AndesRichTextEditor } from './rich-text-editor';

/* The editor as a form control: a field, validation, ngModel, a submit shortcut. */

const meta: Meta<AndesRichTextEditor> = {
  title: 'Data Entry/Rich Text Editor/Forms',
  component: AndesRichTextEditor,
  decorators: [withDescription, withRichTextKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesRichTextEditor>;

/** In a form field. */
export const InAField: Story = {
  name: 'In a form field',
  parameters: about(
    'Inside a form field the editor takes the label, the hint, the required mark and the error message, and names its textbox through them.',
  ),
  render: () => ({
    props: {
      ...shared,
      group: new FormGroup({
        body: new FormControl('', {
          nonNullable: true,
          validators: [Validators.required],
        }),
      }),
    },
    template: `
      <div [style]="column">
        <form andesForm [formGroup]="group">
          <andes-form-field label="Description" [required]="true">
            <andes-rich-text-editor formControlName="body" placeholder="Describe the change" minHeight="8rem" />
            <andes-form-description>Formatting is optional.</andes-form-description>
            <andes-form-error />
          </andes-form-field>
        </form>
      </div>`,
  }),
};

/** Validation. */
export const Validation: Story = {
  name: 'Validation',
  parameters: about(
    'An empty document has the empty string as its value, so Validators.required fails until something is written, and the error shows once the field is touched.',
  ),
  render: () => {
    const control = new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(20)],
    });
    return {
      props: { ...shared, control, group: new FormGroup({ body: control }) },
      template: `
        <div [style]="column">
          <form andesForm [formGroup]="group">
            <andes-form-field label="Summary" [required]="true">
              <andes-rich-text-editor formControlName="body" placeholder="At least 20 characters of markup" minHeight="6rem" />
              <andes-form-error />
            </andes-form-field>
          </form>
          <span [style]="muted">Valid: {{ control.valid }}, touched: {{ control.touched }}, dirty: {{ control.dirty }}</span>
        </div>`,
    };
  },
};

/** Template-driven. */
export const NgModel: Story = {
  name: 'ngModel',
  parameters: about(
    'ngModel reads and writes the value in the format the editor uses, here Markdown.',
  ),
  render: () => ({
    props: { ...shared, model: '# Heading\n\nSome **markdown**.' },
    template: `
      <div [style]="split">
        <andes-rich-text-editor aria-label="Markdown model" format="markdown" [(ngModel)]="model" minHeight="8rem" />
        <pre [style]="mono">{{ model }}</pre>
      </div>`,
  }),
};

/** Disabled by the form. */
export const DisabledByForm: Story = {
  name: 'Disabled by the form',
  parameters: about(
    'Disabling the control disables the textbox and the toolbar, and enabling it brings both back with the content kept.',
  ),
  render: () => {
    const control = new FormControl('<p>Controlled by a form control.</p>', {
      nonNullable: true,
    });
    return {
      props: { ...shared, control },
      template: `
        <div [style]="column">
          <andes-rich-text-editor aria-label="Controlled" [formControl]="control" minHeight="5rem" />
          <div [style]="row">
            <andes-button size="sm" variant="outline" (click)="control.disable()">Disable</andes-button>
            <andes-button size="sm" variant="outline" (click)="control.enable()">Enable</andes-button>
          </div>
        </div>`,
    };
  },
};

/** Submitting. */
export const Submit: Story = {
  name: 'Submit with Ctrl or Cmd+Enter',
  parameters: about(
    'The submitted event fires with the value on Ctrl or Cmd plus Enter, which is how a composer sends without leaving the keyboard.',
  ),
  render: () => ({
    props: { ...shared, sent: signal<string[]>([]) },
    template: `
      <div [style]="column">
        <andes-rich-text-editor aria-label="Message" placeholder="Write, then press Ctrl+Enter" minHeight="5rem" [compact]="true"
          (submitted)="sent.update(list => [...list, $event])" />
        <pre [style]="mono">{{ sent().length ? sent().join('\\n') : 'Nothing sent yet' }}</pre>
      </div>`,
  }),
};

/** Format changes. */
export const FormatEvents: Story = {
  name: 'Format changes',
  parameters: about(
    'The formatChange event reports the marks, the block kind and the link under the caret each time they change, for a custom toolbar or a status line.',
  ),
  render: () => ({
    props: {
      ...shared,
      caret: signal(''),
      sample: `<p>Move the caret through <strong>bold</strong> and ${link('https://example.com', 'linked')} text.</p>`,
    },
    template: `
      <div [style]="column">
        <andes-rich-text-editor aria-label="Status" [value]="sample"
          (formatChange)="caret.set(($event.block) + ' | marks: ' + ($event.marks.join(', ') || 'none') + ' | link: ' + ($event.link || 'none'))" />
        <span [style]="muted">{{ caret() }}</span>
      </div>`,
  }),
};
