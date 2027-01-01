/**
 * Channel profiles: one editor serves a printed page, an email, a chat message, an SMS or a push
 * notification because what differs between them is data, never a branch on the channel. A
 * profile says what the content may hold, how it is written out, its limits and how to preview
 * it; an application adds its own with `provideAndesChannelProfiles`. Nothing here sends
 * anything: `andesChannelWrite` returns the message for the application to send.
 */
import { InjectionToken, type Provider } from '@angular/core';

import {
  ANDES_MARKUP_CHAT,
  andesMarkupWrite,
  andesSmsSegments,
  type AndesMarkupSyntax,
  type AndesSmsSegments,
} from './rich-text-channel-text';
import type { AndesRichTextBlockKey } from './rich-text-commands';
import type { AndesRichTextToolbarItem } from './rich-text-editor-types';
import {
  andesRichTextLinkedText,
  andesRichTextWriteText,
} from './rich-text-export';
import { andesRichTextFromHtml, andesRichTextToHtml } from './rich-text-html';
import {
  ANDES_RICH_TEXT_FULL_POLICY,
  applyPolicy,
  atomToken,
  type AndesRichTextBlock,
  type AndesRichTextMark,
  type AndesRichTextPolicy,
  type AndesRichTextRun,
} from './rich-text-model';
import {
  andesTemplateEngineRenderer,
  type AndesTemplateRenderer,
} from './rich-text-renderer';

/** What the body of a channel may hold; a part left out keeps the editor's own setting. */
export interface AndesChannelContent {
  readonly marks?: readonly AndesRichTextMark[] | undefined;
  readonly blocks?: readonly AndesRichTextBlockKey[] | undefined;
  readonly links?: boolean | undefined;
  readonly images?: boolean | undefined;
  readonly tables?: boolean | undefined;
  /** Buttons, spacers, social links and page breaks. */
  readonly layout?: boolean | undefined;
  readonly colors?: boolean | undefined;
  /** Text sizes. */
  readonly fontSize?: boolean | undefined;
  readonly align?: boolean | undefined;
}

export interface AndesChannelLimit {
  readonly max: number;
  readonly unit: 'characters' | 'bytes' | 'sms-segments';
  /** An `error` marks the editor invalid; a `warning` only shows. */
  readonly severity: 'error' | 'warning';
  /** Replaces the count of `unit` (a platform with its own arithmetic). */
  readonly count?: ((text: string) => number) | undefined;
}

/** A plain-text field beside the body: a subject, a title, a footer line. */
export interface AndesChannelField {
  readonly key: string;
  readonly label: string;
  readonly required?: boolean | undefined;
  readonly limits?: readonly AndesChannelLimit[] | undefined;
}

/** How a preview looks. Every part is optional and falls back to the library's tokens. */
export interface AndesChannelTheme {
  /** Behind the frame: the chat wallpaper or the lock screen. */
  readonly background?: string | undefined;
  /** The bubble or the card. */
  readonly surface?: string | undefined;
  readonly text?: string | undefined;
  readonly muted?: string | undefined;
  /** Links and the sender's avatar. */
  readonly accent?: string | undefined;
  readonly radius?: string | undefined;
  readonly font?: string | undefined;
}

export interface AndesChannelPreview {
  readonly id: string;
  readonly label: string;
  /**
   * `page` and `email` are the editor's document and inbox previews; `bubble`, `notification`
   * and `card` are drawn from the message; any other name is drawn by the application's
   * `andesRichTextChannelFrame` template.
   */
  readonly frame: string;
  /** In pixels. */
  readonly width?: number | undefined;
  /** The lines the frame shows of each field before it cuts it. */
  readonly lines?: Readonly<Record<string, number>> | undefined;
  readonly theme?: AndesChannelTheme | undefined;
  /** Offers a dark preview, drawn with these values. */
  readonly darkTheme?: AndesChannelTheme | undefined;
  /** Shows the "approximate" note. Default `true`. */
  readonly approximate?: boolean | undefined;
}

