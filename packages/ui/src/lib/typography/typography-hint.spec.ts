import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AndesLink } from './link';
import { AndesText } from './text';
import { AndesTypographyEllipsisConfig } from './typography-types';

const FULL = 'A very long description that does not fit in its container';

@Component({
  imports: [AndesText],
  template: `<andes-text [ellipsis]="ellipsis()"
    >A very long description that does not fit in its container</andes-text
  >`,
})
class TextHostComponent {
  readonly ellipsis = signal<AndesTypographyEllipsisConfig>({ tooltip: true });
}

@Component({
  imports: [AndesLink],
  template: `<andes-link href="/a" [ellipsis]="{ tooltip: true }"
    >A very long description that does not fit in its container</andes-link
  >`,
})
class LinkHostComponent {}

let observers: (() => void)[] = [];

class FakeResizeObserver {
  constructor(private readonly callback: () => void) {}
  observe(): void {
    observers.push(this.callback);
  }
  unobserve(): void {
    /* nothing to observe */
  }
  disconnect(): void {
    observers = observers.filter((item) => item !== this.callback);
  }
}

async function setup<T>(component: new () => T, cut = true) {
  const fixture: ComponentFixture<T> = TestBed.createComponent(component);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const text = el.querySelector('.andes-typography__text') as HTMLElement;
  Object.defineProperty(text, 'clientWidth', { value: 100 });
  Object.defineProperty(text, 'scrollWidth', { value: cut ? 400 : 100 });
  const settle = async () => {
    await vi.advanceTimersByTimeAsync(1000);
    fixture.detectChanges();
  };
  for (const fire of observers) {
    fire();
  }
  await settle();
  const panel = () => document.querySelector<HTMLElement>('[role="tooltip"]');
  const stops = () =>
    Array.from(el.querySelectorAll<HTMLElement>('a[href], [tabindex="0"]'));
  const focus = async () => {
    stops()[0]?.dispatchEvent(new FocusEvent('focus'));
    stops()[0]?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    await settle();
  };
  const pointer = async (target: HTMLElement, type: string, wait = 1000) => {
    target.dispatchEvent(new MouseEvent(type));
    await vi.advanceTimersByTimeAsync(wait);
    fixture.detectChanges();
  };
  return { fixture, el, text, panel, stops, focus, pointer, settle };
}

describe('the popup of a truncated text', () => {
  beforeEach(() => {
    observers = [];
    vi.useFakeTimers();
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('makes a cut-off text one tab stop, and leaves a text that fits alone', async () => {
    expect((await setup(TextHostComponent)).stops()).toHaveLength(1);
    expect((await setup(TextHostComponent, false)).stops()).toHaveLength(0);
  });

  it('opens on keyboard focus and closes on Escape', async () => {
    const view = await setup(TextHostComponent);
    await view.focus();
    expect(view.panel()?.textContent?.trim()).toBe(FULL);

    document.body.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        keyCode: 27,
        bubbles: true,
      }),
    );
    await view.settle();
    expect(view.panel()).toBeNull();
  });

  it('stays while the pointer travels from the text onto it', async () => {
    const view = await setup(TextHostComponent);
    const anchor = view.stops()[0] as HTMLElement;
    await view.pointer(anchor, 'pointerenter');

    await view.pointer(anchor, 'pointerleave', 20);
    await view.pointer(view.panel() as HTMLElement, 'pointerenter');
    expect(view.panel()).toBeTruthy();

    await view.pointer(view.panel() as HTMLElement, 'pointerleave');
    expect(view.panel()).toBeNull();
  });

  it('does not describe the text with a copy of itself', async () => {
    const view = await setup(TextHostComponent);
    await view.focus();

    expect(
      view
        .panel()
        ?.querySelector('.andes-tooltip__container [aria-hidden="true"]'),
    ).toBeTruthy();
  });

  it('describes the focused text with a replacement string', async () => {
    const view = await setup(TextHostComponent);
    view.fixture.componentInstance.ellipsis.set({ tooltip: 'Series F001' });
    await view.settle();
    await view.focus();

    expect(
      view
        .panel()
        ?.querySelector('.andes-tooltip__container [aria-hidden="true"]'),
    ).toBeNull();
    expect(view.stops()[0]?.getAttribute('aria-describedby')).toBe(
      view.panel()?.id,
    );
  });

  it('opens from the anchor of a link without adding a second tab stop', async () => {
    const view = await setup(LinkHostComponent);
    expect(view.stops()).toHaveLength(1);
    await view.focus();

    expect(view.panel()?.textContent?.trim()).toBe(FULL);
  });

  it('opens nothing over a text that fits, and adds no popup when none was asked for', async () => {
    const fitting = await setup(TextHostComponent, false);
    await fitting.pointer(
      fitting.el.querySelector('.andes-typography__anchor') as HTMLElement,
      'pointerenter',
    );
    expect(fitting.panel()).toBeNull();

    const none = TestBed.createComponent(TextHostComponent);
    none.componentInstance.ellipsis.set({ tooltip: false });
    none.detectChanges();
    expect(none.nativeElement.querySelector('andes-tooltip')).toBeNull();
  });
});
