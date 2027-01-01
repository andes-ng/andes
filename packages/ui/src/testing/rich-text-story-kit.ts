import { NgTemplateOutlet } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBold,
  lucideCheck,
  lucideEraser,
  lucideSend,
  lucideSmile,
} from '@ng-icons/lucide';
import { type Decorator, moduleMetadata } from '@storybook/angular-vite';

import { AndesAvatar } from '../lib/avatar';
import { AndesAvatarFallback } from '../lib/avatar';
import { AndesBadge } from '../lib/badge';
import { AndesButton } from '../lib/button';
import { AndesDatePicker } from '../lib/date-picker';
import { AndesForm } from '../lib/form-field';
import { AndesFormDescription } from '../lib/form-field';
import { AndesFormError } from '../lib/form-field';
import { AndesFormField } from '../lib/form-field';
import { AndesInput } from '../lib/input';
import { AndesInputNumber } from '../lib/input-number';
import {
  AndesRichTextEditor,
  type AndesRichTextConverter,
  type AndesRichTextConverters,
} from '../lib/rich-text-editor';
import { AndesSwitch } from '../lib/switch';
import { AndesTag } from '../lib/tag';

/*
 * What the Rich Text Editor stories share: the layout and text styles, the helpers that write a
 * story's one-sentence description, the decorator that prints it above the example, and one
 * module decorator with the components and lucide icons the stories compose. Internal to the
 * stories: excluded from the library build in `tsconfig.lib.json`.
 */

export const font = 'font-family: var(--andes-font-family), sans-serif;';

export const text = `${font} font-size: 0.875rem; line-height: 1.25rem; color: var(--andes-color-foreground);`;

export const muted = `${font} font-size: 0.875rem; line-height: 1.25rem; color: var(--andes-color-muted-foreground);`;

export const strong = `${font} font-size: 0.875rem; line-height: 1.25rem; font-weight: 600; color: var(--andes-color-foreground);`;

export const caption = `${font} display: block; margin: 0 0 0.5rem; font-size: 0.75rem; line-height: 1rem; color: var(--andes-color-muted-foreground);`;

/** A column of examples at a readable width. */
export const column =
  'display: flex; flex-direction: column; gap: 1.5rem; width: min(40rem, calc(100vw - 2rem));';

/** A wider column, for editors beside their output. */
export const wide =
  'display: flex; flex-direction: column; gap: 1.5rem; width: min(56rem, calc(100vw - 2rem));';

export const row =
  'display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem;';

/** Two panes side by side that stack on a narrow screen. */
export const split =
  'display: grid; grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr)); gap: 1rem; align-items: start;';

/** The code view of a value. */
export const mono = `font-family: var(--andes-font-family-mono, ui-monospace, monospace); font-size: 0.75rem; line-height: 1.125rem; margin: 0; padding: 0.75rem; max-height: 14rem; overflow: auto; white-space: pre-wrap; overflow-wrap: anywhere; border: 1px solid var(--andes-color-border); border-radius: var(--andes-radius-md); background: var(--andes-color-muted); color: var(--andes-color-foreground);`;

/** A card surface for the compositions. */
export const card =
  'box-sizing: border-box; border: 1px solid var(--andes-color-border); border-radius: var(--andes-radius-lg); background: var(--andes-color-card); color: var(--andes-color-card-foreground);';

/** HTML with every embedded image shortened, for showing a value in a story. */
export function shortData(html: string): string {
  return html.replace(
    /base64,[A-Za-z0-9+/=]{24,}/g,
    (match) => `${match.slice(0, 19)}…`,
  );
}

/** The styles every story template may read, to spread into its `props`. */
export const shared = {
  shortData,
  text,
  muted,
  strong,
  caption,
  column,
  wide,
  row,
  split,
  mono,
  card,
};

/** Sample content: a short document that uses every block and mark. */
export const SAMPLE_HTML =
  '<h2>Release notes</h2><p>The <strong>editor</strong> now supports <em>italic</em>, <u>underline</u>, <s>strikethrough</s> and <code>inline code</code>, plus <a href="https://example.com">links</a>.</p><blockquote><p>Everything you type is stored as clean, sanitised markup.</p></blockquote><ul><li>Bulleted lists<ul><li>that nest</li></ul></li><li>Numbered lists</li></ul><ul data-task-list><li data-checked="true">Task lists</li><li data-checked="false">With checkboxes</li></ul><pre><code class="language-ts">const answer = 42;</code></pre><hr><p>That is all.</p>';