export interface AndesChannelProfile {
  readonly id: string;
  readonly label: string;
  /** What is written on: a sheet, an email column or a text box. */
  readonly surface: 'page' | 'column' | 'plain';
  readonly content?: AndesChannelContent | undefined;
  readonly toolbar?: readonly AndesRichTextToolbarItem[] | false | undefined;
  /** How the body is written out. */
  readonly output: 'html' | 'text' | AndesMarkupSyntax;
  readonly fields?: readonly AndesChannelField[] | undefined;
  /** The limits of the body. */
  readonly limits?: readonly AndesChannelLimit[] | undefined;
  readonly previews?: readonly AndesChannelPreview[] | undefined;
}

export interface AndesChannelMeasure {
  readonly unit: AndesChannelLimit['unit'];
  readonly count: number;
  readonly max: number;
  readonly severity: AndesChannelLimit['severity'];
  readonly over: boolean;
  /** For `sms-segments`. */
  readonly segments?: AndesSmsSegments | undefined;
}

export interface AndesChannelIssue {
  readonly field: string;
  readonly severity: 'error' | 'warning';
  readonly message: string;
}

export interface AndesChannelMessage {
  readonly channel: string;
  /** `body` and every field of the profile, as they are to be sent. */
  readonly fields: Readonly<Record<string, string>>;
  readonly measures: Readonly<Record<string, readonly AndesChannelMeasure[]>>;
  readonly issues: readonly AndesChannelIssue[];
}

export interface AndesChannelWriteOptions {
  /** Merges the variables; left out, the message keeps its `{{ tokens }}`. */
  readonly data?: unknown;
  readonly renderer?: AndesTemplateRenderer | undefined;
  readonly locale?: string | undefined;
}

/* --------------------------------------------------------------------------------- writing */

/** The policy a channel's content asks for, on top of `base`. */
export function andesChannelPolicy(
  content: AndesChannelContent | undefined,
  base: AndesRichTextPolicy = ANDES_RICH_TEXT_FULL_POLICY,
): AndesRichTextPolicy {
  if (!content) return base;
  const { blocks } = content;
  return {
    ...base,
    marks: content.marks ?? base.marks,
    ...(blocks && {
      headingLevels: ([1, 2, 3] as const).filter((level) =>
        blocks.includes(`h${level}`),
      ),
      quote: blocks.includes('quote'),
      bullet: blocks.includes('bullet'),
      ordered: blocks.includes('ordered'),
      task: blocks.includes('task'),
      code: blocks.includes('code'),
      divider: blocks.includes('divider'),
    }),
    links: content.links ?? base.links,
    images: content.images ?? base.images,
    tables: content.tables ?? base.tables,
    layout: content.layout ?? base.layout,
    colors: content.colors ?? base.colors,
    fontSize: content.fontSize ?? base.fontSize,
    align: content.align ?? base.align,
  };
}

/** Plain text is a markup that marks nothing. */
const NO_MARKUP: AndesMarkupSyntax = { marks: {} };

function markedText(
  blocks: readonly AndesRichTextBlock[],
  syntax: AndesMarkupSyntax,
): string {
  const inline = (block: AndesRichTextBlock, strong?: boolean) =>
    andesRichTextLinkedText(block, (runs: readonly AndesRichTextRun[]) =>
      andesMarkupWrite(
        runs.map((run) => ({
          text: run.atom ? atomToken(run.atom) : run.text,
          marks: strong ? ['bold', ...run.marks] : run.marks,
        })),
        syntax,
      ),
    );
  const [open, close] = syntax.codeBlock ?? ['', ''];
  return andesRichTextWriteText(blocks, {
    inline,
    heading: (block) => inline(block, true),
    quote: syntax.quote ?? '',
    bullet: syntax.bullet ?? '- ',
    code: (text) => (open ? `${open}\n${text}\n${close}` : text),
  });
}

