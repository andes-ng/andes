import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import {
  about,
  stack,
  withDescription,
  withTypographyKit,
} from '../../testing/typography-story-kit';
import { AndesText } from './text';

/* Editing in place: saving, the field, the trigger and control from outside. */

const meta: Meta<AndesText> = {
  title: 'General/Typography/Editing',
  component: AndesText,
  decorators: [withDescription, withTypographyKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesText>;

export const Editable: Story = {
  parameters: about(
    'The pencil opens a field with the current text. Enter or leaving the field saves, Escape cancels.',
  ),
  render: () => ({
    props: { name: signal('Q3 collections report'), saved: signal('') },
    template: `<div style="${stack}">
      <andes-text editable [(text)]="name" (save)="saved.set($event)">Q3 collections report</andes-text>
      <andes-text type="secondary" size="sm">Saved value: {{ saved() || 'nothing yet' }}</andes-text>
    </div>`,
  }),
};

export const TitlesAndParagraphs: Story = {
  parameters: about(
    'The field takes the look of the text it edits. `maxLength` shows a counter and `autoSize` bounds the rows.',
  ),
  render: () => ({
    template: `<div style="${stack}">
      <andes-title [level]="2" editable>Weekly cash forecast</andes-title>
      <andes-paragraph [editable]="{ maxLength: 160, autoSize: { minRows: 2, maxRows: 5 }, label: 'Edit note' }">Projected inflows assume customers pay on the due date. Update the figures every Monday.</andes-paragraph>
    </div>`,
  }),
};

export const Triggers: Story = {
  parameters: about(
    '`triggerType` chooses the pencil, the text itself (click, or Enter once focused) or both.',
  ),
  render: () => ({
    template: `<div style="${stack}">
      <andes-text [editable]="{ triggerType: 'icon' }">Pencil only</andes-text>
      <andes-text [editable]="{ triggerType: 'text' }">Click this text to rename it</andes-text>
      <andes-text [editable]="{ triggerType: 'both' }">Pencil or the text</andes-text>
    </div>`,
  }),
};

export const Events: Story = {
  parameters: about(
    '`(edit)`, `(editChange)`, `(save)` and `(editCancel)` report each step.',
  ),
  render: () => ({
    props: { last: signal('nothing yet') },
    template: `<div style="${stack}">
      <andes-text editable
        (edit)="last.set('opened with ' + $event)"
        (editChange)="last.set('typing ' + $event)"
        (save)="last.set('saved ' + $event)"
        (editCancel)="last.set('cancelled')">Draft name</andes-text>
      <andes-text type="secondary" size="sm">Last event: {{ last() }}</andes-text>
    </div>`,
  }),
};

export const OpenedFromOutside: Story = {
  parameters: about(
    '`[(editing)]` lets something else open the field, such as a menu item.',
  ),
  render: () => ({
    props: { open: signal(false) },
    template: `<div style="${stack}">
      <andes-link href="#" (click)="$event.preventDefault(); open.set(true)">Rename the report</andes-link>
      <andes-text [(editing)]="open" [editable]="{ triggerType: 'text' }">Q3 collections report</andes-text>
    </div>`,
  }),
};

export const Validated: Story = {
  parameters: about(
    '`validate` is asked about a changed draft before it is saved. The reason it returns is shown under the field, which stays open until the value passes or Escape cancels.',
  ),
  render: () => ({
    props: {
      edit: {
        fieldLabel: 'Report name',
        validate: (value: string) =>
          value.trim() ? null : 'Write a name for the report',
      },
    },
    template: `<div style="${stack}">
      <andes-text [editable]="edit">Q3 collections report</andes-text>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Edit' }));
    await userEvent.clear(canvas.getByRole('textbox'));
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('alert')).toHaveTextContent(
      'Write a name for the report',
    );
  },
};

export const ValidatedLater: Story = {
  parameters: about(
    'A `validate` that returns a promise makes the field wait, read-only. Escape still cancels, and a late answer is ignored. Try the name "Taken".',
  ),
  render: () => ({
    props: {
      edit: {
        validatingLabel: 'Checking the name',
        validate: (value: string) =>
          new Promise<string | null>((resolve) =>
            setTimeout(
              () => resolve(value === 'Taken' ? 'That name is taken' : null),
              1500,
            ),
          ),
      },
    },
    template: `<div style="${stack}">
      <andes-text [editable]="edit">Q3 collections report</andes-text>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Edit' }));
    await userEvent.clear(canvas.getByRole('textbox'));
    await userEvent.type(canvas.getByRole('textbox'), 'Taken{Enter}');
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'Checking the name',
    );
    await expect(canvas.getByRole('textbox')).toHaveAttribute(
      'aria-busy',
      'true',
    );
  },
};

export const DoubleClick: Story = {
  parameters: about(
    '`openOnDoubleClick` also opens the field on a double click on the text. The pencil and the keyboard stay as they were.',
  ),
  render: () => ({
    props: { edit: { openOnDoubleClick: true } },
    template: `<div style="${stack}">
      <andes-title [level]="3" [editable]="edit">Double click to rename</andes-title>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.dblClick(canvas.getByRole('heading'));
    await expect(canvas.getByRole('textbox')).toHaveValue(
      'Double click to rename',
    );
  },
};
