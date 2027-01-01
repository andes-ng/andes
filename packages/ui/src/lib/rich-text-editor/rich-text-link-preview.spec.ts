import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AndesRichTextEditor } from './rich-text-editor';
import { present } from './present';

@Component({
  imports: [AndesRichTextEditor],
  template: `<andes-rich-text-editor
    aria-label="Notes"
    [value]="value"
    [readonly]="readonly()"
  />`,
})
class Host {
  readonly value =
    '<p>See <a href="https://example.com/plan">the plan</a> today</p>';
  readonly readonly = signal(false);
}

const card = () =>
  document.querySelector<HTMLElement>('[data-slot="hover-card-content"]');

async function setup(readonly = false) {
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.readonly.set(readonly);
  document.body.append(fixture.nativeElement);
  fixture.detectChanges();
  await vi.runOnlyPendingTimersAsync();
  fixture.detectChanges();
  const root: HTMLElement = fixture.nativeElement;
  const link = () =>
    present(root.querySelector<HTMLAnchorElement>('.andes-rte__surface a'));
  const wait = async (ms: number) => {
    fixture.detectChanges();
    await vi.advanceTimersByTimeAsync(ms);
    fixture.detectChanges();
  };
  const pointer = (type: 'pointerover' | 'pointerout', target: Element) =>
    target.dispatchEvent(
      new PointerEvent(type, { pointerType: 'mouse', bubbles: true }),
    );
  return { root, link, wait, pointer };
}

describe('the destination of a link', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    document.body.replaceChildren();
  });

  it('shows while the pointer rests on it, and goes when the pointer leaves', async () => {
    const h = await setup();

    h.pointer('pointerover', h.link());
    await h.wait(1000);

    expect(card()?.textContent).toContain('https://example.com/plan');

    h.pointer('pointerout', h.link());
    await h.wait(1000);

    expect(card()).toBeNull();
  });

  it('holds nothing to act on', async () => {
    const h = await setup();

    h.pointer('pointerover', h.link());
    await h.wait(1000);

    expect(card()?.querySelector('a, button, input')).toBeNull();
  });

  it('shows when the keyboard reaches it in a read-only editor', async () => {
    const h = await setup(true);

    h.link().focus();
    await h.wait(1000);

    expect(card()?.textContent).toContain('https://example.com/plan');

    h.link().blur();
    await h.wait(1000);

    expect(card()).toBeNull();
  });

  it('gets out of the way when the text is pressed', async () => {
    const h = await setup();
    h.pointer('pointerover', h.link());
    await h.wait(1000);

    h.link().dispatchEvent(
      new PointerEvent('pointerdown', { pointerType: 'mouse', bubbles: true }),
    );
    await h.wait(0);

    expect(card()).toBeNull();
  });
});
