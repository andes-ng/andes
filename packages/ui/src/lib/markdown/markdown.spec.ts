import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';

import { lucideCheck } from '@ng-icons/lucide';

import { lucideName } from '../../testing/lucide';
import { must } from '../../testing/must';
import { AndesMarkdown } from './markdown';
import { AndesMarkdownBlocks } from './markdown-blocks';
import { AndesMarkdownInlines } from './markdown-inlines';
import { AndesMarkdownRenderer } from './markdown-renderer';
import type {
  AndesMarkdownCopy,
  AndesMarkdownLinkClick,
  AndesMarkdownSource,
} from './markdown-types';

@Component({
  imports: [
    AndesMarkdown,
    AndesMarkdownBlocks,
    AndesMarkdownInlines,
    AndesMarkdownRenderer,
  ],
  template: `<andes-markdown
    [source]="source()"
    [size]="size()"
    [density]="density()"
    [display]="display()"
    [headingLevelStart]="start()"
    [headingAnchors]="anchors()"
    [idPrefix]="prefix()"
    [contentWidth]="width()"
    [externalLinks]="external()"
    [allowImages]="images()"
    [sources]="sources()"
    [citationStyle]="citationStyle()"
    [streaming]="streaming()"
    [highlight]="highlight()"
    [hardBreaks]="hardBreaks()"
    [labels]="labels()"
    (linkClick)="clicks.push($event)"
    (copied)="copies.push($event)"
    (copyFailed)="failures.push($event)"
  >
    @if (custom()) {
      <ng-template
        andesMarkdownRenderer="heading"
        let-heading
        let-level="level"
        let-id="id"
      >
        <p
          class="custom-heading"
          role="heading"
          [id]="id"
          [attr.aria-level]="level"
        >
          <andes-markdown-inlines [nodes]="heading.children" />
        </p>
      </ng-template>
      <ng-template andesMarkdownRenderer="code" let-code let-copy="copy">
        <button type="button" class="custom-code" (click)="copy()">
          {{ code.language }}:{{ code.value }}
        </button>
      </ng-template>
      <ng-template
        andesMarkdownRenderer="link"
        let-link
        let-external="external"
      >
        <span class="custom-link" [attr.data-external]="external">{{
          link.href
        }}</span>
      </ng-template>
      <ng-template andesMarkdownRenderer="inlineCode" let-code>
        <kbd class="custom-key">{{ code.value }}</kbd>
      </ng-template>
      <ng-template andesMarkdownRenderer="hr"
        ><div class="custom-rule"></div
      ></ng-template>
      <ng-template andesMarkdownRenderer="blockquote" let-quote>
        <aside class="custom-quote">
          <andes-markdown-blocks [blocks]="quote.children" />
        </aside>
      </ng-template>
    }
  </andes-markdown>`,
})
class Host {
  readonly source = signal('');
  readonly size = signal<'sm' | 'md' | 'lg'>('md');
  readonly density = signal<'default' | 'compact'>('default');
  readonly display = signal<'block' | 'inline'>('block');
  readonly start = signal(1);
  readonly anchors = signal(false);
  readonly prefix = signal('');
  readonly width = signal<number | string | null>(null);
  readonly external = signal<'auto' | 'always' | 'never'>('auto');
  readonly images = signal(true);
  readonly sources = signal<Record<string, AndesMarkdownSource>>({});
  readonly citationStyle = signal<'label' | 'number'>('label');
  readonly streaming = signal(false);
  readonly highlight = signal(true);
  readonly hardBreaks = signal(false);
  readonly labels = signal<Record<string, string> | undefined>(undefined);
  readonly custom = signal(false);
  readonly clicks: AndesMarkdownLinkClick[] = [];
  readonly copies: AndesMarkdownCopy[] = [];
  readonly failures: unknown[] = [];
}

function setup(source = '', configure?: (host: Host) => void) {
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.source.set(source);
  configure?.(fixture.componentInstance);
  fixture.detectChanges();
  const root = fixture.nativeElement.querySelector(
    'andes-markdown',
  ) as HTMLElement;
  return { fixture, host: fixture.componentInstance, root };
}

