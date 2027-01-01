import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import {
  AndesEventDraggable,
  AndesExternalEventDrag,
} from './event-calendar-external';

const REVIEW = { title: 'Review' };

@Component({
  imports: [AndesEventDraggable],
  template: `<div [andesEventDraggable]="review">Review</div>
    <button type="button" [andesEventDraggable]="review">Call</button>`,
})
class Host {
  readonly review = REVIEW;
}

function render() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const element = fixture.nativeElement as HTMLElement;
  const source = element.querySelector('div') as HTMLElement;
  const drag = TestBed.inject(AndesExternalEventDrag);
  const press = (key: string) => {
    source.dispatchEvent(new KeyboardEvent('keydown', { key }));
    fixture.detectChanges();
  };
  return { element, source, drag, press };
}

describe('andesEventDraggable', () => {
  it('gives a plain element a tab stop and leaves a button its own', () => {
    const { element, source } = render();

    expect(source.getAttribute('role')).toBe('button');
    expect(source.getAttribute('tabindex')).toBe('0');
    expect(element.querySelector('button')?.hasAttribute('role')).toBe(false);
  });

  it.each(['Enter', ' '])('picks up and puts down with %j', (key) => {
    const { source, drag, press } = render();

    press(key);
    expect(drag.payload()).toBe(REVIEW);
    expect(source.getAttribute('aria-pressed')).toBe('true');
    press(key);
    expect(drag.payload()).toBeNull();
  });

  it('puts a picked up event down with Escape and ignores other keys', () => {
    const { drag, press } = render();

    press('a');
    press('Escape');
    expect(drag.payload()).toBeNull();
    press('Enter');
    press('Escape');
    expect(drag.payload()).toBeNull();
  });

  it('carries the title while it is dragged', () => {
    const { source, drag } = render();
    const written: string[] = [];
    const start = new Event('dragstart');
    Object.defineProperty(start, 'dataTransfer', {
      value: { setData: (_: string, text: string) => written.push(text) },
    });

    source.dispatchEvent(start);
    expect(drag.dragging()).toBe(true);
    expect(written).toEqual(['Review']);
    source.dispatchEvent(new Event('dragend'));
    expect(drag.payload()).toBeNull();
    source.dispatchEvent(new Event('dragstart'));
    expect(drag.payload()).toBe(REVIEW);
  });
});
