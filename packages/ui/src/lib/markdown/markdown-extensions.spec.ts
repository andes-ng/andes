import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { must } from '../../testing/must';
import { AndesMarkdown } from './markdown';
import { andesParseMarkdown } from './markdown-parser';
import { AndesMarkdownRenderer } from './markdown-renderer';

@Component({
  imports: [AndesMarkdown, AndesMarkdownRenderer],
  template: `<andes-markdown
    [source]="source()"
    [streaming]="streaming()"
    [math]="math()"
    [sources]="sources"
    citationStyle="number"
  >
    @if (custom()) {
      <ng-template andesMarkdownRenderer="math" let-node>
        <div class="typeset">{{ node.value }}</div>
      </ng-template>
      <ng-template andesMarkdownRenderer="inlineMath" let-node>
        <i class="typeset-inline">{{ node.value }}</i>
      </ng-template>
    }
  </andes-markdown>`,
})
class Host {
  readonly source = signal('');
  readonly streaming = signal(false);
  readonly math = signal(false);
  readonly custom = signal(false);
  readonly sources = {
    spec: { title: 'The specification', url: 'https://example.org/spec' },
  };
}

function setup(source: string, configure?: (host: Host) => void) {
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.source.set(source);
  configure?.(fixture.componentInstance);
  fixture.detectChanges();
  const root = fixture.nativeElement.querySelector(
    'andes-markdown',
  ) as HTMLElement;
  return { fixture, host: fixture.componentInstance, root };
}

const links = (root: HTMLElement) =>
  [...root.querySelectorAll('a')].map((a) => [
    a.textContent?.replace('(opens in a new tab)', '').trim(),
    a.getAttribute('href'),
  ]);

describe('AndesMarkdown: reference links', () => {
  it('resolves full, collapsed and shortcut references and hides the definitions', () => {
    const { root } = setup(
      'See [the docs][Docs], [docs][] and [docs].\n\n[docs]: https://example.org/d "Manual"',
    );

    expect(links(root)).toEqual([
      ['the docs', 'https://example.org/d'],
      ['docs', 'https://example.org/d'],
      ['docs', 'https://example.org/d'],
    ]);
    expect(root.textContent).not.toContain('example.org');
    expect(root.querySelector('a')?.getAttribute('title')).toBe('Manual');
  });

  it('applies the address rules to a referenced address', () => {
    const { root } = setup('[x][bad]\n\n[bad]: javascript:alert(1)');

    expect(root.querySelector('a')).toBeNull();
    expect(root.textContent?.trim()).toBe('x');
  });

  it('keeps an unknown reference and a definition inside a fence as written', () => {
    const { root } = setup('[x][nope]\n\n```\n[nope]: /a\n```');

    expect(root.querySelector('a')).toBeNull();
    expect(root.textContent).toContain('[x][nope]');
    expect(root.textContent).toContain('[nope]: /a');
  });

  it('links earlier blocks when the definition arrives later in a stream', () => {
    const first = andesParseMarkdown('see [a]\n\nmore\n\n', {
      streaming: true,
    });
    const next = andesParseMarkdown(
      'see [a]\n\nmore\n\n[a]: /a',
      { streaming: true },
      first,
    );

    expect(next.blocks[0]).toMatchObject({
      children: [{ type: 'text' }, { type: 'link', href: '/a' }],
    });
    expect(next.blocks).toHaveLength(2);
  });
});