/** Waits for the highlighter to load and for pending promises, then draws. */
async function settle(fixture: ComponentFixture<unknown>) {
  await vi.dynamicImportSettled();
  await fixture.whenStable();
  fixture.detectChanges();
}

function mockClipboard(write: (text: string) => Promise<void>) {
  Object.defineProperty(window.navigator, 'clipboard', {
    configurable: true,
    value: { writeText: vi.fn(write) },
  });
  return (
    window.navigator.clipboard as unknown as {
      writeText: ReturnType<typeof vi.fn>;
    }
  ).writeText;
}

describe('AndesMarkdown: structure and accessibility', () => {
  it('draws headings, paragraphs and emphasis as semantic elements', () => {
    const { root } = setup(
      '# Title\n\nSome **bold**, *italic* and ~~gone~~ text with `code`.\n\n## Second',
    );

    expect(root.querySelector('h1')?.textContent).toContain('Title');
    expect(root.querySelector('h2')?.textContent).toContain('Second');
    expect(root.querySelector('p')?.textContent).toBe(
      'Some bold, italic and gone text with code.',
    );
    expect(root.querySelector('strong')?.textContent).toBe('bold');
    expect(root.querySelector('em')?.textContent).toBe('italic');
    expect(root.querySelector('del')?.textContent).toBe('gone');
    expect(root.querySelector('code')?.textContent).toBe('code');
  });

  it('keeps the spaces between words, links and line endings', () => {
    const { root } = setup('one [two](/x) three\nfour **five** six');

    expect(root.querySelector('p')?.textContent).toBe(
      'one two three four five six',
    );
  });

  it('gives headings stable, unique ids, with a prefix', () => {
    const { fixture, host, root } = setup(
      '# Same\n\n## Same\n\n### Other thing',
    );

    expect([...root.querySelectorAll('andes-title')].map((h) => h.id)).toEqual([
      'same',
      'same-1',
      'other-thing',
    ]);
    host.prefix.set('doc-');
    fixture.detectChanges();

    expect([...root.querySelectorAll('andes-title')].map((h) => h.id)).toEqual([
      'doc-same',
      'doc-same-1',
      'doc-other-thing',
    ]);
  });

  it('shifts heading levels and stops at h6', () => {
    const { root } = setup('# a\n\n## b\n\n###### c', (host) =>
      host.start.set(3),
    );

    expect(
      [...root.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => h.tagName),
    ).toEqual(['H3', 'H4', 'H6']);
  });

  it('draws bullet, ordered and nested lists as list elements', () => {
    const { root } = setup('- a\n  - b\n- c\n\n3. x\n4. y');

    expect(root.querySelectorAll('ul')).toHaveLength(2);
    expect(root.querySelectorAll('ul ul > li')).toHaveLength(1);
    expect(root.querySelector('ol')?.getAttribute('start')).toBe('3');
    expect(root.querySelectorAll('ol > li')).toHaveLength(2);
    // A tight list has no paragraph elements around its items.
    expect(root.querySelector('li p')).toBeNull();
  });

  it('draws the items of a loose list as paragraphs', () => {
    const { root } = setup('- a\n\n- b');

    expect(root.querySelectorAll('li p')).toHaveLength(2);
  });

  it('draws block quotes and rules', () => {
    const { root } = setup('> quoted\n\n---');

    expect(root.querySelector('blockquote p')?.textContent).toBe('quoted');
    expect(
      root
        .querySelector('andes-divider [role="separator"]')
        ?.getAttribute('aria-orientation'),
    ).toBe('horizontal');
  });

  it('leaves the space around a rule to the document', () => {
    const { root } = setup('a\n\n---\n\nb');
    const divider = root.querySelector('andes-divider') as HTMLElement;

    // The divider pads itself by default, which would add to the space between blocks.
    expect(divider.style.getPropertyValue('--andes-divider-margin')).toBe(
      '0px',
    );
  });

  it('draws a table with header scopes, alignment and a labelled scroll group', () => {
    const { root } = setup('| Name | Qty |\n|:--|--:|\n| a | 1 |\n| b | 2 |');
    const region = root.querySelector('[role="group"]');

    expect(region?.getAttribute('aria-label')).toBe('Table');
    expect(region?.querySelector('andes-table')).not.toBeNull();
    // The tab stop belongs to the table's own scroll box, and only while it overflows.
    expect(region?.hasAttribute('tabindex')).toBe(false);
    expect(
      [...root.querySelectorAll('th')].map((th) => th.getAttribute('scope')),
    ).toEqual(['col', 'col']);
    expect(root.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(
      root.querySelector('td:nth-child(2)')?.getAttribute('data-align'),
    ).toBe('right');
    expect(root.querySelector('thead th')?.getAttribute('data-align')).toBe(
      'left',
    );
  });

  it('holds the place of a loading image with a skeleton', () => {
    const { root } = setup('![diagram](https://example.org/diagram.png)');

    expect(
      root.querySelector('.andes-image__placeholder--skeleton'),
    ).not.toBeNull();
  });

  it('draws task lists with read-only library checkboxes named by their text', () => {
    const { root } = setup('- [ ] write the parser\n- [x] ship it');
    const boxes = root.querySelectorAll('andes-checkbox');
    const inputs = root.querySelectorAll<HTMLInputElement>(
      'input[type="checkbox"]',
    );

    expect(boxes).toHaveLength(2);
    expect([...inputs].map((input) => input.checked)).toEqual([false, true]);
    expect(
      [...inputs].map((input) => input.getAttribute('aria-label')),
    ).toEqual(['write the parser', 'ship it']);
    expect(must(inputs[0]).getAttribute('aria-readonly')).toBe('true');

    must(inputs[0]).click();

    expect(must(inputs[0]).checked).toBe(false);
  });

  it('sets the type scale, the density and the content width as attributes and properties', () => {
    const { fixture, host, root } = setup('text', (h) => {
      h.size.set('lg');
      h.density.set('compact');
      h.width.set(600);
    });

    expect(root.getAttribute('data-size')).toBe('lg');
    expect(root.getAttribute('data-density')).toBe('compact');
    expect(root.style.getPropertyValue('--andes-markdown-content-width')).toBe(
      '600px',
    );
    host.width.set('40rem');
    fixture.detectChanges();

    expect(root.style.getPropertyValue('--andes-markdown-content-width')).toBe(
      '40rem',
    );
  });

  it('draws a line ending as a space, or as a break with hardBreaks', () => {
    const { fixture, host, root } = setup('a\nb');

    expect(root.querySelector('br')).toBeNull();
    host.hardBreaks.set(true);
    fixture.detectChanges();

    expect(root.querySelector('br')).not.toBeNull();
  });

  it('draws only the inline markup with display="inline"', () => {
    const { root } = setup('a **b** and [c](/d)\n\n# not a heading', (host) =>
      host.display.set('inline'),
    );

    expect(root.querySelector('p')).toBeNull();
    expect(root.querySelector('h1')).toBeNull();
    expect(root.querySelector('strong')?.textContent).toBe('b');
    expect(root.getAttribute('data-display')).toBe('inline');
  });

  it('draws nothing for an empty text', () => {
    const { root } = setup('');

    expect(root.querySelector('p,h1,ul,pre')).toBeNull();
  });
});

describe('AndesMarkdown: links', () => {
  it('opens links to other sites in a new tab, safely, with a hidden note and an icon', () => {
    const { root } = setup(
      '[site](https://example.org/a) and [local](/docs) and [mail](mailto:a@b.test)',
    );
    const found = [...root.querySelectorAll('a')];
    const site = must(found[0], 'site');
    const local = must(found[1], 'local');
    const mail = must(found[2], 'mail');

    expect(site.getAttribute('target')).toBe('_blank');
    expect(site.getAttribute('rel')).toBe('noopener noreferrer');
    expect(site.querySelector('ng-icon')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
    expect(site.textContent).toContain('(opens in a new tab)');
    expect(local.hasAttribute('target')).toBe(false);
    expect(local.hasAttribute('rel')).toBe(false);
    expect(mail.hasAttribute('target')).toBe(false);
  });

  it('can treat every link as external, or none', () => {
    const { fixture, host, root } = setup('[a](/x) [b](https://example.org)');

    host.external.set('always');
    fixture.detectChanges();

    expect(
      [...root.querySelectorAll('a')].map((a) => a.getAttribute('target')),
    ).toEqual(['_blank', '_blank']);
    host.external.set('never');
    fixture.detectChanges();

    expect(
      [...root.querySelectorAll('a')].map((a) => a.getAttribute('target')),
    ).toEqual([null, null]);
  });

  it('treats links to the page own host as internal', () => {
    const { root } = setup(`[home](${window.location.origin}/page)`);

    expect(root.querySelector('a')?.getAttribute('target')).toBeNull();
  });

  it('reports a click with the address and lets the host stop the navigation', () => {
    const { host, root } = setup('[site](https://example.org/a)');
    const link = root.querySelector('a') as HTMLAnchorElement;
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    host.clicks.length = 0;
    link.addEventListener('click', (e) => e.preventDefault());
    link.dispatchEvent(event);

    expect(host.clicks).toHaveLength(1);
    expect(host.clicks[0]).toMatchObject({
      href: 'https://example.org/a',
      external: true,
    });
    expect(must(host.clicks[0]).event).toBe(event);
  });

  it('autolinks bare addresses, and can be told not to', () => {
    const { root } = setup('see https://example.org/x.');

    expect(root.querySelector('a')?.getAttribute('href')).toBe(
      'https://example.org/x',
    );
    expect(root.querySelector('p')?.textContent).toContain(
      'x (opens in a new tab).',
    );
  });
});

describe('AndesMarkdown: nothing from the text becomes markup', () => {
  const hostile = [
    '<script>window.__pwned = 1</script>',
    '<img src=x onerror="window.__pwned = 2">',
    '<iframe src="javascript:alert(1)"></iframe>',
    '[x](javascript:window.__pwned=3)',
    '[x](JaVa\tScRiPt:window.__pwned=4)',
    '[x](data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==)',
    '![x](javascript:window.__pwned=5)',
    '![x](data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=)',
    '<a href="javascript:window.__pwned=6">x</a>',
    '<https://example.org/"onmouseover="window.__pwned=7>',
    '`<script>`',
    '```html\n<script>window.__pwned = 8</script>\n```',
    '| <script> | b |\n|--|--|\n| <img src=x onerror=1> | d |',
  ].join('\n\n');

  it('writes hostile input as text only', () => {
    const { root } = setup(hostile);

    expect(
      root.querySelector('script, iframe, object, embed, style'),
    ).toBeNull();
    expect(
      root.querySelector('[onerror], [onclick], [onmouseover], [onload]'),
    ).toBeNull();
    expect((window as unknown as { __pwned?: number }).__pwned).toBeUndefined();
    for (const a of root.querySelectorAll('a')) {
      expect(a.getAttribute('href') ?? '').not.toMatch(
        /^\s*(javascript|data|vbscript):/i,
      );
    }
    for (const img of root.querySelectorAll('img')) {
      expect(img.getAttribute('src') ?? '').not.toMatch(
        /^\s*(javascript|data):/i,
      );
    }
    expect(root.textContent).toContain('<script>window.__pwned = 1</script>');
    expect(root.textContent).toContain(
      '<img src=x onerror="window.__pwned = 2">',
    );
  });

  it('draws a refused link as its text and a refused image as its alt', () => {
    const { root } = setup(
      '[click me](javascript:alert(1)) ![the alt](data:image/png;base64,AAAA)',
    );

    expect(root.querySelector('a')).toBeNull();
    expect(root.querySelector('andes-image')).toBeNull();
    expect(root.querySelector('p')?.textContent).toBe('click me the alt');
  });

  it('draws images through the library image, lazily and without a referrer', () => {
    const { root } = setup('![a cat](https://example.org/cat.png "Cat")');
    const image = root.querySelector('andes-image');
    const img = root.querySelector('img');

    expect(image).not.toBeNull();
    expect(image?.getAttribute('title')).toBe('Cat');
    expect(img?.getAttribute('src')).toBe('https://example.org/cat.png');
    expect(img?.getAttribute('alt')).toBe('a cat');
    expect(img?.getAttribute('loading')).toBe('lazy');
    expect(img?.getAttribute('referrerpolicy')).toBe('no-referrer');
  });

  it('writes images as their alt text when images are off', () => {
    const { root } = setup('![a cat](https://example.org/cat.png)', (host) =>
      host.images.set(false),
    );

    expect(root.querySelector('andes-image')).toBeNull();
    expect(root.querySelector('p')?.textContent).toBe('a cat');
  });
});

describe('AndesMarkdown: code', () => {
  afterEach(() => {
    delete (window.navigator as unknown as { clipboard?: unknown }).clipboard;
  });

  it('draws a fenced block with its language, a copy button and a focusable group that is no landmark', () => {
    const { root } = setup('```ts\nconst a = 1;\n```', (host) =>
      host.highlight.set(false),
    );
    const block = root.querySelector('andes-markdown-code') as HTMLElement;
    const region = block.querySelector('[role="group"]') as HTMLElement;

    expect(
      block.querySelector('.andes-markdown__code-language')?.textContent,
    ).toBe('ts');
    expect(region.getAttribute('tabindex')).toBe('0');
    expect(region.getAttribute('aria-label')).toBe('ts code');
    expect(region.querySelector('code')?.textContent).toBe('const a = 1;');
    expect(block.querySelector('andes-button')).not.toBeNull();
    expect(block.querySelector('button')?.getAttribute('aria-label')).toBe(
      'Copy code',
    );
  });

  it('copies the exact code, reports it, and shows the result', async () => {
    const write = mockClipboard(async () => undefined);
    const { fixture, host, root } = setup('```\nline 1\n  line 2\n```');
    const button = root.querySelector(
      'andes-markdown-code button',
    ) as HTMLButtonElement;
    button.click();
    await settle(fixture);

    expect(write).toHaveBeenCalledWith('line 1\n  line 2');
    expect(host.copies).toEqual([
      { kind: 'code', text: 'line 1\n  line 2', language: undefined },
    ]);
    expect(button.getAttribute('aria-label')).toBe('Copied');
    expect(
      root.querySelector('andes-markdown-code [role="status"]')?.textContent,
    ).toContain('Copied');
    expect(
      lucideName(root.querySelector('andes-markdown-code ng-icon'), {
        lucideCheck,
      }),
    ).toBe('lucideCheck');
  });

  it('goes back to the copy button after a moment', async () => {
    mockClipboard(async () => undefined);
    const { fixture, root } = setup('```\nx\n```');
    const button = root.querySelector(
      'andes-markdown-code button',
    ) as HTMLButtonElement;
    vi.useFakeTimers();
    button.click();
    await vi.advanceTimersByTimeAsync(1700);
    fixture.detectChanges();
    vi.useRealTimers();

    expect(button.getAttribute('aria-label')).toBe('Copy code');
  });

  it('reports a failed copy and says so', async () => {
    mockClipboard(async () => {
      throw new Error('denied');
    });
    const { fixture, host, root } = setup('```\nx\n```');
    const button = root.querySelector(
      'andes-markdown-code button',
    ) as HTMLButtonElement;
    button.click();
    await settle(fixture);

    expect(host.copies).toHaveLength(0);
    expect(host.failures).toHaveLength(1);
    expect(button.getAttribute('aria-label')).toBe('Failed to copy');
  });

  it('fails without a clipboard at all', async () => {
    const { fixture, host, root } = setup('```\nx\n```');
    (
      root.querySelector('andes-markdown-code button') as HTMLButtonElement
    ).click();
    await settle(fixture);

    expect(host.failures).toHaveLength(1);
  });

  it('colours a known language on demand and shows the rest as written', async () => {
    const { fixture, root } = setup(
      '```js\nconst n = 42; // note\nconsole.log("hi");\n```\n\n```unknown-lang\nconst n = 42;\n```',
    );
    await settle(fixture);
    const found = [...root.querySelectorAll('andes-markdown-code code')];
    const first = must(found[0], 'first');
    const second = must(found[1], 'second');

    expect(first.textContent).toBe('const n = 42; // note\nconsole.log("hi");');
    expect(
      first.querySelector('.andes-markdown__token--keyword')?.textContent,
    ).toBe('const');
    expect(
      first.querySelector('.andes-markdown__token--number')?.textContent,
    ).toBe('42');
    expect(
      first.querySelector('.andes-markdown__token--comment')?.textContent,
    ).toBe('// note');
    expect(
      first.querySelector('.andes-markdown__token--string')?.textContent,
    ).toBe('"hi"');
    expect(second.querySelector('span')).toBeNull();
    expect(second.textContent).toBe('const n = 42;');
  });

  it('does not colour or load anything when highlighting is off', async () => {
    const { fixture, root } = setup('```js\nconst n = 1;\n```', (host) =>
      host.highlight.set(false),
    );
    await settle(fixture);

    expect(root.querySelector('.andes-markdown__token')).toBeNull();
  });

  it('wraps long lines by default', () => {
    const { root } = setup('```\nx\n```');

    expect(
      root.querySelector('andes-markdown-code')?.hasAttribute('data-wrap'),
    ).toBe(true);
  });
});

describe('AndesMarkdown: headings with anchors', () => {
  afterEach(() => {
    delete (window.navigator as unknown as { clipboard?: unknown }).clipboard;
  });

  it('adds a labelled link button that copies the address of the heading', async () => {
    const write = mockClipboard(async () => undefined);
    const { fixture, host, root } = setup('# Getting started', (h) =>
      h.anchors.set(true),
    );
    const anchor = root.querySelector('h1 a') as HTMLAnchorElement;

    expect(anchor.getAttribute('aria-label')).toBe('Link to Getting started');
    expect(anchor.getAttribute('href')).toBe('#getting-started');
    anchor.click();
    await settle(fixture);

    expect(write).toHaveBeenCalledWith(
      `${window.location.href.split('#')[0]}#getting-started`,
    );
    expect(host.copies[0]).toMatchObject({ kind: 'heading' });
  });

  it('adds no anchor unless asked', () => {
    const { root } = setup('# Title');

    expect(root.querySelector('h1 a')).toBeNull();
  });
});

describe('AndesMarkdown: citations', () => {
  const sources = {
    wiki: { title: 'Tokyo - Wikipedia', url: 'https://example.org/tokyo' },
    stats: { title: 'Statistics Bureau' },
    bad: { title: 'Bad', url: 'javascript:alert(1)' },
  };

  it('draws a marker as a chip with the source title that links to the source', () => {
    const { root } = setup('Tokyo is big [wiki] and busy [stats].', (host) =>
      host.sources.set(sources),
    );
    const link = root.querySelector(
      'a.andes-markdown__citation',
    ) as HTMLAnchorElement;

    expect(link.getAttribute('href')).toBe('https://example.org/tokyo');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(link.getAttribute('aria-label')).toBe('Tokyo - Wikipedia');
    expect(link.querySelector('andes-tag')?.textContent).toBe(
      'Tokyo - Wikipedia',
    );
    // A source without an address is a chip that is not a link.
    expect(
      root.querySelector('span.andes-markdown__citation')?.textContent,
    ).toBe('Statistics Bureau');
  });

  it('names a numbered citation with the number it shows', () => {
    const { root } = setup('Big [wiki].', (host) => {
      host.sources.set(sources);
      host.citationStyle.set('number');
    });

    expect(
      root
        .querySelector('a.andes-markdown__citation')
        ?.getAttribute('aria-label'),
    ).toBe('1. Tokyo - Wikipedia');
  });

  it('draws numbers in the order the sources first appear, and keeps a number per source', () => {
    const { root } = setup('b [stats] a [wiki] b again [stats]', (host) => {
      host.sources.set(sources);
      host.citationStyle.set('number');
    });

    expect(
      [...root.querySelectorAll('andes-tag')].map((tag) => tag.textContent),
    ).toEqual(['1', '2', '1']);
  });

  it('names a numbered citation without an address by its title for screen readers', () => {
    const { root } = setup('x [stats]', (host) => {
      host.sources.set(sources);
      host.citationStyle.set('number');
    });
    const citation = root.querySelector('span.andes-markdown__citation');

    expect(citation?.querySelector('andes-tag')?.textContent).toBe('1');
    expect(citation?.querySelector('.andes-markdown__sr')?.textContent).toBe(
      ' Statistics Bureau',
    );
  });

  it('never links a citation to an unsafe address', () => {
    const { root } = setup('x [bad]', (host) => host.sources.set(sources));

    expect(root.querySelector('a')).toBeNull();
    expect(root.querySelector('.andes-markdown__citation')).not.toBeNull();
  });

  it('keeps a marker without a source as text', () => {
    const { root } = setup('x [nope] y', (host) => host.sources.set(sources));

    expect(root.querySelector('p')?.textContent).toBe('x [nope] y');
  });
});

describe('AndesMarkdown: streaming', () => {
  it('keeps the elements of finished blocks while text grows', () => {
    const { fixture, host, root } = setup(
      '# Title\n\nfirst paragraph\n\nsecond',
      (h) => h.streaming.set(true),
    );
    const heading = root.querySelector('h1');
    const first = root.querySelectorAll('p')[0];
    const second = must(root.querySelectorAll('p')[1], 'second');
    const secondText = second.firstChild;

    expect(root.getAttribute('aria-busy')).toBe('true');
    expect(root.hasAttribute('data-streaming')).toBe(true);

    for (const chunk of [' par', 'agraph is **long', 'er** now', '\n\nthird']) {
      host.source.update((text) => text + chunk);
      fixture.detectChanges();
    }

    expect(root.querySelector('h1')).toBe(heading);
    expect(root.querySelectorAll('p')[0]).toBe(first);
    expect(root.querySelectorAll('p')[1]).toBe(second);
    expect(root.querySelectorAll('p')).toHaveLength(3);
    expect(second.textContent).toBe('second paragraph is longer now');
    expect(second.firstChild).toBe(secondText);
  });

  it('keeps the same element while the last block grows from a paragraph into other markup', () => {
    const { fixture, host, root } = setup('para', (h) => h.streaming.set(true));
    const paragraph = root.querySelector('p');

    host.source.set('para **bo');
    fixture.detectChanges();

    expect(root.querySelector('p')).toBe(paragraph);
    expect(root.querySelector('strong')?.textContent).toBe('bo');
  });

  it('hides the address of a link that is still being typed, then links it', () => {
    const { fixture, host, root } = setup('see [the doc](https://exam', (h) =>
      h.streaming.set(true),
    );

    expect(root.querySelector('a')).toBeNull();
    expect(root.querySelector('p')?.textContent).toBe('see the doc');
    host.source.set('see [the doc](https://example.org/a) now');
    fixture.detectChanges();

    expect(root.querySelector('a')?.getAttribute('href')).toBe(
      'https://example.org/a',
    );
  });

  it('is no longer busy when the stream ends, and settles to the written text', () => {
    const { fixture, host, root } = setup('text **open', (h) =>
      h.streaming.set(true),
    );
    host.streaming.set(false);
    fixture.detectChanges();

    expect(root.hasAttribute('aria-busy')).toBe(false);
    expect(root.querySelector('strong')).toBeNull();
    expect(root.querySelector('p')?.textContent).toBe('text **open');
  });

  it('streams a code block into view and keeps its element', () => {
    const { fixture, host, root } = setup('```js\nconst a', (h) => {
      h.streaming.set(true);
      h.highlight.set(false);
    });
    const block = root.querySelector('andes-markdown-code');
    host.source.set('```js\nconst a = 1;\nconst b = 2;');
    fixture.detectChanges();

    expect(root.querySelector('andes-markdown-code')).toBe(block);
    expect(root.querySelector('code')?.textContent).toBe(
      'const a = 1;\nconst b = 2;',
    );
  });
});

describe('AndesMarkdown: custom renderers', () => {
  it('replaces headings, code, links, inline code, rules and quotes with the given templates', () => {
    const { root } = setup(
      '## Title\n\nA [link](https://example.org) and `key`.\n\n```ts\nlet a;\n```\n\n---\n\n> quoted',
      (host) => host.custom.set(true),
    );

    const heading = root.querySelector('.custom-heading') as HTMLElement;
    expect(heading.textContent?.trim()).toBe('Title');
    expect(heading.id).toBe('title');
    expect(heading.getAttribute('aria-level')).toBe('2');
    expect(root.querySelector('h2')).toBeNull();
    expect(root.querySelector('.custom-link')?.textContent).toBe(
      'https://example.org',
    );
    expect(
      root.querySelector('.custom-link')?.getAttribute('data-external'),
    ).toBe('true');
    expect(root.querySelector('a')).toBeNull();
    expect(root.querySelector('.custom-key')?.textContent).toBe('key');
    expect(root.querySelector('.custom-code')?.textContent?.trim()).toBe(
      'ts:let a;',
    );
    expect(root.querySelector('andes-markdown-code')).toBeNull();
    expect(root.querySelector('.custom-rule')).not.toBeNull();
    expect(root.querySelector('andes-divider')).toBeNull();
    expect(root.querySelector('aside.custom-quote p')?.textContent).toBe(
      'quoted',
    );
  });

  it('lets a code renderer use the copy function', async () => {
    const write = mockClipboard(async () => undefined);
    const { fixture, host, root } = setup('```ts\nlet a;\n```', (h) =>
      h.custom.set(true),
    );
    (root.querySelector('.custom-code') as HTMLElement).click();
    await settle(fixture);

    expect(write).toHaveBeenCalledWith('let a;');
    expect(host.copies[0]).toMatchObject({ kind: 'code', language: 'ts' });
    delete (window.navigator as unknown as { clipboard?: unknown }).clipboard;
  });

  it('adds and removes a renderer at run time', () => {
    const { fixture, host, root } = setup('## Title', (h) =>
      h.custom.set(true),
    );

    expect(root.querySelector('.custom-heading')).not.toBeNull();
    host.custom.set(false);
    fixture.detectChanges();

    expect(root.querySelector('.custom-heading')).toBeNull();
    expect(root.querySelector('h2')).not.toBeNull();
  });
});

describe('AndesMarkdown: labels', () => {
  it('speaks the given texts', () => {
    const { root } = setup(
      '[a](https://example.org)\n\n```\nx\n```\n\n| a |\n|-|\n| b |',
      (host) =>
        host.labels.set({
          copy: 'Copiar',
          externalLink: '(abre en otra pestaña)',
          table: 'Tabla',
          codeBlock: 'Código {language}',
        }),
    );

    expect(root.querySelector('a')?.textContent).toContain(
      '(abre en otra pestaña)',
    );
    expect(
      root
        .querySelector('andes-markdown-code button')
        ?.getAttribute('aria-label'),
    ).toBe('Copiar');
    expect(
      root.querySelector('[role="group"][aria-label="Tabla"]'),
    ).not.toBeNull();
    expect(root.querySelector('pre')?.getAttribute('aria-label')).toBe(
      'Código Code',
    );
  });
});
