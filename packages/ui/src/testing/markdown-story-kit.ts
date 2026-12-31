import { signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBookOpen, lucidePlay, lucideRotateCcw } from '@ng-icons/lucide';
import { moduleMetadata, type Decorator } from '@storybook/angular-vite';

import { AndesAlert } from '../lib/alert/alert';
import { AndesButton } from '../lib/button/button';
import {
  AndesMarkdown,
  AndesMarkdownBlocks,
  AndesMarkdownInlines,
  AndesMarkdownRenderer,
  type AndesMarkdownSource,
} from '../lib/markdown';
import { AndesSegmented } from '../lib/segmented/segmented';
import { AndesSwitch } from '../lib/switch/switch';
import { AndesTag } from '../lib/tag/tag';

/*
 * What the Markdown stories share: the text and layout styles, the sample documents, a stream
 * that types a document out, the decorator that prints a story's description and one module
 * decorator with every component the stories compose. Internal to the stories: excluded from
 * the library build in `tsconfig.lib.json`.
 */

export const font = 'font-family: var(--andes-font-family), sans-serif;';

/** Secondary text. */
export const muted = `${font} font-size: 0.875rem; line-height: 1.375rem; color: var(--andes-color-muted-foreground);`;

/** The small label above a variant. */
export const caption = `${font} margin: 0 0 0.5rem; font-size: 0.75rem; line-height: 1.25rem; color: var(--andes-color-muted-foreground);`;

/** A card surface around a document. */
export const card =
  'padding: 1.25rem 1.5rem; border: 1px solid var(--andes-color-border); border-radius: var(--andes-radius-lg); background: var(--andes-color-card);';

/** Captioned blocks stacked 1.5rem apart. */
export const stack = 'display: flex; flex-direction: column; gap: 1.5rem;';

/** Captioned blocks side by side, wrapping. */
export const row =
  'display: flex; flex-wrap: wrap; gap: 1.5rem; align-items: flex-start;';

/** A column of a side-by-side row. */
export const column = `${card} flex: 1 1 18rem; min-width: 0;`;

/** The row that holds a demo's controls. */
export const controls =
  'display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; margin-bottom: 1rem;';

/** The `parameters` of a story with its one-sentence description. */
export function about(story: string) {
  return { docs: { description: { story } } };
}

/**
 * Prints the story's one-sentence description (`parameters.docs.description.story`) above the
 * example, so it reads in the canvas as well as in the docs page.
 */
export const withDescription: Decorator = (story, context) => {
  const rendered = story();
  const description = context.parameters['docs']?.description?.story;
  return description
    ? {
        ...rendered,
        template: `<p style="max-width: 40rem; margin: 0 0 1.5rem; ${muted}">${description}</p>${rendered.template}`,
      }
    : rendered;
};

/** Imports and icons for every component the Markdown stories compose. */
export const withMarkdownKit: Decorator = moduleMetadata({
  imports: [
    AndesAlert,
    AndesButton,
    AndesMarkdown,
    AndesMarkdownBlocks,
    AndesMarkdownInlines,
    AndesMarkdownRenderer,
    AndesSegmented,
    AndesSwitch,
    AndesTag,
    NgIcon,
  ],
  providers: [provideIcons({ lucideBookOpen, lucidePlay, lucideRotateCcw })],
});

/** The props every story template may read, to spread into its `props`. */
export const shared = { card, column, caption, muted, row, stack, controls };

/* ----------------------------------------------------------------------------------------- */
/* Sample documents                                                                          */
/* ----------------------------------------------------------------------------------------- */

const lines = (...text: string[]) => text.join('\n');

/** A short document that shows most of what the renderer draws. */
export const OVERVIEW_DOC = lines(
  '# Markdown demo',
  '',
  'Renders Markdown with **design-system** styling: *italic*, ~~strikethrough~~, `inline code` and [links](https://example.org/docs).',
  '',
  '## Features',
  '',
  '- Headings that map to the type scale',
  '- Lists, task lists and tables',
  '- Fenced code with a copy button',
  '',
  '> Quoted text is set apart with a rule and a quieter colour.',
  '',
  '```typescript',
  'interface User {',
  '  name: string;',
  '}',
  '```',
  '',
  '- [x] Parser',
  '- [ ] Stories',
);

