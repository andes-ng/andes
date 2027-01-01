# markdown

## Use it for

Showing text written in Markdown by a person or a model as styled, accessible content, including text that arrives chunk by chunk.

## Not for

- Text the person is editing: `andes-textarea`.
- Raw HTML: the source is shown as written, never run as markup.
- Plain copy written in a template: the elements and components themselves.

## Import

```ts
import { AndesMarkdown, AndesMarkdownBlocks, AndesMarkdownInlines, AndesMarkdownRenderer } from '@andes-ng/ui';
```

## Example

```html
<andes-markdown [source]="answer()" [streaming]="loading()" />
```

## API

### `AndesMarkdown`

Selector: `andes-markdown`

Renders a Markdown string as styled, accessible content: headings with stable ids, paragraphs,
emphasis, links, images, nested and task lists, quotes, GFM tables, fenced code with a copy
button, rules and citations. Built for user-written text and model output.

It never writes HTML from the text. The text is parsed into a tree of plain nodes and drawn
with templates, so a raw `<script>` or `<img onerror>` in the source is shown as written. Links
and images accept web, mail, phone and relative addresses only (never `javascript:` or
`data:`); a refused link is drawn as its text. Links to other sites open in a new tab with
`rel="noopener noreferrer"`.

With `streaming`, text that grows chunk by chunk keeps the elements of every finished block:
only the block being written is updated, and markup left open at the end of the text is closed
so a half-typed `**bold` does not flash as stray stars.

@example
<andes-markdown [source]="answer()" [streaming]="loading()" (linkClick)="track($event)" />

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `source` | input | `string` | `''` | The Markdown text. |
| `size` | input | `AndesMarkdownSize` | `'md'` | Type scale: the base font size and line height of the text. |
| `density` | input | `AndesMarkdownDensity` | `'default'` | The space between blocks. |
| `display` | input | `AndesMarkdownDisplay` | `'block'` | `inline` draws the text as inline markup only, to sit inside a line of text. |
| `headingLevelStart` | input | `number` | `1` | The element level that `#` becomes (1 to 6); the others shift with it and stop at 6. |
| `headingAnchors` | input | `boolean` | `false` | Adds a link button to each heading that copies the address of that heading. |
| `idPrefix` | input | `string` | `''` | Put before every heading id, so two documents on one page never share an id. |
| `contentWidth` | input | `string \| number \| null` | `null` | Maximum width of prose (a number is pixels); tables and code stay full width. |
| `contentAlign` | input | `AndesMarkdownContentAlign` | `'start'` | Where prose sits when `contentWidth` is narrower than the document. |
| `autolink` | input | `boolean` | `true` | Turns bare `https://` and `www.` addresses and email addresses into links. |
| `hardBreaks` | input | `boolean` | `false` | Draws a single line ending inside a paragraph as a line break instead of a space. |
| `externalLinks` | input | `AndesMarkdownExternalLinks` | `'auto'` | Which links open in a new tab with `rel="noopener noreferrer"` and an icon: `auto` the absolute ones to another site, `always` every link that leaves the page, `never` none. |
| `allowImages` | input | `boolean` | `true` | Draws images. Off, an image is written as its alt text. |
| `imagePreview` | input | `boolean` | `true` | Lets a click on an image open the full-size preview. |
| `sources` | input | `Readonly<Record<string, AndesMarkdownSource>>` | `{}` | The sources that `[id]` markers point at, by id; a marker without a source stays text. |
| `citationStyle` | input | `AndesMarkdownCitationStyle` | `'label'` | A citation as a chip with the source title, or as a compact number. |
| `streaming` | input | `boolean` | `false` | The text is still arriving; see the class description. |
| `wrapCode` | input | `boolean` | `true` | Wraps long lines of code instead of scrolling them. |
| `highlight` | input | `boolean` | `true` | Colours fenced code whose language is known. |
| `math` | input | `boolean` | `inject(ANDES_MARKDOWN_FORMULAS, { optional: true }) !== null` | Reads `$…$` and `$$…$$` as formulas, drawn as their source unless a renderer or `ANDES_MARKDOWN_FORMULAS` typesets them. On by default when that token is provided. |
| `streamingIndicator` | input | `boolean` | `true` | Shows a pulsing dot after the text while `streaming`. |
| `labels` | input | `AndesMarkdownLabels \| undefined` | `undefined` | Replaces the texts the document speaks (copy button, link note, region names). |
| `linkClick` | output | `AndesMarkdownLinkClick` | — | A link was clicked. Call `event.preventDefault()` on the payload's event to stop it. |
| `copied` | output | `AndesMarkdownCopy` | — | Code or a heading address was put on the clipboard. |
| `copyFailed` | output | `unknown` | — | The clipboard refused a copy. |

