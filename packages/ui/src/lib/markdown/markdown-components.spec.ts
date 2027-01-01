import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { must } from '../../testing/must';
import { AndesMarkdown } from './markdown';
import type { AndesMarkdownLinkClick } from './markdown-types';

@Component({
  imports: [AndesMarkdown],
  template: `<andes-markdown
    [source]="source()"
    [sources]="sources"
    [headingLevelStart]="start()"
    citationStyle="number"
    (linkClick)="clicks.push($event)"
  />`,
})
class Host {
  readonly source = signal('');
  readonly start = signal(1);
  readonly clicks: AndesMarkdownLinkClick[] = [];
  readonly sources = {
    spec: { title: 'The specification', url: 'https://example.org/spec' },
  };
}

function setup(source: string, configure?: (host: Host) => void) {
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.source.set(source);
  configure?.(fixture.componentInstance);
  fixture.detectChanges();
  const root = fixture.nativeElement as HTMLElement;
  const one = <T extends Element = HTMLElement>(selector: string) =>
    must(root.querySelector<T>(selector), selector);
  return { fixture, host: fixture.componentInstance, root, one };
}

describe('AndesMarkdown is drawn with the library components', () => {
  it('draws a heading as andes-title that keeps the element of its level and its address', () => {
    const { one } = setup('## Second part\n\n###### Sixth');

    const second = one('andes-title#second-part');
    expect(second.querySelector('h2')?.textContent).toContain('Second part');
    expect(second.getAttribute('data-level')).toBe('2');
    const sixth = one('andes-title#sixth');
    expect(sixth.querySelector('h6')).not.toBeNull();
    expect(sixth.getAttribute('data-heading')).toBe('6');
  });

  it('shifts the element of a heading with headingLevelStart', () => {
    const { one } = setup('# Top', (host) => host.start.set(3));

    expect(one('andes-title#top').querySelector('h3')).not.toBeNull();
  });

  it('draws paragraphs and text marks with andes-paragraph and andes-text', () => {
    const { one } = setup('**b** *i* ~~d~~ `c`');

    expect(one('andes-paragraph > p').textContent).toContain('b i d c');
    expect(one('andes-text.andes-markdown__strong strong').textContent).toBe(
      'b',
    );
    expect(one('andes-text.andes-markdown__em em').textContent).toBe('i');
    expect(one('andes-text.andes-markdown__del del').textContent).toBe('d');
    expect(one('andes-text.andes-markdown__inline-code code').textContent).toBe(
      'c',
    );
  });

  it('draws a link through andes-link and keeps its own attributes', () => {
    const { one } = setup('[docs](https://example.org/d "Manual")');

    const anchor = one<HTMLAnchorElement>('andes-link a.andes-markdown__link');
    expect(anchor.getAttribute('href')).toBe('https://example.org/d');
    expect(anchor.getAttribute('title')).toBe('Manual');
    expect(anchor.getAttribute('target')).toBe('_blank');
    expect(anchor.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('previews a cited source in a hover card', () => {
    const { one } = setup('As written [spec].');

    expect(
      one('andes-hover-card a.andes-markdown__citation').getAttribute('href'),
    ).toBe('https://example.org/spec');
  });

  it('only opens the card on the first tap of a citation, without reporting a followed link', () => {
    const { host, one } = setup('As written [spec].');
    const anchor = one<HTMLAnchorElement>('a.andes-markdown__citation');
    const touch = Object.assign(new Event('pointerdown', { bubbles: true }), {
      pointerType: 'touch',
    });
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });

    anchor.dispatchEvent(touch);
    anchor.dispatchEvent(click);

    expect(click.defaultPrevented).toBe(true);
    expect(host.clicks).toEqual([]);
  });
});