/** A rich document: every block type once. */
export const RICH_DOC = lines(
  '# Release notes',
  '',
  'Version **2.4** brings faster builds and a few fixes. See the [changelog](https://example.org/changelog) for the full list.',
  '',
  '## What changed',
  '',
  '1. Incremental builds are up to *3x* faster',
  '2. The `--watch` flag no longer leaks file handles',
  '3. Tables render with sticky headers',
  '   - Nested bullets sit under their item',
  '   - And can go on',
  '',
  '### Upgrade',
  '',
  '```bash',
  '# install the new version',
  'npm install @andes-ng/ui@latest',
  '```',
  '',
  '| Package | Before | After |',
  '| :------ | -----: | ----: |',
  '| core    | 4.1 s  | 1.3 s |',
  '| ui      | 9.8 s  | 2.9 s |',
  '',
  '> Tip: run the migration before you upgrade.',
  '',
  '---',
  '',
  'Questions? Write to support@example.org.',
);

/** A reply in the compact style of an assistant message. */
export const AI_REPLY = lines(
  '## Design tokens',
  '',
  'Tokens are the shared language between design and code.',
  '',
  '```typescript',
  'const tokens = {',
  "  primary: '#0066FF',",
  "  spacing: '8px',",
  '};',
  '```',
  '',
  '- **Composable**: small pieces',
  '- **Accessible**: built-in a11y',
  '',
  'Opinionated enough for consistency, flexible enough for edge cases.',
);

export const TABLE_DOC = lines(
  '## Comparison',
  '',
  '| Feature        | React  | Vue    | Svelte |',
  '| -------------- | ------ | ------ | ------ |',
  '| Virtual DOM    | Yes    | Yes    | No     |',
  '| Bundle size    | ~40 KB | ~30 KB | ~2 KB  |',
  '| TypeScript     | Native | Plugin | Native |',
  '| Learning curve | Medium | Easy   | Easy   |',
);

export const ALIGN_DOC = lines(
  '| Left | Centre | Right |',
  '| :--- | :----: | ----: |',
  '| apples | 12 | 1.50 |',
  '| pears | 7 | 12.00 |',
  '| figs | 140 | 0.25 |',
);

export const CELLS_DOC = lines(
  '| Item | Notes | Link |',
  '| --- | --- | --- |',
  '| **Bold** | Has `code` and *emphasis* | [Docs](https://example.org/docs) |',
  '| Pipe | Escaped \\| inside a cell | [Home](/) |',
  '| ~~Old~~ | Replaced by the new one | https://example.org/new |',
);

export const WIDE_DOC = lines(
  '| Region | Q1 revenue | Q2 revenue | Q3 revenue | Q4 revenue | Full-year total | Year over year | Owner |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |',
  '| North America | 1,204,300 | 1,310,900 | 1,402,100 | 1,611,000 | 5,528,300 | +12.4% | Lucia Paredes |',
  '| Europe | 982,400 | 1,004,200 | 1,087,900 | 1,203,700 | 4,278,200 | +8.1% | Marek Novak |',
  '| Latin America | 411,900 | 455,300 | 501,800 | 577,200 | 1,946,200 | +18.9% | Carla Mendoza |',
);

/** Text that uses every inline feature. */
export const INLINE_DOC =
  'Mix **bold**, *italic*, ***both***, ~~strikethrough~~, `code` and a [link](https://example.org) in one line.';

export const HEADINGS_DOC = lines(
  '# Heading level 1',
  '## Heading level 2',
  '### Heading level 3',
  '#### Heading level 4',
  '##### Heading level 5',
  '###### Heading level 6',
  '',
  'Setext heading',
  '==============',
  '',
  'Second setext heading',
  '---------------------',
);