### `AndesMarkdownBlocks`

Selector: `andes-markdown-blocks`

Draws a list of blocks: headings, paragraphs, lists, quotes, tables, code and rules. Used by
`andes-markdown`, and by a renderer template to draw the children of its node.

Task lists use a read-only `andes-checkbox`. A table is an `andes-table` inside a labelled
group, not a landmark, since a page may hold many; its scroll box takes the Tab stop only while it overflows. Nothing here writes markup from the document.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `blocks` | input | `readonly AndesMarkdownBlock[]` | `required` | The blocks to draw. |
| `tight` | input | `boolean` | `false` | A tight list draws the paragraph of an item without a paragraph element around it. |
| `nested` | input | `boolean` | `false` | The blocks are the content of a list item: nested lists sit closer to their item. |

### `AndesMarkdownInlines`

Selector: `andes-markdown-inlines`

Draws a list of inline nodes (text, emphasis, code, links, images, citations). Used by
`andes-markdown`, and by a renderer template to draw the children of its node.

Every address is checked again here: a link or image whose address is not a plain web, mail,
phone or relative one is written as its text. Text is only ever written as text.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `nodes` | input | `readonly AndesMarkdownInline[]` | `required` | The nodes to draw. |

### `AndesMarkdownRenderer`

Selector: `ng-template[andesMarkdownRenderer]`

Replaces how `andes-markdown` draws one kind of element. Put it on an `ng-template` inside the
`andes-markdown` element; the template receives the parsed node as `$implicit` plus what that
element needs (see `AndesMarkdownRendererContexts`). Draw the children of a heading, paragraph,
quote or link with `andes-markdown-inlines` or `andes-markdown-blocks`.

The node is data, never markup: a renderer writes it with the template's own bindings, so the
document stays free of injected HTML.

@example
<andes-markdown [source]="text">
  <ng-template andesMarkdownRenderer="heading" let-heading let-level="level" let-id="id">
    <p [id]="id" class="my-title" [attr.aria-level]="level" role="heading">
      <andes-markdown-inlines [nodes]="heading.children" />
    </p>
  </ng-template>
</andes-markdown>

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `andesMarkdownRenderer` | input | `N` | `required` | Which element the template draws. |

## Types

