/**
 * Downloading the document as a Word or PDF file. The library converts nothing and asks no
 * server for anything: it writes a request (a self-contained page, the regions, the page set-up)
 * and hands it to a converter the application provides, then saves what comes back. Here live the
 * request, the checks on what leaves and on what returns, and the state of one conversion.
 */
import { signal } from '@angular/core';

import {
  andesDecodeHtmlEntities,
  andesRewriteHtmlTags,
} from '../template-engine';
import type { AndesRichTextBlock } from './rich-text-model';
import {
  andesRichTextEscapeHtml,
  andesRichTextSanitizeImageSrc,
} from './rich-text-url';
import {
  AndesRichTextBrand,
  AndesRichTextPage,
  andesRichTextPageMargins,
  andesRichTextPageSize,
  andesRichTextToInlineHtml,
  andesRichTextToPrintHtml,
} from './rich-text-export';

/** The file formats a download can ask for. */
export type AndesRichTextDownloadFormat = 'docx' | 'pdf';

/** What the converter is given: everything needed to write the file, and nothing to fetch. */
export interface AndesRichTextDownloadRequest {
  readonly format: AndesRichTextDownloadFormat;
  /**
   * A complete HTML page with its styles inline and in `<style>`: the content only, without the
   * header and footer. It holds no script, and its images are `data:` or `https:` addresses (or
   * addresses of the application itself).
   */
  readonly html: string;
  readonly title: string;
  /** The title as a safe file name, with the extension. */
  readonly fileName: string;
  /** Millimetres; `width` and `height` already turned for the orientation. */
  readonly page: {
    readonly width: number;
    readonly height: number;
    readonly orientation: 'portrait' | 'landscape';
    readonly margins: {
      readonly top: number;
      readonly right: number;
      readonly bottom: number;
      readonly left: number;
    };
  };
  /**
   * The HTML to repeat at the top and bottom of every page, `''` when there is none. The tokens
   * `{{ system.page }}` and `{{ system.pages }}` stay, for the converter's page numbers.
   */
  readonly header: string;
  readonly footer: string;
  /** A different header and footer for the first page, or `null`. */
  readonly firstPage: {
    readonly header: string;
    readonly footer: string;
  } | null;
  /** The lines of the watermark, none when there is no watermark. */
  readonly watermark: readonly string[];
  /** A BCP 47 language tag. */
  readonly lang: string;
}

/**
 * Turns a request into the file, or into an address the browser can download it from. Give up
 * when `signal` aborts: the editor ignores what arrives after.
 */
export type AndesRichTextConverter = (
  request: AndesRichTextDownloadRequest,
  context: { readonly signal: AbortSignal },
) => Promise<Blob | string>;

/** One converter per format the application can write; a download is offered for each. */
export type AndesRichTextConverters = Readonly<
  Partial<Record<AndesRichTextDownloadFormat, AndesRichTextConverter>>
>;

const MAX_NAME_LENGTH = 100;
const RESERVED_NAMES = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/i;

