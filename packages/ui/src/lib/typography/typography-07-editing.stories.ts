import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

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
