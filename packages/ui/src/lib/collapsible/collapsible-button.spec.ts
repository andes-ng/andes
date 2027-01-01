import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AndesButton } from '../button';
import { AndesCollapsible } from './collapsible';
import { AndesCollapsibleContent } from './collapsible-content';
import { AndesCollapsibleTrigger } from './collapsible-trigger';

@Component({
  imports: [
    AndesButton,
    AndesCollapsible,
    AndesCollapsibleContent,
    AndesCollapsibleTrigger,
  ],
  template: `<andes-collapsible [(open)]="open" [disabled]="disabled()">
    <andes-button andesCollapsibleTrigger [disabled]="triggerDisabled()"
      >Details</andes-button
    >
    <andes-collapsible-content>Body</andes-collapsible-content>
  </andes-collapsible>`,
})
class HostComponent {
  readonly open = signal(false);
  readonly disabled = signal(false);
  readonly triggerDisabled = signal(false);
}

describe('andesCollapsibleTrigger on andes-button', () => {
  async function setup() {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const q = (selector: string) => root.querySelector(selector) as HTMLElement;
    return { fixture, host: fixture.componentInstance, q };
  }

  it('reports the state on the inner button, the one a screen reader meets', async () => {
    const { fixture, q } = await setup();
    const button = q('andes-button button');
    const contentId = q('andes-collapsible-content').id;

    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(button.getAttribute('aria-controls')).toBe(contentId);

    button.click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(q('andes-button').getAttribute('data-state')).toBe('open');
  });

  it('leaves the wrapper without a second button role or tab stop', async () => {
    const { q } = await setup();
    const wrapper = q('andes-button');
    expect(wrapper.hasAttribute('role')).toBe(false);
    expect(wrapper.hasAttribute('tabindex')).toBe(false);
    expect(wrapper.hasAttribute('aria-expanded')).toBe(false);
    expect(wrapper.hasAttribute('aria-controls')).toBe(false);
  });

  it('toggles once for a key press on the inner button', async () => {
    const { fixture, host, q } = await setup();
    q('andes-button button').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await fixture.whenStable();
    expect(host.open()).toBe(false);
  });

  it('disables the inner button with the collapsible', async () => {
    const { fixture, host, q } = await setup();
    host.disabled.set(true);
    await fixture.whenStable();
    expect((q('andes-button button') as HTMLButtonElement).disabled).toBe(true);
  });

  it('disables the inner button with its own disabled input', async () => {
    const { fixture, host, q } = await setup();
    host.triggerDisabled.set(true);
    await fixture.whenStable();
    q('andes-button button').click();
    await fixture.whenStable();
    expect((q('andes-button button') as HTMLButtonElement).disabled).toBe(true);
    expect(host.open()).toBe(false);
  });
});