```ts
type AndesMarkdownAlertKind =
  'note' | 'tip' | 'important' | 'warning' | 'caution';

type AndesMarkdownAlign = 'left' | 'center' | 'right' | null;

type AndesMarkdownBlock = (
  | {
      readonly type: 'heading';
      /** The depth written in the source, 1 to 6. */
      readonly level: 1 | 2 | 3 | 4 | 5 | 6;
      /** The unique fragment id of the heading, without any prefix. */
      readonly id: string;
      /** The id before it was made unique. */
      readonly slug: string;
      readonly text: string;
      readonly children: readonly AndesMarkdownInline[];
    }
  | {
      readonly type: 'paragraph';
      readonly children: readonly AndesMarkdownInline[];
    }
  | {
      readonly type: 'code';
      /** The first word of the info string, lower case; empty when there is none. */
      readonly language: string;
      readonly value: string;
      /** `false` for a fence still open at the end of the text (a stream in progress). */
      readonly closed: boolean;
    }
  | {
      readonly type: 'blockquote';
      /** Set for a quote that opens with `[!NOTE]` and the like: a callout. */
      readonly alert?: AndesMarkdownAlertKind;
      readonly children: readonly AndesMarkdownBlock[];
    }
  | {
      readonly type: 'list';
      readonly ordered: boolean;
      readonly start: number;
      readonly tight: boolean;
      readonly items: readonly AndesMarkdownListItem[];
    }
  | {
      readonly type: 'table';
      readonly align: readonly AndesMarkdownAlign[];
      readonly header: readonly AndesMarkdownCell[];
      readonly rows: readonly (readonly AndesMarkdownCell[])[];
    }
  | { readonly type: 'hr' }
  /** A `$$` block, read only with the `math` option. */
  | {
      readonly type: 'math';
      readonly value: string;
      /** `false` while the closing `$$` is missing. */
      readonly closed: boolean;
    }
) & { readonly line: number; readonly lineEnd: number };

type AndesMarkdownCell = readonly AndesMarkdownInline[];

type AndesMarkdownCitationStyle = 'label' | 'number';

type AndesMarkdownContentAlign = 'start' | 'center';

interface AndesMarkdownCopy {
  readonly kind: 'code' | 'heading';
  readonly text: string;
  /** The language of a code block. */
  readonly language?: string;
}

type AndesMarkdownDensity = 'default' | 'compact';

type AndesMarkdownDisplay = 'block' | 'inline';

type AndesMarkdownExternalLinks = 'auto' | 'always' | 'never';

type AndesMarkdownInline =
  | { readonly type: 'text'; readonly value: string }
  | { readonly type: 'code'; readonly value: string }
  | {
      readonly type: 'em' | 'strong' | 'del';
      readonly children: readonly AndesMarkdownInline[];
    }
  | {
      readonly type: 'link';
      readonly href: string;
      readonly title: string | null;
      /** `true` for a link the author did not write as a link (a bare address). */
      readonly auto: boolean;
      readonly children: readonly AndesMarkdownInline[];
    }
  | {
      readonly type: 'image';
      readonly src: string;
      readonly alt: string;
      readonly title: string | null;
    }
  | { readonly type: 'citation'; readonly id: string }
  /** A `[^id]` marker whose note is defined in the document. */
  | { readonly type: 'footnote'; readonly id: string }
  /** `$…$`, read only with the `math` option; `value` is the TeX source. */
  | { readonly type: 'math'; readonly value: string }
  /** A hard line break (two trailing spaces or a backslash). */
  | { readonly type: 'break' }
  /** A single line ending inside a paragraph. */
  | { readonly type: 'softbreak' };

interface AndesMarkdownLabels {
  /** Copy button of a code block. */
  copy?: string;
  copied?: string;
  copyFailed?: string;
  /** Heading permalink button; `{heading}` is the heading text. */
  permalink?: string;
  /** Read out after a link that opens in a new tab. */
  externalLink?: string;
  /** Accessible name of the scrollable region around a table. */
  table?: string;
  /** Accessible name of a code block; `{language}` is the language. */
  codeBlock?: string;
  /** Accessible name of a drawn fence; `{language}` is the language. */
  diagram?: string;
  /** Button that shows the source of a drawn fence, and the one that hides it. */
  showSource?: string;
  hideSource?: string;
  /** Accessible name of a typeset block formula. */
  formula?: string;
  /** Accessible name of a citation without a title; `{index}` is its number. */
  citation?: string;
  /** Accessible name of the list of notes at the end. */
  footnotes?: string;
  /** Name of the link from a note back to its marker; `{index}` is the note's number. */
  footnoteBack?: string;
  /** Titles of the callouts. */
  note?: string;
  tip?: string;
  important?: string;
  warning?: string;
  caution?: string;
}

interface AndesMarkdownLinkClick {
  readonly href: string;
  readonly external: boolean;
  readonly event: MouseEvent;
}

interface AndesMarkdownListItem {
  /** `true` or `false` for a task-list item (`[x]`, `[ ]`), `null` for a plain item. */
  readonly checked: boolean | null;
  /** The plain text of the item's first paragraph: the accessible name of a task checkbox. */
  readonly text: string;
  readonly children: readonly AndesMarkdownBlock[];
}

type AndesMarkdownSize = 'sm' | 'md' | 'lg';

interface AndesMarkdownSource {
  readonly title: string;
  /** Where the citation leads; without a safe address it is not a link. */
  readonly url?: string;
}
```

## Also exported

