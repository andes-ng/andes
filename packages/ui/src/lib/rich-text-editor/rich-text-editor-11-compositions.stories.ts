import { computed, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  link,
  SAMPLE_MARKDOWN,
  shared,
  withDescription,
  withRichTextKit,
} from '../../testing/rich-text-story-kit';
import { AndesRichTextEditor } from './rich-text-editor';
import { andesRichTextToHtml } from './rich-text-html';
import { andesRichTextFromMarkdown } from './rich-text-markdown';

/* The editor inside other pieces of UI. */

const meta: Meta<AndesRichTextEditor> = {
  title: 'Data Entry/Rich Text Editor/Compositions',
  component: AndesRichTextEditor,
  decorators: [withDescription, withRichTextKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesRichTextEditor>;

/** A comment box. */
export const CommentComposer: Story = {
  name: 'Comment composer',
  parameters: about(
    'A compact editor with its bar below the text and a send button in the slot is a comment box that sends with Ctrl or Cmd plus Enter.',
  ),
  render: () => ({
    props: {
      ...shared,
      html: signal(''),
      comments: signal<string[]>([
        '<p>Looks <strong>great</strong>, ship it.</p>',
      ]),
    },
    template: `
      <div [style]="column">
        @for (comment of comments(); track $index) {
        <div [style]="card" style="padding: 0.75rem; display: flex; align-items: flex-start; gap: 0.5rem;">
          <andes-avatar size="sm"><andes-avatar-fallback>AB</andes-avatar-fallback></andes-avatar>
          <andes-rich-text-editor aria-label="Comment {{ $index + 1 }}" [value]="comment" [readonly]="true" [toolbar]="false" variant="borderless" minHeight="0" style="flex: 1; --andes-rich-text-padding: 0.0625rem 0.25rem;" />
        </div>
        }
        <andes-rich-text-editor aria-label="New comment" [(value)]="html" toolbarPosition="bottom" [compact]="true"
          placeholder="Leave a comment" minHeight="4rem"
          (submitted)="comments.update(list => [...list, $event]); html.set('')">
          <andes-button slot="toolbar-end" size="sm" [disabled]="html() === ''" (click)="comments.update(list => [...list, html()]); html.set('')">Comment</andes-button>
        </andes-rich-text-editor>
      </div>`,
  }),
};

/** A note with a title. */
export const NoteWithTitle: Story = {
  name: 'Note with a title',
  parameters: about(
    'A single-line input above an editor makes a note, and the tag list shows what the body holds as it changes.',
  ),
  render: () => {
    const body = signal('<p>Start writing...</p>');
    return {
      props: {
        ...shared,
        title: signal('Weekly sync'),
        body,
        kinds: computed(() => {
          const html = body();
          return [
            html.includes('<h') && 'Headings',
            html.includes('<li') && 'Lists',
            html.includes('href=') && 'Links',
            html.includes('<pre') && 'Code',
          ].filter(Boolean) as string[];
        }),
      },
      template: `
        <div [style]="column">
          <andes-input aria-label="Title" [(value)]="title" size="lg" />
          <andes-rich-text-editor aria-label="Body" [(value)]="body" minHeight="12rem" />
          <div [style]="row">
            @for (kind of kinds(); track kind) { <andes-tag>{{ kind }}</andes-tag> }
            @if (kinds().length === 0) { <span [style]="muted">Plain text so far</span> }
          </div>
        </div>`,
    };
  },
};

/** Source and preview. */
export const MarkdownPreview: Story = {
  name: 'Markdown with a preview',
  parameters: about(
    'A Markdown editor beside a read-only view of the same document written as HTML makes a live preview with no extra code.',
  ),
  render: () => {
    const md = signal(SAMPLE_MARKDOWN);
    return {
      props: {
        ...shared,
        md,
        rendered: computed(() =>
          andesRichTextToHtml(andesRichTextFromMarkdown(md())),
        ),
      },
      template: `
        <div [style]="split">
          <div><span [style]="caption">Markdown</span><andes-rich-text-editor aria-label="Source" format="markdown" [(value)]="md" minHeight="14rem" /></div>
          <div><span [style]="caption">Preview</span><andes-rich-text-editor aria-label="Preview" [value]="rendered()" [readonly]="true" [toolbar]="false" variant="filled" minHeight="14rem" /></div>
        </div>`,
    };
  },
};

/** An edit and reading mode. */
export const EditToggle: Story = {
  name: 'Edit and read modes',
  parameters: about(
    'One editor switches between reading and editing by its readonly input, keeping the same document and the same layout.',
  ),
  render: () => ({
    props: {
      ...shared,
      html: signal(
        `<h2>Meeting notes</h2><p>Agenda, decisions and ${link('https://example.com', 'links')}.</p>`,
      ),
      editing: signal(false),
    },
    template: `
      <div [style]="column">
        <andes-switch [(checked)]="editing">Edit</andes-switch>
        <andes-rich-text-editor aria-label="Notes" [(value)]="html" [readonly]="!editing()" [toolbar]="editing()" [variant]="editing() ? 'outlined' : 'borderless'" />
      </div>`,
  }),
};

/** A form with several fields. */
export const FeedbackForm: Story = {
  name: 'Feedback form',
  parameters: about(
    'The editor sits among ordinary fields in a form, validated and disabled with them, and posts its value with the rest.',
  ),
  render: () => ({
    props: {
      ...shared,
      sent: signal(''),
      subject: signal(''),
      body: signal(''),
    },
    template: `
      <div [style]="column">
        <andes-input aria-label="Subject" placeholder="Subject" [(value)]="subject" />
        <andes-rich-text-editor aria-label="Details" [(value)]="body" placeholder="What happened?" minHeight="9rem" />
        <div [style]="row">
          <andes-button [disabled]="!subject() || !body()" (click)="sent.set(subject() + ': ' + body())">Send feedback</andes-button>
          <andes-badge>{{ sent() ? 'Sent' : 'Draft' }}</andes-badge>
        </div>
      </div>`,
  }),
};
