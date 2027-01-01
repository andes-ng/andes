import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFileSync } from 'node:fs';

import { AndesCollapsible } from './collapsible';
import { AndesCollapsibleContent } from './collapsible-content';
import { AndesCollapsibleLazy } from './collapsible-lazy';

@Component({
  imports: [AndesCollapsible, AndesCollapsibleContent, AndesCollapsibleLazy],
  template: `<andes-collapsible [(open)]="open" [disabled]="disabled()">
    <andes-collapsible-content [collapsedHeight]="height()">
      <a href="#terms">Terms</a>
      <ng-template andesCollapsibleLazy
        ><span id="lazy">More</span></ng-template
      >
    </andes-collapsible-content>
  </andes-collapsible>`,
})
class HostComponent {
  readonly open = signal(false);
  readonly disabled = signal(false);
  readonly height = signal<string | undefined>('4.5rem');
}

describe('AndesCollapsibleContent with collapsedHeight', () => {
  async function setup() {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const q = (selector: string) => root.querySelector(selector) as HTMLElement;
    const content = q('andes-collapsible-content');
    return { fixture, host: fixture.componentInstance, q, content };
  }

  it('keeps a preview readable while collapsed, at the given height', async () => {
    const { content, q } = await setup();
    expect(content.hasAttribute('data-preview')).toBe(true);
    expect(content.hasAttribute('inert')).toBe(false);
    expect(
      content.style.getPropertyValue('--andes-collapsible-collapsed-height'),
    ).toBe('4.5rem');
    expect(q('#lazy')).not.toBeNull();
  });

  it('expands when keyboard focus reaches something in the preview', async () => {
    const { fixture, host, q } = await setup();
    q('a').dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    await fixture.whenStable();
    expect(host.open()).toBe(true);
  });

  it('stays closed and out of reach when disabled', async () => {
    const { fixture, host, q, content } = await setup();
    host.disabled.set(true);
    await fixture.whenStable();
    q('a').dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    await fixture.whenStable();
    expect(host.open()).toBe(false);
    expect(content.hasAttribute('inert')).toBe(true);
  });

  it('collapses to nothing without it', async () => {
    const { fixture, host, content } = await setup();
    host.height.set(undefined);
    await fixture.whenStable();
    expect(content.hasAttribute('data-preview')).toBe(false);
    expect(content.hasAttribute('inert')).toBe(true);
  });

  it('animates the height between the preview and the whole content, never under reduced motion', () => {
    const css = readFileSync(
      'packages/ui/src/lib/collapsible/collapsible-content.css',
      'utf8',
    );
    expect(css).toContain(
      'max-height: var(--andes-collapsible-collapsed-height)',
    );
    expect(css).toContain('transition: max-height');
    const reduced = css.slice(css.indexOf('prefers-reduced-motion'));
    expect(reduced).toContain('.andes-collapsible-content__inner');
  });
});
