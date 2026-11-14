import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  lucideCheck,
  lucideCopy,
  lucideExternalLink,
  lucideLink,
} from '@ng-icons/lucide';

import { lucideName } from '../../testing/lucide';
import { AndesMarkdown } from './markdown';

/*
  The copy button, the new tab mark and the heading link are lucide icons drawn through
  `<ng-icon>` and registered by the parts themselves: this test bed does not call
  `provideIcons`, so an icon whose svg is rendered proves the registration is automatic.
*/

@Component({
  imports: [AndesMarkdown],
  template: `<andes-markdown
    headingAnchors
    source="# Title&#10;&#10;[out](https://example.org)&#10;&#10;&#96;&#96;&#96;&#10;code&#10;&#96;&#96;&#96;"
  />`,
})
class Host {}

describe('AndesMarkdown lucide icons', () => {
  it('draws the heading link, the new tab mark and the copy button, hidden from assistive technology', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const link = el.querySelector('h1 ng-icon');
    const external = el.querySelector('.andes-markdown__external');
    const copy = el.querySelector('andes-markdown-code ng-icon');

    expect(lucideName(link, { lucideLink })).toBe('lucideLink');
    expect(lucideName(external, { lucideExternalLink })).toBe(
      'lucideExternalLink',
    );
    expect(lucideName(copy, { lucideCopy, lucideCheck })).toBe('lucideCopy');
    for (const icon of [link, external, copy]) {
      expect(icon?.getAttribute('aria-hidden')).toBe('true');
    }
  });
});
