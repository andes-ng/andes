import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  COLUMNS,
  DOCUMENT_TEMPLATE,
  documents,
  lines,
  withDescription,
  withMasonryKit,
} from '../../testing/masonry-story-kit';
import { AndesMasonry } from './masonry';

const meta: Meta<AndesMasonry> = {
  title: 'Layout/Masonry/Accessibility and direction',
  component: AndesMasonry,
  tags: ['autodocs'],
  decorators: [withDescription, withMasonryKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesMasonry>;

export const NamedList: Story = {
  name: 'A named list',
  parameters: about(
    'The masonry is a list that keeps source order in the page, so give it an `aria-label` that says what it holds.',
  ),
  render: () => ({
    props: { items: documents(6), lines },
    template: `
      <andes-masonry ${COLUMNS} aria-label="Open documents" sequential [items]="items" [itemTemplate]="doc" />
      ${DOCUMENT_TEMPLATE}`,
  }),
};

export const RightToLeft: Story = {
  name: 'Right to left',
  parameters: about(
    'Under a right-to-left direction the first column is the one on the right.',
  ),
  render: () => ({
    props: { items: documents(6), lines },
    template: `
      <div dir="rtl">
        <andes-masonry ${COLUMNS} [items]="items" [itemTemplate]="doc" />
      </div>
      ${DOCUMENT_TEMPLATE}`,
  }),
};