/** How much of each limit a text uses. */
export function andesChannelMeasure(
  text: string,
  limits: readonly AndesChannelLimit[] = [],
): AndesChannelMeasure[] {
  return limits.map((limit) => {
    const segments =
      limit.unit === 'sms-segments' ? andesSmsSegments(text) : undefined;
    const count = limit.count
      ? limit.count(text)
      : (segments?.segments ??
        (limit.unit === 'bytes'
          ? new TextEncoder().encode(text).length
          : [...text].length));
    return {
      unit: limit.unit,
      count,
      max: limit.max,
      severity: limit.severity,
      over: count > limit.max,
      ...(segments && { segments }),
    };
  });
}

/**
 * The message a profile would send from `values` (`body` as HTML, the other fields as text),
 * with its measures and whatever the channel cannot carry. It needs no document, though without
 * a DOM the body's HTML is read as text only.
 */
export function andesChannelWrite(
  profile: AndesChannelProfile,
  values: Readonly<Record<string, string>>,
  options: AndesChannelWriteOptions = {},
): AndesChannelMessage {
  const renderer = options.renderer ?? andesTemplateEngineRenderer;
  const merge = (source: string, escape: 'html' | 'none') => {
    if (options.data === undefined) return source;
    try {
      return renderer.render(source, options.data, {
        escape,
        locale: options.locale,
      });
    } catch {
      // A template that does not parse is shown as written; the editor's checks name why.
      return source;
    }
  };
  const issues: AndesChannelIssue[] = [];
  const measures: Record<string, readonly AndesChannelMeasure[]> = {};
  const fields: Record<string, string> = {};

  const parsed = andesRichTextFromHtml(merge(values['body'] ?? '', 'html'));
  const allowed = applyPolicy(parsed, andesChannelPolicy(profile.content));
  const written = (blocks: readonly AndesRichTextBlock[]) =>
    profile.output === 'html'
      ? andesRichTextToHtml(blocks)
      : markedText(
          blocks,
          profile.output === 'text' ? NO_MARKUP : profile.output,
        );
  fields['body'] = written(allowed);
  if (andesRichTextToHtml(parsed) !== andesRichTextToHtml(allowed)) {
    issues.push({
      field: 'body',
      severity: 'warning',
      message: `${profile.label} does not carry all of this formatting; it was removed.`,
    });
  }

  const all = [
    { key: 'body', label: 'Body', required: true, limits: profile.limits },
    ...(profile.fields ?? []),
  ];
  for (const field of all) {
    if (field.key !== 'body') {
      fields[field.key] = merge(values[field.key] ?? '', 'none');
    }
    const value = fields[field.key] ?? '';
    if (field.required && value.trim() === '') {
      issues.push({
        field: field.key,
        severity: 'error',
        message: `${field.label} is required.`,
      });
    }
    const measured = andesChannelMeasure(value, field.limits);
    measures[field.key] = measured;
    for (const measure of measured.filter((entry) => entry.over)) {
      issues.push({
        field: field.key,
        severity: measure.severity,
        message: `${field.label} is over ${measure.max} ${measure.unit}.`,
      });
    }
  }
  return { channel: profile.id, fields, measures, issues };
}

/* ------------------------------------------------------------------------- built-in profiles */

const PLAIN_TOOLBAR: readonly AndesRichTextToolbarItem[] = [
  'undo',
  'redo',
  'separator',
  'variable',
  'preview',
];

const NO_FORMATTING: AndesChannelContent = {
  marks: [],
  blocks: [],
  links: false,
  images: false,
  tables: false,
  layout: false,
  colors: false,
  fontSize: false,
  align: false,
};

export const ANDES_CHANNEL_DOCUMENT: AndesChannelProfile = {
  id: 'document',
  label: 'Document',
  surface: 'page',
  output: 'html',
  previews: [{ id: 'page', label: 'Page', frame: 'page' }],
};

export const ANDES_CHANNEL_EMAIL: AndesChannelProfile = {
  id: 'email',
  label: 'Email',
  surface: 'column',
  output: 'html',
  fields: [
    {
      key: 'subject',
      label: 'Subject',
      required: true,
      limits: [{ max: 60, unit: 'characters', severity: 'warning' }],
    },
    {
      key: 'preheader',
      label: 'Preview text',
      limits: [{ max: 100, unit: 'characters', severity: 'warning' }],
    },
  ],
  previews: [{ id: 'inbox', label: 'Inbox', frame: 'email' }],
};