export const LISTS_DOC = lines(
  '- Fruit',
  '  - Apples',
  '  - Pears',
  '    - Conference',
  '- Vegetables',
  '',
  '3. Starts at three',
  '4. Then four',
  '',
  '- A loose list',
  '',
  '- puts a paragraph',
  '',
  '- in each item',
);

export const TASKS_DOC = lines(
  '- [x] Write the parser',
  '- [x] Render the blocks',
  '- [ ] Review the stories',
  '- [ ] Ship it',
  '  - [x] Build',
  '  - [ ] Publish',
);

export const QUOTE_DOC = lines(
  '> Design is not just what it looks like and feels like.',
  '> Design is how it works.',
  '>',
  '> > A nested quote answers the first.',
  '>',
  '> - And a list can live in a quote.',
);

export const RULES_DOC = lines(
  'The first part of the report ends here.',
  '',
  '---',
  '',
  'A line of three dashes, stars or underscores separates it from the next one.',
  '',
  '***',
  '',
  '> A rule also works inside a quote.',
  '>',
  '> ___',
  '>',
  '> And the quote goes on.',
);

export const BREAKS_DOC = lines(
  'A line ending inside a paragraph',
  'is a soft break and reads as a space.',
  '',
  'Two trailing spaces or a backslash  ',
  'make a hard break.\\',
  'Like this.',
);

export const ESCAPES_DOC = lines(
  'Backslashes keep characters literal: \\*not italic\\*, \\# not a heading, 1\\. not a list.',
  '',
  'Character references decode to text: &copy; 2026 &mdash; AT&amp;T &lt;tag&gt; &#169;.',
);

export const LINKS_DOC = lines(
  'A [link with a title](https://example.org/docs "Documentation") and a [relative link](/guide) and a [section link](#links).',
  '',
  'Mail [us](mailto:team@example.org) or call [reception](tel:+1555010).',
  '',
  'A [link with **bold** and `code`](https://example.org) in its label, and <https://example.org/angle> in angle brackets.',
);

export const AUTOLINK_DOC = lines(
  'Bare addresses become links: https://example.org/path?query=1, www.example.org and team@example.org.',
  '',
  'Trailing punctuation stays outside (see https://example.org/page.), and so does an unmatched parenthesis (https://example.org/a).',
  '',
  'Inside code they stay as written: `https://example.org`.',
);

export const IMAGE_DOC = lines(
  '![A mountain lake at sunrise](https://picsum.photos/id/1018/480/240 "Mountain lake")',
  '',
  'An image inside a sentence ![small](https://picsum.photos/id/1025/48/48) sits on the text line.',
);

const CODE_TS = lines(
  '/** Adds two numbers. */',
  'export function add(a: number, b: number): number {',
  '  const label = `sum of ${a} and ${b}`; // template string',
  '  return a + b;',
  '}',
);

export const CODE_DOC = lines('```ts', CODE_TS, '```');

export const LANGUAGES_DOC = lines(
  '```js',
  'const total = items.reduce((sum, item) => sum + item.price, 0); // 3 items',
  '```',
  '',
  '```python',
  'def greet(name: str) -> str:',
  '    """Say hello."""',
  '    return f"Hello, {name}" if name else None',
  '```',
  '',
  '```bash',
  '# build and test',
  'export NODE_ENV=production',
  'pnpm nx build ui && echo "done $?"',
  '```',
  '',
  '```json',
  '{ "name": "andes", "version": "1.2.0", "private": true, "tags": ["ui", null] }',
  '```',
  '',
  '```css',
  '.card { color: var(--fg); padding: 1.5rem; } /* spacing */',
  '```',
  '',
  '```html',
  '<button class="primary" disabled>Save</button>',
  '```',
  '',
  '```sql',
  "SELECT id, name FROM users WHERE active = true AND created > '2026-01-01' LIMIT 10;",
  '```',
);

