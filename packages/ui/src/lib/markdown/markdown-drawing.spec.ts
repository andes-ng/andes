import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { must } from '../../testing/must';
import { AndesMarkdown } from './markdown';
import { ANDES_MARKDOWN_DRAWINGS } from './markdown-drawing';
import { AndesMarkdownRenderer } from './markdown-renderer';

@Component({
  imports: [AndesMarkdown, AndesMarkdownRenderer],
  template: `<andes-markdown [source]="source()" [streaming]="streaming()">
    @if (custom()) {
      <ng-template andesMarkdownRenderer="code" let-code>
        <pre class="mine">{{ code.value }}</pre>
      </ng-template>
    }
  </andes-markdown>`,
})
class Host {
  readonly source = signal('');
  readonly streaming = signal(false);
  readonly custom = signal(false);
}

const FENCE = '```sketch\na to b\n```';

const paint = async (source: string, target: HTMLElement) => {
  if (source.includes('broken')) throw new Error('invalid');
  target.textContent = `drawn:${source}`;
};

async function setup(source: string, configure?: (host: Host) => void) {
  const draw = vi.fn(paint);
  TestBed.configureTestingModule({
    providers: [
      {
        provide: ANDES_MARKDOWN_DRAWINGS,
        multi: true,
        useValue: { language: 'sketch', draw },
      },
    ],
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

const drawing = (root: HTMLElement) =>
  root.querySelector<HTMLElement>(
    '.andes-markdown__drawing[role="img"]:not([hidden])',
  );
const code = (root: HTMLElement) => root.querySelector('andes-markdown-code');

describe('AndesMarkdown: drawings by language', () => {
  it('draws a fence of a registered language, named after it', async () => {
    const { root } = await setup(FENCE);

    expect(drawing(root)?.textContent).toBe('drawn:a to b');
    expect(drawing(root)?.getAttribute('aria-label')).toBe('sketch diagram');
    expect(code(root)).toBeNull();
  });

  it('keeps the code block for any other language', async () => {
    const { root, draw } = await setup('```ts\nconst a = 1;\n```');

    expect(code(root)).not.toBeNull();
    expect(draw).not.toHaveBeenCalled();
  });

  it('leaves the fence to a code renderer of the application', async () => {
    const { root, draw } = await setup(FENCE, (host) => host.custom.set(true));

    expect(root.querySelector('.mine')?.textContent).toBe('a to b');
    expect(draw).not.toHaveBeenCalled();
  });

  it('shows the source while the fence is still being written', async () => {
    const { root, draw, host, settle } = await setup('```sketch\na to', (it) =>
      it.streaming.set(true),
    );

    expect(code(root)).not.toBeNull();
    expect(draw).not.toHaveBeenCalled();

    host.source.set(FENCE);
    await settle();

    expect(drawing(root)?.textContent).toBe('drawn:a to b');
  });

  it('keeps the source when the drawing cannot be made', async () => {
    const { root } = await setup('```sketch\nbroken\n```');

    expect(code(root)?.textContent).toContain('broken');
    expect(drawing(root)).toBeNull();
  });

  it('offers the source of a drawing on demand', async () => {
    const { root, settle } = await setup(FENCE);
    const toggle = () =>
      must(
        root.querySelector<HTMLButtonElement>(
          '.andes-markdown__drawing-toggle button',
        ),
      );
    expect(toggle().textContent?.trim()).toBe('Show source');

    toggle().click();
    await settle();

    expect(code(root)?.textContent).toContain('a to b');
    expect(drawing(root)).not.toBeNull();
    expect(toggle().textContent?.trim()).toBe('Hide source');
  });

  it('draws again when the theme changes', async () => {
    const { draw, settle } = await setup(FENCE);

    document.documentElement.setAttribute('data-andes-theme', 'dark');
    await settle();
    await settle();
    document.documentElement.removeAttribute('data-andes-theme');

    expect(draw.mock.calls.length).toBeGreaterThan(1);
  });
});