export const SAMPLE_MARKDOWN =
  '## Release notes\n\nThe **editor** now supports *italic*, <u>underline</u>, ~~strikethrough~~ and `inline code`, plus [links](https://example.com).\n\n> Everything you type is stored as clean markup.\n\n- Bulleted lists\n    - that nest\n- Numbered lists\n\n- [x] Task lists\n- [ ] With checkboxes\n\n```ts\nconst answer = 42;\n```\n\n---\n\nThat is all.';

/** A link in a document's HTML (written here so a story file holds no hand-drawn anchor). */
export function link(href: string, label: string): string {
  return `<${'a'} href="${href}">${label}</${'a'}>`;
}

/** A hostile document: every kind of markup the editor must refuse. */
export const UNSAFE_HTML =
  '<h2 onclick="alert(1)">Unsafe markup</h2><p>Text <b>kept</b> <script>alert("script")</script><im' +
  'g src=x onerror=alert(2)> <a href="javascript:alert(3)">a javascript link</a> and <a href="https://example.com" onclick="alert(4)">a good link</a>.</p><iframe src="https://example.com"></iframe><style>p{display:none}</style>';

/** How long the pretend converter takes, in milliseconds, for each outcome. */
const PRETEND_DELAY = { done: 800, failed: 800, slow: 60_000 } as const;

/**
 * Converters that stand in for an application's server: they wait, then answer with a text file
 * (or fail), and hand `sent` a summary of the request.
 */
export function pretendConverters(
  outcome: keyof typeof PRETEND_DELAY,
  sent: (summary: string) => void = () => undefined,
): AndesRichTextConverters {
  const convert: AndesRichTextConverter = (request, { signal }) =>
    new Promise((resolve, reject) => {
      const { html, header, footer, ...rest } = request;
      sent(
        JSON.stringify(
          {
            ...rest,
            html: `${html.length} characters`,
            header,
            footer,
          },
          null,
          2,
        ),
      );
      const timer = setTimeout(() => {
        if (outcome === 'failed') reject(new Error('The service is busy'));
        else resolve(new Blob([html], { type: 'text/html' }));
      }, PRETEND_DELAY[outcome]);
      signal.addEventListener('abort', () => clearTimeout(timer));
    });
  return { docx: convert, pdf: convert };
}

/** The story's one-sentence description, for `parameters`. */
export function about(story: string) {
  return { docs: { description: { story } } };
}

/**
 * Prints the story's one-sentence description above the example, so it reads in the canvas as
 * well as in the docs page.
 */
export const withDescription: Decorator = (story, context) => {
  const rendered = story();
  const description = context.parameters['docs']?.description?.story;
  // A curly brace in the sentence would open an ICU message in the template.
  const escaped = description
    ?.replace(/\{/g, '&#123;')
    .replace(/\}/g, '&#125;');
  return description
    ? {
        ...rendered,
        template: `<p style="max-width: 40rem; margin: 0 0 1.25rem; ${muted}">${escaped}</p>${rendered.template}`,
      }
    : rendered;
};

/** Every component and icon the Rich Text Editor stories draw with. */
export const withRichTextKit: Decorator = moduleMetadata({
  imports: [
    AndesAvatar,
    AndesAvatarFallback,
    AndesBadge,
    AndesButton,
    AndesDatePicker,
    AndesForm,
    AndesFormDescription,
    AndesFormError,
    AndesFormField,
    AndesInput,
    AndesInputNumber,
    AndesRichTextEditor,
    AndesSwitch,
    AndesTag,
    FormsModule,
    NgIcon,
    NgTemplateOutlet,
    ReactiveFormsModule,
  ],
  providers: [
    provideIcons({
      lucideBold,
      lucideCheck,
      lucideEraser,
      lucideSend,
      lucideSmile,
    }),
  ],
});
