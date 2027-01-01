import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { andesSpaceGaps, AndesSpace } from './space';
import { AndesSpaceAddon } from './space-addon';
import { AndesSpaceCompact } from './space-compact';

@Component({
  imports: [AndesSpaceCompact, AndesSpaceAddon],
  template: `<andes-space-compact aria-label="Website"
    ><andes-space-addon>https://</andes-space-addon><input aria-label="Domain"
  /></andes-space-compact>`,
})
class AddonHost {}

describe('AndesSpaceAddon', () => {
  it('is a plain cell of the group that shows its content', () => {
    const fixture = TestBed.createComponent(AddonHost);
    fixture.detectChanges();
    const addon = fixture.nativeElement.querySelector(
      'andes-space-addon',
    ) as HTMLElement;

    expect(addon.getAttribute('data-slot')).toBe('space-addon');
    expect(addon.textContent?.trim()).toBe('https://');
    expect(addon.hasAttribute('tabindex')).toBe(false);
    expect(addon.hasAttribute('role')).toBe(false);
    expect(addon.parentElement?.getAttribute('role')).toBe('group');
  });
});

@Component({
  imports: [AndesSpace],
  template: `<andes-space align="stretch"><span>a</span></andes-space>`,
})
class StretchHost {}

const sheet = (name: string): string =>
  readFileSync(
    join(process.cwd(), `packages/ui/src/lib/space/${name}.css`),
    'utf8',
  ).replace(/\s+/g, ' ');

describe('AndesSpace stretch alignment', () => {
  it('stretches the items of a row to the tallest one when asked', () => {
    const fixture = TestBed.createComponent(StretchHost);
    fixture.detectChanges();
    const el = fixture.nativeElement.querySelector(
      'andes-space',
    ) as HTMLElement;

    expect(el.getAttribute('data-align')).toBe('stretch');
    expect(sheet('space')).toContain(
      ":host([data-align='stretch']) { align-items: stretch; }",
    );
  });
});

describe('andesSpaceGaps with text that is no preset', () => {
  it.each(['constructor', 'toString', '__proto__'])(
    'hands %s back as written instead of an inherited member',
    (text) => {
      expect(andesSpaceGaps(text).horizontal).toBe(text);
    },
  );
});

describe('AndesSpaceCompact in little room', () => {
  const css = sheet('space-compact');

  it('can be narrower than its content, as a grid or flex item', () => {
    expect(css).toMatch(
      /\.andes-space-compact \{ display: inline-flex;[^}]*min-width: 0;/,
    );
  });

  it('lets text fields shrink below their intrinsic width', () => {
    expect(css).toMatch(
      /\.andes-space-compact > andes-input-number \{ min-width: 0; \}/,
    );
  });

  it('gives every control of a vertical group the width of the group', () => {
    expect(css).toContain(
      '.andes-space-compact--vertical > * > :is(button, input, select, textarea, a) { width: 100%; }',
    );
  });
});

describe('AndesSpaceCompact around the library fields', () => {
  it.each([
    'horizontal > :not(:first-child)',
    'horizontal > :not(:last-child)',
    'vertical > :not(:first-child)',
    'vertical > :not(:last-child)',
  ])(
    'squares the field box a wrapper draws two levels down (%s)',
    (selector) => {
      expect(sheet('space-compact')).toContain(
        `andes-space-compact--${selector} > * > *`,
      );
    },
  );
});

describe('AndesSpace separator in a column', () => {
  it('spans the column, so a drawn rule is not zero pixels wide', () => {
    expect(sheet('space')).toContain(
      ":host([data-direction='vertical']) .andes-space__split { flex-direction: column; align-items: stretch; text-align: center; }",
    );
  });
});

describe('AndesSpaceAddon text direction', () => {
  it('orders a left-to-right text such as a protocol correctly in a right-to-left page', () => {
    expect(sheet('space-addon')).toContain('unicode-bidi: plaintext;');
  });
});
