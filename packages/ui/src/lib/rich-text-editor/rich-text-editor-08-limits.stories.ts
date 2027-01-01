import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  shared,
  withDescription,
  withRichTextKit,
} from '../../testing/rich-text-story-kit';
import { AndesRichTextEditor } from './rich-text-editor';

/* The character counter and its two kinds of limit. */

const meta: Meta<AndesRichTextEditor> = {
  title: 'Data Entry/Rich Text Editor/Character count',
  component: AndesRichTextEditor,
  decorators: [withDescription, withRichTextKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesRichTextEditor>;

/** A counter. */
export const Counter: Story = {
  name: 'Counter',
  parameters: about(
    'The counter shows how many characters the text holds, counting a line break between blocks as one, and it is read out when the editor is focused.',
  ),
  render: () => ({
    props: shared,
    template: `<div [style]="column"><andes-rich-text-editor aria-label="Counted" [showCount]="true" placeholder="Type to count" minHeight="6rem" /></div>`,
  }),
};

/** A hard limit. */
export const HardLimit: Story = {
  name: 'Hard limit',
  parameters: about(
    'With maxLength, typing, pasting and Enter stop at the limit, and a paste is cut to the room that is left.',
  ),
  render: () => ({
    props: shared,
    template: `<div [style]="column"><andes-rich-text-editor aria-label="Limited" [maxLength]="80" [showCount]="true" placeholder="At most 80 characters" minHeight="6rem" /></div>`,
  }),
};

/** A soft limit. */
export const SoftLimit: Story = {
  name: 'Soft limit',
  parameters: about(
    'With countMax typing is never blocked, but past the limit the counter turns red and the editor is marked invalid.',
  ),
  render: () => ({
    props: shared,
    template: `<div [style]="column"><andes-rich-text-editor aria-label="Soft limit" [countMax]="40" [showCount]="true" value="<p>This text is already longer than the forty characters allowed.</p>" minHeight="6rem" /></div>`,
  }),
};

/** A custom count format. */
export const CountFormat: Story = {
  name: 'Count format',
  parameters: about(
    'The counter text can be written by a function, for instance to show how many characters are left instead of how many are used.',
  ),
  render: () => ({
    props: {
      ...shared,
      left: (info: { count: number; maxLength: number | undefined }) =>
        `${(info.maxLength ?? 0) - info.count} left`,
    },
    template: `<div [style]="column"><andes-rich-text-editor aria-label="Remaining" [countMax]="60" [showCount]="true" [countFormatter]="left" minHeight="6rem" /></div>`,
  }),
};

/** A custom way to count. */
export const CountStrategy: Story = {
  name: 'Counting words',
  parameters: about(
    'A count strategy replaces how the text is measured, so the same limit can count words instead of characters.',
  ),
  render: () => ({
    props: {
      ...shared,
      words: (text: string) => text.split(/\s+/).filter(Boolean).length,
      label: (info: { count: number; maxLength: number | undefined }) =>
        `${info.count}/${info.maxLength} words`,
      html: signal(''),
    },
    template: `<div [style]="column"><andes-rich-text-editor aria-label="Words" [(value)]="html" [countMax]="25" [countStrategy]="words" [countFormatter]="label" [showCount]="true" placeholder="Up to 25 words" minHeight="6rem" /></div>`,
  }),
};