export const DIFF_DOC = lines(
  '```diff',
  '--- a/greeting.ts',
  '+++ b/greeting.ts',
  '@@ -1,3 +1,3 @@',
  ' export function greet(name: string) {',
  '-  return "Hello " + name;',
  '+  return `Hello, ${name}!`;',
  ' }',
  '```',
);

export const PLAIN_CODE_DOC = lines(
  '```',
  'A fence with no language shows the text as written.',
  'Nothing in it is read: **not bold**, [not a link](x).',
  '```',
  '',
  '```some-new-language',
  'A language the colouring does not know is shown as written too.',
  '```',
);

export const LONG_LINE_DOC = lines(
  '```bash',
  'curl --request POST --url https://api.example.org/v1/projects/12345/deployments --header "Authorization: Bearer $TOKEN" --header "Content-Type: application/json" --data \'{"ref":"main","environment":"production","auto_merge":false}\'',
  '```',
);

export const RTL_DOC = lines(
  '# مرحبا بالعالم',
  '',
  'هذا **نص** عربي مع [رابط](https://example.org) و`شيفرة` وقائمة:',
  '',
  '- العنصر الأول',
  '- العنصر الثاني',
  '  - عنصر فرعي',
  '',
  '> اقتباس يبدأ من جهة القراءة',
  '',
  '| الاسم | القيمة |',
  '| :--- | ---: |',
  '| أ | ١٢ |',
  '| ب | ٣٤ |',
  '',
  '```js',
  'const مرحبا = "hello"; // always left to right',
  '```',
);

export const SOURCES: Record<string, AndesMarkdownSource> = {
  wiki: { title: 'Tokyo - Wikipedia', url: 'https://example.org/wiki/Tokyo' },
  stats: {
    title: 'Japan Statistics Bureau - Population',
    url: 'https://example.org/stats',
  },
  reuters: { title: 'Reuters - Tokyo GDP', url: 'https://example.org/reuters' },
  memo: { title: 'Internal memo' },
};

export const CITED_DOC = lines(
  '## Tokyo overview',
  '',
  'Tokyo is the capital of Japan with a population of over 14 million [wiki]. It is the most populous metropolitan area in the world [stats][wiki].',
  '',
  '### Key facts',
  '',
  '- Population: 13.96 million (city proper) [wiki]',
  '- Metro area: 37.4 million [stats]',
  '- GDP: $1.93 trillion [reuters]',
  '- Planning notes are kept offline [memo]',
);

export const STREAM_DOC = lines(
  '# Streaming answer',
  '',
  'Here is a **short plan** for the migration, with `three` steps and a [guide](https://example.org/guide).',
  '',
  '1. Inventory the *old* components',
  '2. Map each one to its replacement',
  '3. Move one screen at a time',
  '',
  '```ts',
  'export const plan = ["inventory", "map", "move"];',
  '```',
  '',
  '| Step | Owner |',
  '| ---- | ----- |',
  '| Inventory | Lucia |',
  '| Map | Marek |',
  '',
  'That is the whole plan. Ask if you want it broken down by team.',
);

/** Markup left open on purpose, to show how a stream in progress is read. */
export const OPEN_MARKUP = [
  'A **bold phrase that is still open',
  'An *italic one and `code that is not closed',
  'A link being typed: [the guide](https://example.org/gu',
  'A struck ~~word that is still open',
];

export const HOSTILE_DOC = lines(
  'Everything below is written as text; nothing runs.',
  '',
  '<' + 'script>alert("script")</' + 'script>',
  '',
  '<' + 'img src=x onerror="alert(\'onerror\')">',
  '',
  '<' + 'iframe src="javascript:alert(1)"></' + 'iframe>',
  '',
  '<' + 'a href="javascript:alert(1)">raw anchor</' + 'a>',
  '',
  'A [javascript link](javascript:alert(1)) and a [data link](data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==) lose their addresses.',
  '',
  'An ![image from a script](javascript:alert(1)) is shown as its alt text, and so is ![an inline data image](data:image/png;base64,AAAA).',
  '',
  'Encoded schemes are caught too: [entity](&#106;avascript:alert(1)) and [split](java%0Ascript:alert(1)).',
);

