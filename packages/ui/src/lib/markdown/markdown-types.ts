import type { Signal, TemplateRef } from '@angular/core';

/** One inline node of a parsed document. Every `href` and `src` in it already passed the URL policy. */
export type AndesMarkdownInline =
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

export type AndesMarkdownCell = readonly AndesMarkdownInline[];

export type AndesMarkdownAlign = 'left' | 'center' | 'right' | null;

export interface AndesMarkdownListItem {
  /** `true` or `false` for a task-list item (`[x]`, `[ ]`), `null` for a plain item. */
  readonly checked: boolean | null;
  /** The plain text of the item's first paragraph: the accessible name of a task checkbox. */
  readonly text: string;
  readonly children: readonly AndesMarkdownBlock[];
}

/** One block node. `line` and `lineEnd` are its line range (end exclusive) in its container. */
export type AndesMarkdownBlock = (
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

export type AndesMarkdownAlertKind =
  'note' | 'tip' | 'important' | 'warning' | 'caution';

/** The note behind a `[^id]` marker. */
export interface AndesMarkdownFootnote {
  readonly id: string;
  readonly children: readonly AndesMarkdownBlock[];
}

/** What `andesParseMarkdown` returns; pass it back as `previous` to parse a longer text cheaply. */
export interface AndesMarkdownDocument {
  readonly blocks: readonly AndesMarkdownBlock[];
  /** The notes defined in the text; they are not part of `blocks`. */
  readonly footnotes: readonly AndesMarkdownFootnote[];
  /** The normalised source the blocks were parsed from. */
  readonly source: string;
  readonly optionsKey: string;
}

export interface AndesMarkdownParseOptions {
  /** Ids whose `[id]` marker becomes a citation node. */
  readonly citations?: readonly string[];
  /** Turn bare `https://` and `www.` addresses and email addresses into links. Default `true`. */
  readonly autolink?: boolean;
  /**
   * The text is still arriving: markup left open at the end (`**bold`, `` `code ``, `[text](ur`)
   * is closed or hidden instead of shown as written.
   */
  readonly streaming?: boolean;
  /** Read `$…$` and `$$…$$` as formulas. Default `false`, so prices stay text. */
  readonly math?: boolean;
}

/** A source a `[id]` marker points at. */
export interface AndesMarkdownSource {
  readonly title: string;
  /** Where the citation leads; without a safe address it is not a link. */
  readonly url?: string;
}

export type AndesMarkdownSize = 'sm' | 'md' | 'lg';
export type AndesMarkdownDensity = 'default' | 'compact';
export type AndesMarkdownDisplay = 'block' | 'inline';
export type AndesMarkdownContentAlign = 'start' | 'center';
export type AndesMarkdownCitationStyle = 'label' | 'number';
/** `auto`: absolute links to another site; `always`: every link that leaves the page; `never`. */
export type AndesMarkdownExternalLinks = 'auto' | 'always' | 'never';

export interface AndesMarkdownLabels {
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

export const ANDES_MARKDOWN_DEFAULT_LABELS: Required<AndesMarkdownLabels> = {
  copy: 'Copy code',
  copied: 'Copied',
  copyFailed: 'Failed to copy',
  permalink: 'Link to {heading}',
  externalLink: '(opens in a new tab)',
  table: 'Table',
  codeBlock: '{language} code',
  diagram: '{language} diagram',
  showSource: 'Show source',
  hideSource: 'Hide source',
  formula: 'Formula',
  citation: 'Source {index}',
  footnotes: 'Footnotes',
  footnoteBack: 'Back to reference {index}',
  note: 'Note',
  tip: 'Tip',
  important: 'Important',
  warning: 'Warning',
  caution: 'Caution',
};

/** The elements a template can replace, through `<ng-template andesMarkdownRenderer="...">`. */
export type AndesMarkdownRendererName =
  | 'heading'
  | 'paragraph'
  | 'blockquote'
  | 'code'
  | 'table'
  | 'hr'
  | 'link'
  | 'image'
  | 'inlineCode'
  | 'citation'
  | 'math'
  | 'inlineMath';

type BlockOf<T extends AndesMarkdownBlock['type']> = Extract<
  AndesMarkdownBlock,
  { type: T }
>;
type InlineOf<T extends AndesMarkdownInline['type']> = Extract<
  AndesMarkdownInline,
  { type: T }
>;

/** What a renderer template receives, by element. `$implicit` is the node. */
export interface AndesMarkdownRendererContexts {
  heading: {
    $implicit: BlockOf<'heading'>;
    /** The element level after `headingLevelStart` (1 to 6). */
    level: number;
    /** The id to put on the element, with the prefix. */
    id: string;
  };
  paragraph: { $implicit: BlockOf<'paragraph'> };
  blockquote: { $implicit: BlockOf<'blockquote'> };
  code: {
    $implicit: BlockOf<'code'>;
    /** Copies the code and reports it through the `copied` output. */
    copy: () => Promise<boolean>;
  };
  table: { $implicit: BlockOf<'table'> };
  math: { $implicit: BlockOf<'math'> };
  inlineMath: { $implicit: InlineOf<'math'> };
  hr: { $implicit: BlockOf<'hr'> };
  link: {
    $implicit: InlineOf<'link'>;
    external: boolean;
    /** Report a click on the link through the `linkClick` output. */
    click: (event: MouseEvent) => void;
  };
  image: { $implicit: InlineOf<'image'> };
  inlineCode: { $implicit: InlineOf<'code'> };
  citation: {
    $implicit: InlineOf<'citation'>;
    /** The source the marker points at, when it has one. */
    source: AndesMarkdownSource | null;
    /** One-based position of the source in the order of first use. */
    index: number;
  };
}

/** A click on a link of the document. Call `event.preventDefault()` to stop the navigation. */
export interface AndesMarkdownLinkClick {
  readonly href: string;
  readonly external: boolean;
  readonly event: MouseEvent;
}

/** Text put on the clipboard by the document. */
export interface AndesMarkdownCopy {
  readonly kind: 'code' | 'heading';
  readonly text: string;
  /** The language of a code block. */
  readonly language?: string;
}

/** What the rendering parts read from the document that hosts them. Internal. */
export interface AndesMarkdownContext {
  readonly headingLevelStart: Signal<number>;
  readonly idPrefix: Signal<string>;
  readonly headingAnchors: Signal<boolean>;
  readonly externalLinks: Signal<AndesMarkdownExternalLinks>;
  readonly allowImages: Signal<boolean>;
  readonly imagePreview: Signal<boolean>;
  readonly hardBreaks: Signal<boolean>;
  readonly streaming: Signal<boolean>;
  readonly sources: Signal<Readonly<Record<string, AndesMarkdownSource>>>;
  readonly citationStyle: Signal<AndesMarkdownCitationStyle>;
  readonly citationOrder: Signal<readonly string[]>;
  readonly footnoteOrder: Signal<readonly string[]>;
  readonly wrapCode: Signal<boolean>;
  readonly highlight: Signal<boolean>;
  readonly resolvedLabels: Signal<Required<AndesMarkdownLabels>>;
  readonly renderers: Signal<
    ReadonlyMap<AndesMarkdownRendererName, TemplateRef<unknown>>
  >;
  linkClicked(link: AndesMarkdownLinkClick): void;
  /** Brings the first element matching `selector` inside the document into view and focuses it. */
  jumpTo(selector: string): void;
  /** Writes the text to the clipboard and reports it; resolves to `false` when it failed. */
  copy(copy: AndesMarkdownCopy): Promise<boolean>;
}
