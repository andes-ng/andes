import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { declaredValue } from '../../testing/computed-style';
import { AndesResult } from './result';
import type { AndesResultStatus } from './result';

const css = readFileSync(
  join(process.cwd(), 'packages/ui/src/lib/result/result.css'),
  'utf8',
);

@Component({
  imports: [AndesResult],
  template: `<andes-result [status]="status()" title="Title">
    <span slot="extra" class="span-wrapper">
      <button type="button">One</button>
      <button type="button">Two</button>
    </span>
    <div slot="extra" class="div-wrapper">
      <button type="button">Three</button>
    </div>
    <div class="details">
      <strong>Details</strong>
      <ul>
        <li>First reason</li>
      </ul>
    </div>
  </andes-result>`,
})
class Host {
  readonly status = signal<AndesResultStatus>('success');
}

function render(status: AndesResultStatus = 'success') {
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.status.set(status);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const style = (selector: string) =>
    getComputedStyle(el.querySelector(selector) as HTMLElement);
  return { el, style };
}

describe('AndesResult layout', () => {
  it.each(['.span-wrapper', '.div-wrapper'])(
    'spaces the actions a consumer wraps in %s',
    (wrapper) => {
      const { style } = render();

      expect(style(wrapper).display).toBe('flex');
      expect(style(wrapper).flexWrap).toBe('wrap');
      expect(style(wrapper).justifyContent).toBe('center');
    },
  );

  it('separates wrapped and unwrapped actions with the same spacing token', () => {
    for (const selector of [
      '.andes-result__extra',
      ".andes-result__extra ::ng-deep :where(span, div)[slot='extra']",
    ]) {
      expect(declaredValue(css, selector, 'gap')).toBe('var(--andes-space-3)');
    }
  });

  it('lifts an inline code chip to the middle of the title capitals', () => {
    const chip = '.andes-result__title ::ng-deep :where(code, kbd)';

    expect(declaredValue(css, chip, 'vertical-align')).toBe(
      'var(--_andes-result-chip-lift)',
    );
    expect(declaredValue(css, chip, '--_andes-result-chip-lift')).toBe(
      '0.375em',
    );
  });

  it('centers the body block and its text', () => {
    const { style } = render('error');

    expect(style('.andes-result__body').textAlign).toBe('center');
    expect(style('.andes-result__body').alignSelf).not.toBe('stretch');
  });

  it('centers the lines of a list, markers included', () => {
    const { style } = render('error');

    expect(style('.andes-result__body ul').textAlign).toBe('center');
    expect(style('.andes-result__body ul').listStylePosition).toBe('inside');
    expect(
      declaredValue(
        css,
        '.andes-result__body ::ng-deep :where(ul, ol)',
        'padding-inline-start',
      ),
    ).toBe('0');
  });

  it.each(['success', 'error', 'info'] as const)(
    'draws %s as a solid disc in the status color',
    (status) => {
      const { style } = render(status);

      expect(style('.andes-result__status').borderRadius).toBe('50%');
      expect(
        declaredValue(css, '.andes-result__status', 'background-color'),
      ).toBe('var(--andes-result-accent)');
    },
  );

  it('draws warning as a solid triangle with no disc behind it', () => {
    render('warning');

    expect(
      declaredValue(
        css,
        '.andes-result--warning .andes-result__status',
        'background-color',
      ),
    ).toBe('transparent');
    expect(
      declaredValue(
        css,
        '.andes-result--warning .andes-result__glyph ::ng-deep path:first-child',
        'fill',
      ),
    ).toBe('currentcolor');
  });
});

describe('AndesResult illustrations', () => {
  it('keeps their own proportions instead of the square of a custom icon', () => {
    const { style } = render('404');

    expect(style('.andes-result__svg').aspectRatio).toBe('auto');
  });
});
