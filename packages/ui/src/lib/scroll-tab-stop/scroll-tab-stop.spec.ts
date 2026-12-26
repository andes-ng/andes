import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AndesScrollTabStop } from './scroll-tab-stop';

@Component({
  imports: [AndesScrollTabStop],
  template: `<div andesScrollTabStop>
    @if (withButton()) {
      <button type="button">Inside</button>
    }
    <p>{{ text() }}</p>
  </div>`,
})
class Host {
  readonly withButton = signal(false);
  readonly text = signal('a');
}

describe('AndesScrollTabStop', () => {
  async function setup(scrollHeight: number, withButton = false) {
    const fixture = TestBed.createComponent(Host);
    const box = (): HTMLElement => fixture.nativeElement.querySelector('div');
    fixture.componentInstance.withButton.set(withButton);
    Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
      configurable: true,
      get: () => scrollHeight,
    });
    Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
      configurable: true,
      get: () => 100,
    });
    await fixture.whenStable();
    return { fixture, box };
  }

  afterEach(() => {
    const prototype = HTMLElement.prototype as unknown as Record<
      string,
      unknown
    >;
    delete prototype['scrollHeight'];
    delete prototype['clientHeight'];
  });

  it('makes a scrolling box with nothing to focus a tab stop', async () => {
    const { box } = await setup(400);

    expect(box().getAttribute('tabindex')).toBe('0');
  });

  it('leaves a box that does not scroll out of the tab order', async () => {
    const { box } = await setup(100);

    expect(box().hasAttribute('tabindex')).toBe(false);
  });

  it('adds no tab stop when its content already takes focus', async () => {
    const { box } = await setup(400, true);

    expect(box().hasAttribute('tabindex')).toBe(false);
  });
});
