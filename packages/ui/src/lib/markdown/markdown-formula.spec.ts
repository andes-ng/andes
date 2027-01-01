import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AndesMarkdown } from './markdown';
import { ANDES_MARKDOWN_FORMULAS } from './markdown-drawing';
import { AndesMarkdownRenderer } from './markdown-renderer';

@Component({
  imports: [AndesMarkdown, AndesMarkdownRenderer],
  template: `<andes-markdown [source]="source()" [streaming]="streaming()">
    @if (custom()) {
      <ng-template andesMarkdownRenderer="inlineMath" let-node>
        <b class="mine">{{ node.value }}</b>
      </ng-template>
    }
  </andes-markdown>`,
})
class Host {
  readonly source = signal('');
  readonly streaming = signal(false);
  readonly custom = signal(false);
}

const paint = async (source: string, target: HTMLElement, block: boolean) => {
  if (source.includes('broken')) throw new Error('invalid');
  target.textContent = `${block ? 'block' : 'inline'}:${source}`;
};

async function setup(source: string, configure?: (host: Host) => void) {
  const draw = vi.fn(paint);
  TestBed.configureTestingModule({
    providers: [{ provide: ANDES_MARKDOWN_FORMULAS, useValue: { draw } }],
  });
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.source.set(source);
  configure?.(fixture.componentInstance);
  const settle = async () => {
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve));
    fixture.detectChanges();
  };
  await settle();
  const root = fixture.nativeElement as HTMLElement;
  return { host: fixture.componentInstance, root, draw, settle };
}

const drawn = (root: HTMLElement) =>
  [...root.querySelectorAll('.andes-markdown__formula:not([hidden])')].map(
    (node) => node.textContent,
  );

describe('AndesMarkdown: formulas', () => {
  it('reads and draws inline and block formulas without asking', async () => {
    const { root } = await setup('Area $r^2$.\n\n$$\na+b\n$$');

    expect(drawn(root)).toEqual(['inline:r^2', 'block:a+b']);
    expect(root.querySelector('code')).toBeNull();
  });

  it('keeps an inline formula inside its line of text', async () => {
    const { root } = await setup('Area $r^2$ here.');
    const sheet = root.querySelector<HTMLElement>(
      '.andes-markdown__formula > *',
    );

    expect(sheet?.tagName).toBe('SPAN');
    expect(sheet?.style.display).toBe('');
  });

  it('names the region of a block formula and lets the keyboard reach it', async () => {
    const { root } = await setup('$$a+b$$');
    const region = root.querySelector('.andes-markdown__formula');

    expect(region?.getAttribute('role')).toBe('group');
    expect(region?.getAttribute('aria-label')).toBe('Formula');
    expect(region?.getAttribute('tabindex')).toBe('0');
  });

  it('keeps the source of a formula that cannot be drawn', async () => {
    const { root } = await setup('$broken$\n\n$$\nbroken\n$$');

    expect(drawn(root)).toEqual([]);
    expect(
      root.querySelector('.andes-markdown__inline-code')?.textContent,
    ).toBe('broken');
    expect(root.querySelector('andes-markdown-code code')?.textContent).toBe(
      'broken',
    );
  });

  it('shows the source while a block formula is still being written', async () => {
    const { root, draw, host, settle } = await setup('$$\na+', (it) =>
      it.streaming.set(true),
    );

    expect(draw).not.toHaveBeenCalled();
    expect(root.querySelector('andes-markdown-code')).not.toBeNull();

    host.source.set('$$\na+b\n$$');
    await settle();

    expect(drawn(root)).toEqual(['block:a+b']);
  });

  it('leaves a formula to a renderer of the application', async () => {
    const { root, draw } = await setup('$x$', (host) => host.custom.set(true));

    expect(root.querySelector('.mine')?.textContent).toBe('x');
    expect(draw).not.toHaveBeenCalled();
  });
});