export const ANDES_CHANNEL_NOTIFICATION: AndesChannelProfile = {
  id: 'notification',
  label: 'In-app notification',
  surface: 'plain',
  content: {
    ...NO_FORMATTING,
    marks: ['bold', 'italic'],
    links: true,
  },
  toolbar: ['bold', 'italic', 'link', 'separator', 'variable', 'preview'],
  output: 'html',
  fields: [{ key: 'title', label: 'Title', required: true }],
  previews: [
    {
      id: 'card',
      label: 'Notification',
      frame: 'card',
      width: 360,
      lines: { title: 1, body: 3 },
    },
  ],
};

export const ANDES_CHANNEL_MESSAGING: AndesChannelProfile = {
  id: 'messaging',
  label: 'Messaging',
  surface: 'plain',
  content: {
    ...NO_FORMATTING,
    marks: ['bold', 'italic', 'strike', 'code'],
    blocks: ['quote', 'bullet', 'ordered', 'code'],
    links: true,
  },
  toolbar: [
    'bold',
    'italic',
    'strike',
    'code',
    'link',
    'separator',
    'bulletList',
    'orderedList',
    'quote',
    'codeBlock',
    'separator',
    'variable',
    'preview',
  ],
  output: ANDES_MARKUP_CHAT,
  limits: [{ max: 4096, unit: 'characters', severity: 'error' }],
  previews: [
    { id: 'bubble', label: 'Chat bubble', frame: 'bubble', width: 360 },
  ],
};

export const ANDES_CHANNEL_SMS: AndesChannelProfile = {
  id: 'sms',
  label: 'SMS',
  surface: 'plain',
  content: NO_FORMATTING,
  toolbar: PLAIN_TOOLBAR,
  output: 'text',
  limits: [{ max: 3, unit: 'sms-segments', severity: 'warning' }],
  previews: [{ id: 'sms', label: 'Message', frame: 'bubble', width: 360 }],
};

export const ANDES_CHANNEL_PUSH: AndesChannelProfile = {
  id: 'push',
  label: 'Push notification',
  surface: 'plain',
  content: NO_FORMATTING,
  toolbar: PLAIN_TOOLBAR,
  output: 'text',
  fields: [
    {
      key: 'title',
      label: 'Title',
      required: true,
      limits: [{ max: 65, unit: 'characters', severity: 'warning' }],
    },
  ],
  limits: [
    { max: 240, unit: 'characters', severity: 'warning' },
    { max: 4096, unit: 'bytes', severity: 'error' },
  ],
  previews: [
    {
      id: 'lock',
      label: 'Lock screen',
      frame: 'notification',
      width: 360,
      lines: { title: 1, body: 4 },
    },
    {
      id: 'shade',
      label: 'Notification list',
      frame: 'notification',
      width: 360,
      lines: { title: 1, body: 2 },
    },
  ],
};

export const ANDES_CHANNEL_PROFILES: readonly AndesChannelProfile[] = [
  ANDES_CHANNEL_DOCUMENT,
  ANDES_CHANNEL_EMAIL,
  ANDES_CHANNEL_NOTIFICATION,
  ANDES_CHANNEL_MESSAGING,
  ANDES_CHANNEL_SMS,
  ANDES_CHANNEL_PUSH,
];

/** The application's own profiles; one with a built-in's id replaces it. */
export const ANDES_APP_CHANNEL_PROFILES = new InjectionToken<
  readonly AndesChannelProfile[]
>('ANDES_APP_CHANNEL_PROFILES');

export function provideAndesChannelProfiles(
  ...profiles: readonly AndesChannelProfile[]
): Provider {
  return profiles.map((profile) => ({
    provide: ANDES_APP_CHANNEL_PROFILES,
    useValue: profile,
    multi: true,
  }));
}
