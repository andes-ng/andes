import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { focused, pressKey } from '../../testing/keyboard';
import { must } from '../../testing/must';
import { AndesTabs } from './tabs';
import { AndesTabsContent } from './tabs-content';
import { AndesTabsList } from './tabs-list';
import { AndesTabsTrigger } from './tabs-trigger';
import type { AndesTabsActivationMode } from './tabs-types';

@Component({
  imports: [AndesTabs, AndesTabsList, AndesTabsTrigger, AndesTabsContent],
  template: `
    <andes-tabs [activationMode]="mode()" [(value)]="value">
      <andes-tabs-list aria-label="Sections">
        <andes-tabs-trigger value="one">One</andes-tabs-trigger>
        <andes-tabs-trigger value="two" [disabled]="true"
          >Two</andes-tabs-trigger
        >
        <andes-tabs-trigger value="three">Three</andes-tabs-trigger>
      </andes-tabs-list>
      <andes-tabs-content value="one">First</andes-tabs-content>
      <andes-tabs-content value="two">Second</andes-tabs-content>
      <andes-tabs-content value="three">Third</andes-tabs-content>
    </andes-tabs>
  `,
})
class Host {
  readonly mode = signal<AndesTabsActivationMode>('automatic');
  readonly value = signal<string | undefined>('one');
}

/** The keyboard contract of tabs, from the WAI-ARIA Authoring Practices. */
describe('AndesTabs keyboard and focus', () => {
  async function setup(mode: AndesTabsActivationMode = 'automatic') {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.mode.set(mode);
    document.body.appendChild(fixture.nativeElement);
    const settle = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
    };
    await settle();
    const tabs = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(
        '[role="tab"]',
      ),
    );
    const tab = (index: number) => must(tabs[index], `tab ${index}`);
    const press = async (key: string) => {
      pressKey(focused(), key);
      await settle();
    };
    tab(0).focus();
    return { host: fixture.componentInstance, tabs, tab, press };
  }

  it('is a single tab stop, on the selected tab', async () => {
    const { tabs } = await setup();

    expect(tabs.map((tab) => tab.tabIndex)).toEqual([0, -1, -1]);
  });

  it('moves and selects with the arrows, skipping a disabled tab and wrapping', async () => {
    const { host, tab, press } = await setup();

    await press('ArrowRight');
    expect(focused()).toBe(tab(2));
    expect(host.value()).toBe('three');

    await press('ArrowRight');
    expect(focused()).toBe(tab(0));
    await press('ArrowLeft');
    expect(focused()).toBe(tab(2));
  });

  it('jumps to the first and last tab with Home and End', async () => {
    const { tab, press } = await setup();

    await press('End');
    expect(focused()).toBe(tab(2));
    await press('Home');
    expect(focused()).toBe(tab(0));
  });

  it('only moves focus under manual activation, and selects with Enter', async () => {
    const { host, tab, press } = await setup('manual');

    await press('ArrowRight');
    expect(focused()).toBe(tab(2));
    expect(host.value()).toBe('one');

    await press('Enter');
    expect(host.value()).toBe('three');
  });
});