describe('AndesMarkdown: footnotes', () => {
  const doc =
    'One[^b] two[^a] one again[^b] none[^z].\n\n[^a]: Second note.\n[^b]: First note\n    continued.';

  it('numbers the notes by first use and lists them at the end', () => {
    const { root } = setup(doc);
    const refs = [
      ...root.querySelectorAll('.andes-markdown__footnote-ref'),
    ].map((ref) => ref.textContent?.trim());
    const notes = [
      ...root.querySelectorAll('.andes-markdown__footnotes li'),
    ].map((note) => note.textContent?.trim());

    expect(refs).toEqual(['1', '2', '1']);
    expect(notes).toEqual(['First note continued.', 'Second note.']);
    expect(root.textContent).toContain('[^z]');
  });

  it('numbers and lists a note that only another note points at', () => {
    const { root } = setup('a[^x]\n\n[^x]: see[^y]\n\n[^y]: deeper');

    expect(
      [...root.querySelectorAll('.andes-markdown__footnote-ref')].map((ref) =>
        ref.textContent?.trim(),
      ),
    ).toEqual(['1', '2']);
    expect(root.querySelectorAll('.andes-markdown__footnotes li')).toHaveLength(
      2,
    );
  });

  it('moves focus to the note and back to the reference', () => {
    const { fixture, root } = setup(doc);
    document.body.appendChild(fixture.nativeElement);
    const ref = must(
      root.querySelector<HTMLAnchorElement>('.andes-markdown__footnote-ref a'),
    );
    const note = must(
      root.querySelector<HTMLElement>('.andes-markdown__footnotes li'),
    );
    ref.click();

    expect(document.activeElement).toBe(note);
    const back = must(note.querySelector<HTMLAnchorElement>('a[aria-label]'));
    expect(back.getAttribute('aria-label')).toBe('Back to reference 1');
    back.click();
    expect(document.activeElement).toBe(ref);
    fixture.nativeElement.remove();
  });
});

describe('AndesMarkdown: callouts', () => {
  it('draws a marked quote as a library alert with its own title', () => {
    const { root } = setup('> [!WARNING]\n> Mind the **gap**.');
    const alert = must(root.querySelector('andes-alert'));

    expect(
      alert.querySelector('[data-severity]')?.getAttribute('data-severity'),
    ).toBe('warning');
    expect(alert.textContent).toContain('Warning');
    expect(alert.querySelector('strong')?.textContent).toBe('gap');
    expect(alert.textContent).not.toContain('[!WARNING]');
    expect(root.querySelector('blockquote')).toBeNull();
  });

  it('keeps an unknown marker and an empty callout as an ordinary quote', () => {
    const { root } = setup('> [!MAYBE]\n> x\n\ntext\n\n> [!NOTE]');

    expect(root.querySelector('andes-alert')).toBeNull();
    expect(root.querySelectorAll('blockquote')).toHaveLength(2);
  });
});

describe('AndesMarkdown: math', () => {
  const doc = 'Area $\\pi r^2$, price $5 and $6.\n$$\na^2 + b^2\n$$';

  it('leaves dollars as text unless asked', () => {
    const { root } = setup(doc);

    expect(root.textContent).toContain('$\\pi r^2$');
  });

  it('shows the source of a formula as code, and prices as text', () => {
    const { root } = setup(doc, (h) => h.math.set(true));

    expect(
      root.querySelector('.andes-markdown__inline-code')?.textContent,
    ).toBe('\\pi r^2');
    expect(root.querySelector('andes-markdown-code code')?.textContent).toBe(
      'a^2 + b^2',
    );
    expect(root.textContent).toContain('price $5 and $6.');
  });

  it('hands formulas to the renderers of the page', () => {
    const { root } = setup(doc, (h) => {
      h.math.set(true);
      h.custom.set(true);
    });

    expect(root.querySelector('.typeset-inline')?.textContent).toBe('\\pi r^2');
    expect(root.querySelector('.typeset')?.textContent).toBe('a^2 + b^2');
  });
});

describe('AndesMarkdown: typing indicator and citation preview', () => {
  it('shows a typing indicator only while the text streams, also before the first chunk', () => {
    const { fixture, host, root } = setup('', (h) => h.streaming.set(true));
    const caret = () => root.querySelector('.andes-markdown__caret');

    expect(caret()?.getAttribute('aria-hidden')).toBe('true');
    host.streaming.set(false);
    fixture.detectChanges();
    expect(caret()).toBeNull();
  });

  it('puts a numbered citation behind a tooltip with the source title', () => {
    const { root } = setup('As written [spec].');

    expect(
      root.querySelector('andes-tooltip a.andes-markdown__citation'),
    ).not.toBeNull();
  });
});
