import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  link,
  shared,
  withDescription,
  withRichTextKit,
} from '../../testing/rich-text-story-kit';
import { AndesRichTextEditor } from './rich-text-editor';

/* Sizes, variants, status, states, heights and the custom properties. */

const meta: Meta<AndesRichTextEditor> = {
  title: 'Data Entry/Rich Text Editor/Appearance and states',
  component: AndesRichTextEditor,
  decorators: [withDescription, withRichTextKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesRichTextEditor>;

const HTML = '<p>The quick brown fox jumps over the lazy dog.</p>';

/** Sizes. */
export const Sizes: Story = {
  name: 'Sizes',
  parameters: about(
    'Three sizes change the padding and the type of the writing area, and a size set on the enclosing form applies to every editor in it.',
  ),
  render: () => ({
    props: shared,
    template: `
      <div [style]="column">
        <div><span [style]="caption">Small</span><andes-rich-text-editor aria-label="Small" size="sm" value="${HTML}" [compact]="true" minHeight="4rem" /></div>
        <div><span [style]="caption">Medium</span><andes-rich-text-editor aria-label="Medium" size="md" value="${HTML}" [compact]="true" minHeight="4rem" /></div>
        <div><span [style]="caption">Large</span><andes-rich-text-editor aria-label="Large" size="lg" value="${HTML}" [compact]="true" minHeight="4rem" /></div>
      </div>`,
  }),
};

/** Variants. */
export const Variants: Story = {
  name: 'Variants',
  parameters: about(
    'The outlined, filled and borderless variants share one layout and differ only in how the field is drawn.',
  ),
  render: () => ({
    props: shared,
    template: `
      <div [style]="column">
        <div><span [style]="caption">Outlined</span><andes-rich-text-editor aria-label="Outlined" variant="outlined" value="${HTML}" [compact]="true" minHeight="4rem" /></div>
        <div><span [style]="caption">Filled</span><andes-rich-text-editor aria-label="Filled" variant="filled" value="${HTML}" [compact]="true" minHeight="4rem" /></div>
        <div><span [style]="caption">Borderless</span><andes-rich-text-editor aria-label="Borderless" variant="borderless" value="${HTML}" [compact]="true" minHeight="4rem" /></div>
      </div>`,
  }),
};

/** Status. */
export const Status: Story = {
  name: 'Status',
  parameters: about(
    'An error status paints the border and the ring red and marks the textbox invalid, and a warning paints them amber.',
  ),
  render: () => ({
    props: shared,
    template: `
      <div [style]="column">
        <div><span [style]="caption">Error</span><andes-rich-text-editor aria-label="Error" status="error" value="${HTML}" [compact]="true" minHeight="4rem" /></div>
        <div><span [style]="caption">Warning</span><andes-rich-text-editor aria-label="Warning" status="warning" value="${HTML}" [compact]="true" minHeight="4rem" /></div>
      </div>`,
  }),
};

/** Read-only. */
export const ReadOnly: Story = {
  name: 'Read-only',
  parameters: about(
    'A read-only editor stays in the tab order and keeps its text selectable and its links working, but cannot be changed and has no active toolbar.',
  ),
  render: () => ({
    props: {
      ...shared,
      html: signal(
        `<h2>Read me</h2><p>Select this text, ${link('https://example.com', 'follow this link')} or tab to it.</p><ul data-task-list><li data-checked="true">Tasks cannot be toggled</li></ul>`,
      ),
    },
    template: `<div [style]="column"><andes-rich-text-editor aria-label="Read-only" [(value)]="html" [readonly]="true" /></div>`,
  }),
};

/** Disabled. */
export const Disabled: Story = {
  name: 'Disabled',
  parameters: about(
    'A disabled editor is dimmed, out of the tab order and announced as disabled, and its links do not open.',
  ),
  render: () => ({
    props: shared,
    template: `<div [style]="column"><andes-rich-text-editor aria-label="Disabled" [disabled]="true" value="${HTML}" /></div>`,
  }),
};

/** Heights. */
export const Heights: Story = {
  name: 'Heights',
  parameters: about(
    'The writing area starts at minHeight, grows with its content up to maxHeight and scrolls from there, and height fixes it.',
  ),
  render: () => ({
    props: {
      ...shared,
      long: signal(
        Array.from(
          { length: 12 },
          (_, i) => `<p>Line ${i + 1} of a long document.</p>`,
        ).join(''),
      ),
    },
    template: `
      <div [style]="column">
        <div><span [style]="caption">minHeight 3rem</span><andes-rich-text-editor aria-label="Short" minHeight="3rem" [compact]="true" /></div>
        <div><span [style]="caption">minHeight 3rem, maxHeight 8rem</span><andes-rich-text-editor aria-label="Capped" minHeight="3rem" maxHeight="8rem" [(value)]="long" [compact]="true" /></div>
        <div><span [style]="caption">height 12rem</span><andes-rich-text-editor aria-label="Fixed" height="12rem" [compact]="true" /></div>
      </div>`,
  }),
};

/** Custom properties. */
export const CustomProperties: Story = {
  name: 'Custom properties',
  parameters: about(
    'The colours, radius, spacing and type of the editor are custom properties that start with --andes-rich-text, set on the element or on a parent.',
  ),
  render: () => ({
    props: {
      ...shared,
      html: signal(
        `<h2>Themed</h2><blockquote><p>Quote, <code>code</code> and a ${link('https://example.com', 'link')}.</p></blockquote>`,
      ),
    },
    template: `
      <div [style]="column">
        <andes-rich-text-editor aria-label="Themed" [(value)]="html" [compact]="true"
          style="--andes-rich-text-radius: 1rem; --andes-rich-text-background: color-mix(in srgb, var(--andes-color-primary) 6%, var(--andes-color-background)); --andes-rich-text-toolbar-background: color-mix(in srgb, var(--andes-color-primary) 12%, var(--andes-color-background)); --andes-rich-text-link-color: var(--andes-color-success-text); --andes-rich-text-quote-border-color: var(--andes-color-primary); --andes-rich-text-font-size: 1rem;" />
      </div>`,
  }),
};

/** Dark mode. */
export const DarkMode: Story = {
  name: 'Dark mode',
  parameters: about(
    'Every colour comes from the theme tokens, so the editor follows the dark theme with nothing set on it, here on a surface that opts in by itself.',
  ),
  render: () => ({
    props: {
      ...shared,
      html: signal(
        `<h2>Dark theme</h2><p>Text, <code>code</code>, ${link('https://example.com', 'links')} and the toolbar all follow the tokens.</p><pre><code>const dark = true;</code></pre>`,
      ),
    },
    template: `
      <div data-andes-theme="dark" style="padding: 1rem; border-radius: var(--andes-radius-lg); background: var(--andes-color-background); color: var(--andes-color-foreground); color-scheme: dark;">
        <andes-rich-text-editor aria-label="Dark" [(value)]="html" [compact]="true" />
      </div>`,
  }),
};
