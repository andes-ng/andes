import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AndesRichTextEditor } from './rich-text-editor';
import type { AndesRichTextMode } from './rich-text-editor-types';
import { present } from './present';

@Component({
  imports: [AndesRichTextEditor],
  template: `<andes-rich-text-editor
    aria-label="Contract"
    [mode]="mode()"
    [maxHeight]="maxHeight()"
    [height]="height()"
    footer="<p>Confidential</p>"
    value="<p>Terms</p>"
  />`,
})
class Host {
  readonly mode = signal<AndesRichTextMode>('document');
  readonly maxHeight = signal<number | undefined>(undefined);
  readonly height = signal<number | undefined>(undefined);
}

/*
 * jsdom does no layout, so these pin where the limit is written: on whatever scrolls. A page
 * never scrolls inside itself, so in the document mode that is the backdrop around the sheet.
 */
describe('the height of the writing area', () => {
  function mount() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const find = (selector: string) =>
      present(
        (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
          selector,
        ),
      );
    return {
      fixture,
      body: () => find('.andes-rte__body'),
      surface: () => find('.andes-rte__surface[aria-label="Contract"]'),
    };
  }

  it('limits the scrolling backdrop, not the sheet, in the document mode', () => {
    const { fixture, body, surface } = mount();

    fixture.componentInstance.maxHeight.set(300);
    fixture.detectChanges();

    expect(body().style.maxHeight).toBe('300px');
    expect(surface().style.maxHeight).toBe('');
  });

  it('fixes the height of the backdrop in the document mode', () => {
    const { fixture, body, surface } = mount();

    fixture.componentInstance.height.set(400);
    fixture.detectChanges();

    expect(body().style.height).toBe('400px');
    expect(surface().style.height).toBe('');
    expect(surface().style.maxHeight).toBe('');
    expect(surface().style.minHeight).toBe('6rem');
  });

  it('keeps limiting the writing area itself in the text mode', () => {
    const { fixture, body, surface } = mount();

    fixture.componentInstance.mode.set('text');
    fixture.componentInstance.maxHeight.set(300);
    fixture.detectChanges();

    expect(surface().style.maxHeight).toBe('300px');
    expect(body().style.maxHeight).toBe('');
  });
});
