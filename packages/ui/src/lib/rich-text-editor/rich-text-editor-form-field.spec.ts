import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import {
  itBindsToTheField,
  touchFirst,
} from '../../testing/form-field-contract';
import { AndesForm } from '../form-field/form';
import { AndesFormDescription } from '../form-field/form-description';
import { AndesFormField } from '../form-field/form-field';
import { AndesRichTextEditor } from './rich-text-editor';

@Component({
  selector: 'andes-test-rich-text-field-host',
  imports: [
    ReactiveFormsModule,
    AndesForm,
    AndesFormField,
    AndesFormDescription,
    AndesRichTextEditor,
  ],
  template: `<form
    andesForm
    [formGroup]="group"
    size="lg"
    variant="filled"
    [disabled]="disabled()"
  >
    <andes-form-field label="Label">
      <andes-rich-text-editor formControlName="value" />
      <andes-form-description>Hint</andes-form-description>
    </andes-form-field>
  </form>`,
})
class FieldHost {
  readonly disabled = signal(false);
  readonly group = new FormGroup({
    value: new FormControl<unknown>(null, Validators.required),
  });
}

describe('AndesRichTextEditor in a form field', () => {
  itBindsToTheField(
    () => TestBed.createComponent(FieldHost),
    'andes-rich-text-editor',
    {
      idTarget: '[role="textbox"]',
      // A contenteditable element cannot be the target of `<label for>`: it is named by
      // `aria-labelledby` instead.
      labelable: false,
      invalid: '[role="textbox"]',
      required: (c) =>
        c.querySelector('[role="textbox"]')?.getAttribute('aria-required') ===
        'true',
      size: (c) => c.getAttribute('data-size'),
      variant: (c) => c.getAttribute('data-variant'),
      disabled: (c) =>
        c.querySelector('[role="textbox"]')?.getAttribute('aria-disabled') ===
        'true',
      touch: touchFirst('[role="textbox"]'),
    },
  );
});