export const SAFE_DOC = lines(
  'Allowed: [web](https://example.org), [mail](mailto:a@example.org), [phone](tel:+1555010), [relative](/docs/page), [section](#top).',
  '',
  'Links to other sites open in a new tab with `rel="noopener noreferrer"`: [external](https://example.org/out).',
);

export const A11Y_DOC = lines(
  '# Accessible by structure',
  '',
  'Headings keep their order, lists are lists, and a task list uses read-only checkboxes:',
  '',
  '- [x] Keyboard: tables and code blocks are focusable scroll regions',
  '- [ ] Screen readers: external links announce that they open a new tab',
  '',
  '| Control | Name |',
  '| --- | --- |',
  '| Copy button | Copy code |',
  '',
  '```ts',
  'const focusable = true;',
  '```',
);

export const CHAT: readonly { from: 'user' | 'assistant'; text: string }[] = [
  { from: 'user', text: 'How do I **center** a div?' },
  {
    from: 'assistant',
    text: lines(
      'Use flexbox on the parent:',
      '',
      '```css',
      '.parent {',
      '  display: flex;',
      '  place-content: center;',
      '}',
      '```',
      '',
      'Or use `margin-inline: auto` on a block with a set width. See [the guide](https://example.org/center).',
    ),
  },
  { from: 'user', text: 'And vertically?' },
  {
    from: 'assistant',
    text: lines(
      'Add `align-items: center` and give the parent a height:',
      '',
      '- `min-height: 100vh` for a full page',
      '- `height: 100%` inside a sized box',
    ),
  },
];

export const DOCS_PAGE = lines(
  '# Getting started',
  '',
  'Install the package and import the component you need.',
  '',
  '## Install',
  '',
  '```bash',
  'pnpm add @andes-ng/ui',
  '```',
  '',
  '## Usage',
  '',
  'Use `andes-markdown` and bind `source`:',
  '',
  '```html',
  '<andes-markdown [source]="text" />',
  '```',
  '',
  '### Options',
  '',
  '| Input | Default | Purpose |',
  '| --- | --- | --- |',
  '| `size` | `md` | Type scale |',
  '| `density` | `default` | Space between blocks |',
  '',
  '## Usage',
  '',
  'Repeated titles get unique ids.',
);

export const CHANGELOG_DOC = lines(
  '## 2.4.0',
  '',
  '- [x] Faster incremental builds',
  '- [x] Sticky table headers',
  '- [ ] Dark theme polish *(next release)*',
  '',
  'Thanks to everyone who reported issues in the [tracker](https://example.org/issues).',
);

/* ----------------------------------------------------------------------------------------- */
/* A stream                                                                                  */
/* ----------------------------------------------------------------------------------------- */

/**
 * Types a document out chunk by chunk, the way a model answers: `source` grows, `streaming` is
 * on until the last chunk. Starts by itself; `restart()` plays it again.
 */
export class StreamDemo {
  readonly source = signal('');
  readonly streaming = signal(false);
  private timer: ReturnType<typeof setTimeout> | undefined;
  private position = 0;

  constructor(
    private readonly text: string,
    private readonly chunk = 7,
    private readonly interval = 45,
  ) {
    this.restart();
  }

  restart(): void {
    clearTimeout(this.timer);
    this.position = 0;
    this.source.set('');
    this.streaming.set(true);
    this.step();
  }

  private step(): void {
    this.timer = setTimeout(() => {
      this.position = Math.min(this.text.length, this.position + this.chunk);
      this.source.set(this.text.slice(0, this.position));
      if (this.position >= this.text.length) {
        this.streaming.set(false);
      } else {
        this.step();
      }
    }, this.interval);
  }
}