/** The title as a file name every system accepts, with the format's extension. */
export function andesRichTextDownloadFileName(
  title: string,
  format: AndesRichTextDownloadFormat,
): string {
  let name = title
    // Control and format characters (the ones that reverse the reading order among them) go.
    .replace(/[\p{Cc}\p{Cf}]/gu, '')
    .replace(/[\\/:*?"<>|]/g, ' ')
    .replace(/\s+/g, ' ')
    .slice(0, MAX_NAME_LENGTH)
    // A leading dot hides a file; a trailing dot or space is dropped by some systems.
    .replace(/^[. ]+|[. ]+$/g, '');
  if (name === '') name = 'document';
  if (RESERVED_NAMES.test(name)) name = `_${name}`;
  return `${name}.${format}`;
}

/**
 * The address a converter returned, when saving it is safe: `https:`, `blob:`, or the
 * application's own origin. `null` for anything else (`javascript:`, `data:`, plain `http:`).
 */
export function andesRichTextDownloadHref(
  url: string,
  base: string,
): string | null {
  if (url.trim() === '') return null;
  let parsed: URL;
  let own: URL;
  try {
    own = new URL(base);
    parsed = new URL(url, own);
  } catch {
    return null;
  }
  if (parsed.protocol === 'https:' || parsed.protocol === 'blob:') {
    return parsed.href;
  }
  return parsed.protocol === 'http:' && parsed.origin === own.origin
    ? parsed.href
    : null;
}

/**
 * The image addresses a converter may read. It usually runs on a server, where an address can
 * reach what the reader's browser cannot, so only embedded images, `https:` and the
 * application's own origin stay; the others leave their alternative text in their place.
 */
function keepReadableImages(html: string, base: string): string {
  return andesRewriteHtmlTags(html, (tag) => {
    if (tag.name !== 'img') return undefined;
    const source = tag.attributes.find((a) => a.name === 'src');
    const alt = tag.attributes.find((a) => a.name === 'alt')?.value ?? '';
    const raw = andesDecodeHtmlEntities(source?.value ?? '');
    const safe = andesRichTextSanitizeImageSrc(raw);
    const href = safe?.startsWith('data:')
      ? safe
      : safe === null || safe.startsWith('{{') || safe.startsWith('cid:')
        ? null
        : andesRichTextDownloadHref(safe, base);
    if (!source || href === null) return alt;
    source.value = andesRichTextEscapeHtml(href);
    const attributes = tag.attributes
      .map((a) => (a.value === null ? ` ${a.name}` : ` ${a.name}="${a.value}"`))
      .join('');
    return `<img${attributes}>`;
  });
}

/** Tells a renderer that obeys it to load nothing but pictures, and to run nothing. */
const POLICY =
  '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data: https:; style-src \'unsafe-inline\'">';

export interface RichTextDownloadSource {
  readonly blocks: readonly AndesRichTextBlock[];
  readonly header: readonly AndesRichTextBlock[];
  readonly footer: readonly AndesRichTextBlock[];
  readonly firstPage: {
    readonly header: readonly AndesRichTextBlock[];
    readonly footer: readonly AndesRichTextBlock[];
  } | null;
  readonly title: string;
  readonly page: AndesRichTextPage | null;
  readonly brand: AndesRichTextBrand | null;
  readonly watermark: readonly string[];
  readonly lang: string;
  readonly dir: 'ltr' | 'rtl';
  /** The address the application's own relative paths start from. */
  readonly base: string;
}

/** The request for one format, written from the document's blocks. */
export function richTextDownloadRequest(
  format: AndesRichTextDownloadFormat,
  source: RichTextDownloadSource,
): AndesRichTextDownloadRequest {
  const { brand, lang, dir, base } = source;
  const region = (blocks: readonly AndesRichTextBlock[]) =>
    keepReadableImages(
      andesRichTextToInlineHtml(blocks, { brand, newTabLinks: false }),
      base,
    );
  const page = andesRichTextToPrintHtml(source.blocks, {
    brand,
    // The regions travel apart, so the page carries neither.
    page: { ...source.page, header: '', footer: '' },
    title: source.title,
    lang,
    dir,
    newTabLinks: false,
  });
  const size = andesRichTextPageSize(source.page);
  return {
    format,
    html: keepReadableImages(page, base).replace(
      '<meta charset="utf-8">',
      `<meta charset="utf-8">\n${POLICY}`,
    ),
    title: source.title,
    fileName: andesRichTextDownloadFileName(source.title, format),
    page: {
      ...size,
      orientation: source.page?.orientation ?? 'portrait',
      margins: andesRichTextPageMargins(source.page),
    },
    header: region(source.header),
    footer: region(source.footer),
    firstPage: source.firstPage
      ? {
          header: region(source.firstPage.header),
          footer: region(source.firstPage.footer),
        }
      : null,
    watermark: source.watermark,
    lang,
  };
}

/** The conversion on screen: running, or failed and waiting to be tried again. */
export interface RichTextDownloadState {
  readonly format: AndesRichTextDownloadFormat;
  readonly failed: boolean;
  /** What the download was asked to merge, for trying again. */
  readonly data: unknown;
}

/** How long a temporary address outlives the click that saves it. */
const RELEASE_AFTER_MS = 1000;

/** One conversion at a time: start, cancel, fail, and save the result. */
export class RichTextDownloads {
  readonly state = signal<RichTextDownloadState | null>(null);
  /** The file waiting to be saved, until the editor's link has followed it. */
  readonly saving = signal<{
    readonly href: string;
    readonly name: string;
    readonly target: string | undefined;
  } | null>(null);
  private running: AbortController | null = null;
  private readonly temporary = new Map<string, ReturnType<typeof setTimeout>>();

  constructor(private readonly document: Document) {}

  async start(
    request: AndesRichTextDownloadRequest,
    convert: AndesRichTextConverter,
    data: unknown,
  ): Promise<void> {
    this.running?.abort();
    const running = new AbortController();
    this.running = running;
    const { format, fileName } = request;
    this.state.set({ format, data, failed: false });
    try {
      const result = await convert(request, { signal: running.signal });
      if (running.signal.aborted) return;
      this.save(result, fileName);
      this.state.set(null);
    } catch {
      if (running.signal.aborted) return;
      this.state.set({ format, data, failed: true });
    }
  }

  /** A download that could not even be asked for. */
  fail(format: AndesRichTextDownloadFormat, data: unknown): void {
    this.cancel();
    this.state.set({ format, data, failed: true });
  }

  /** Stops the conversion in progress, or puts a failure away. */
  cancel(): void {
    this.running?.abort();
    this.running = null;
    this.state.set(null);
  }

  destroy(): void {
    this.cancel();
    for (const [url, timer] of this.temporary) {
      clearTimeout(timer);
      URL.revokeObjectURL(url);
    }
    this.temporary.clear();
  }

  /** Puts the result in `saving`, for the editor's link to follow. */
  private save(result: Blob | string, name: string): void {
    const base = this.document.baseURI;
    let href: string | null;
    if (typeof result === 'string') {
      href = andesRichTextDownloadHref(result, base);
      if (href === null) throw new Error('Unsafe download address');
    } else {
      const url = URL.createObjectURL(result);
      this.temporary.set(
        url,
        setTimeout(() => {
          this.temporary.delete(url);
          URL.revokeObjectURL(url);
        }, RELEASE_AFTER_MS),
      );
      href = url;
    }
    // A browser ignores the file name of another origin and would leave the editor for it.
    const elsewhere =
      !href.startsWith('blob:') &&
      new URL(href).origin !== this.document.defaultView?.location.origin;
    this.saving.set({
      href,
      name,
      target: elsewhere ? '_blank' : undefined,
    });
  }
}
