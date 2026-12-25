import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { andesNameWithVisibleText, AndesVisibleText } from './visible-text';

describe('andesNameWithVisibleText', () => {
  it('keeps a name that already says the visible words', () => {
    expect(andesNameWithVisibleText('3 more selected', '+ 3 ...')).toBe(
      '3 more selected',
    );
    expect(andesNameWithVisibleText('Page 2', '2')).toBe('Page 2');
  });

  it('puts the visible words first when the name does not say them', () => {
    expect(andesNameWithVisibleText('Previous page', 'Newer')).toBe(
      'Newer, Previous page',
    );
    expect(andesNameWithVisibleText('January 2024', 'Jan')).toBe(
      'Jan, January 2024',
    );
  });

  it('keeps the name when nothing is visible', () => {
    expect(andesNameWithVisibleText('Next page', '  ')).toBe('Next page');
  });
});

describe('AndesVisibleText', () => {
  @Component({
    imports: [AndesVisibleText],
    template: `<button
      type="button"
      andesVisibleText
      #shown="andesVisibleText"
      [attr.data-shown]="shown.text()"
    >
      {{ words() }}
    </button>`,
  })
  class Host {
    readonly words = signal('Back');
  }

  it('reports the words the element shows, and follows them when they change', async () => {
    const fixture = TestBed.createComponent(Host);
    const button = (): HTMLElement =>
      fixture.nativeElement.querySelector('button');
    await fixture.whenStable();
    expect(button().getAttribute('data-shown')).toBe('Back');

    fixture.componentInstance.words.set('Older');
    await fixture.whenStable();
    expect(button().getAttribute('data-shown')).toBe('Older');
  });
});
