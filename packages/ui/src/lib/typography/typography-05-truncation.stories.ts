import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fireEvent, userEvent, waitFor, within } from 'storybook/test';

import {
  about,
  LONG_TEXT,
  stack,
  withDescription,
  withTypographyKit,
} from '../../testing/typography-story-kit';
import { AndesText } from './text';

/* One line or several rows, the toggle that opens them and the popup with the full text. */

const meta: Meta<AndesText> = {
  title: 'General/Typography/Truncation',
  component: AndesText,
  decorators: [withDescription, withTypographyKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesText>;

export const OneLine: Story = {
  parameters: about(
    'Cut with an ellipsis. `(truncated)` reports whether it is cut, and the popup appears on hover only then.',
  ),
  render: () => ({
    props: { cut: signal(false) },
    template: `<div style="${stack} width: 24rem;">
      <andes-text [ellipsis]="{ tooltip: true }" (truncated)="cut.set($event)">${LONG_TEXT}</andes-text>
      <andes-text type="secondary" size="sm">{{ cut() ? 'Cut off' : 'Fits' }}</andes-text>
      <andes-title [level]="3" [ellipsis]="{ tooltip: true }">Consolidated statement of receivables for the fiscal year</andes-title>
    </div>`,
  }),
};

export const Rows: Story = {
  parameters: about('A fixed number of rows, for cards and summaries.'),
  render: () => ({
    template: `<div style="${stack} width: 24rem;">
      <andes-paragraph [ellipsis]="{ rows: 2, tooltip: true }">${LONG_TEXT}</andes-paragraph>
      <andes-paragraph [ellipsis]="{ rows: 3 }">${LONG_TEXT}</andes-paragraph>
    </div>`,
  }),
};

export const Expandable: Story = {
  parameters: about(
    '`expanded` is two-way, so the toggle can be driven from outside, and its labels can be replaced.',
  ),
  render: () => ({
    props: { isExpanded: signal(false) },
    template: `<div style="${stack} width: 24rem;">
      <andes-paragraph [ellipsis]="{ rows: 2, expandable: true }" [(expanded)]="isExpanded">${LONG_TEXT}</andes-paragraph>
      <andes-text type="secondary" size="sm">{{ isExpanded() ? 'Expanded' : 'Collapsed' }}</andes-text>
      <andes-paragraph [ellipsis]="{ rows: 2, expandable: true, expandText: 'Show more', collapseText: 'Show less' }">${LONG_TEXT}</andes-paragraph>
    </div>`,
  }),
};

export const ShortText: Story = {
  parameters: about(
    'A text that fits gets no toggle and no popup, even when both are on.',
  ),
  render: () => ({
    template: `<div style="width: 24rem;">
      <andes-paragraph [ellipsis]="{ rows: 2, expandable: true, tooltip: true }">Paid in full.</andes-paragraph>
    </div>`,
  }),
};

export const PopupByKeyboardAndPointer: Story = {
  parameters: about(
    'A cut text takes the focus, which opens the popup; Escape closes it. The pointer can move onto the popup without losing it.',
  ),
  render: () => ({
    template: `<div style="padding-block-start: 6rem; width: 24rem;">
      <andes-text [ellipsis]="{ tooltip: true }">${LONG_TEXT}</andes-text>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await waitFor(() =>
      expect(canvasElement.querySelector('[tabindex="0"]')).toBeTruthy(),
    );
    await userEvent.tab();
    await waitFor(() => expect(body.getByRole('tooltip')).toBeVisible());
    // The overlay reads the key code, which a simulated keystroke leaves empty.
    await fireEvent.keyDown(canvasElement.ownerDocument.body, {
      key: 'Escape',
      keyCode: 27,
    });
    await waitFor(() => expect(body.queryByRole('tooltip')).toBeNull());
  },
};