- `ANDES_MARKDOWN_DEFAULT_LABELS`
- `ANDES_MARKDOWN_DRAWINGS`: Provide one or more, with `multi: true`, to have `andes-markdown` draw a language.
- `ANDES_MARKDOWN_FORMULAS`: Provide one to have `andes-markdown` read and typeset formulas.
- `andesCollectMarkdownCitations(blocks: readonly AndesMarkdownBlock[]): string[]`: The citation ids of a document in the order they first appear.
- `andesParseMarkdown(source: string, options?: AndesMarkdownParseOptions, previous?: AndesMarkdownDocument | undefined): AndesMarkdownDocument`: Parses Markdown into a tree of blocks and inline nodes. Pass the document returned for a shorter text as `previous` to parse a growing text (a stream) without redoing the blocks that are already closed: those keep the same objects, so a renderer can skip them.
- `andesParseMarkdownInline(source: string, options?: AndesMarkdownParseOptions): AndesMarkdownInline[]`: Parses a single run of inline Markdown (no blocks): what `display="inline"` renders.
- `andesSanitizeMarkdownUrl(url: string, kind?: "link" | "image"): string | null`: Returns the address cleaned of control characters when it may be used, or `null` when it may not. Links accept `http`, `https`, `mailto`, `tel` and relative addresses; images accept `http`, `https` and relative addresses. `data:` is refused for both.
- `andesSlugifyMarkdown(text: string): string`: Lower-case, dash-separated, unicode-aware fragment id of a heading's text.

## Tokens it reads

`--andes-color-border`, `--andes-color-danger-text`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-info-text`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-primary-hover`, `--andes-color-primary-text`, `--andes-color-success-text`, `--andes-color-warning-text`, `--andes-divider-color`, `--andes-em-1`, `--andes-font-family`, `--andes-font-family-mono`, `--andes-font-size-lg`, `--andes-font-size-md`, `--andes-font-size-sm`, `--andes-font-weight-semibold`, `--andes-line-height-lg`, `--andes-line-height-md`, `--andes-line-height-sm`, `--andes-markdown-border-fallback`, `--andes-markdown-cell-padding-block`, `--andes-markdown-cell-padding-inline`, `--andes-markdown-code-background`, `--andes-markdown-code-border`, `--andes-markdown-code-color`, `--andes-markdown-code-font-size`, `--andes-markdown-code-radius`, `--andes-markdown-content-align`, `--andes-markdown-content-width`, `--andes-markdown-danger-fallback`, `--andes-markdown-foreground-fallback`, `--andes-markdown-gap`, `--andes-markdown-gap-base`, `--andes-markdown-heading-color`, `--andes-markdown-info-fallback`, `--andes-markdown-link-color`, `--andes-markdown-link-hover-color`, `--andes-markdown-muted-fallback`, `--andes-markdown-muted-foreground-fallback`, `--andes-markdown-primary-fallback`, `--andes-markdown-primary-hover-fallback`, `--andes-markdown-quote-border`, `--andes-markdown-quote-color`, `--andes-markdown-scroll-margin`, `--andes-markdown-success-fallback`, `--andes-markdown-table-header-background`, `--andes-markdown-token-comment`, `--andes-markdown-token-keyword`, `--andes-markdown-token-literal`, `--andes-markdown-token-number`, `--andes-markdown-token-string`, `--andes-markdown-token-tag`, `--andes-markdown-warning-fallback`, `--andes-motion-duration-1800ms`, `--andes-motion-duration-fast`, `--andes-motion-duration-slow`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-2`, `--andes-px-3`, `--andes-radius-full`, `--andes-radius-lg`, `--andes-radius-sm`, `--andes-size-2`, `--andes-size-3`, `--andes-size-3-25`, `--andes-size-4`, `--andes-size-5-5`, `--andes-size-64`, `--andes-size-8`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-swatch-0f172a`, `--andes-swatch-15803d`, `--andes-swatch-2563eb`, `--andes-swatch-5f6f86`, `--andes-swatch-b91c1c`, `--andes-swatch-d1d5db`, `--andes-swatch-f1f5f9`, `--andes-table-cell-padding-block`, `--andes-table-cell-padding-inline`
