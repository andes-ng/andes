import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { focused, pressKey, withElementGeometry } from '../../testing/keyboard';
import { must } from '../../testing/must';
import { AndesSelect } from './select';

@Component({
  imports: [AndesSelect],
  template: `<andes-select
    aria-label="Fruit"
    [options]="options"
    [(value)]="value"
  />`,
})
class Host {
  readonly options = [
    { value: 'apple', label: 'Apple' },
    { value: 'banana', label: 'Banana' },
    { value: 'cherry', label: 'Cherry' },
  ];
  readonly value = signal<string | undefined>(undefined);
}

/**
 * The keyboard contract of a select, after the WAI-ARIA Authoring Practices. Focus moves into the
 * listbox while it is open (the listbox button variant) and comes back to the trigger on close.
 */
describe('AndesSelect keyboard and focus', () => {
  withElementGeometry();

  async function setup() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const settle = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      await new Promise((resolve) => setTimeout(resolve));
    };
    await settle();
    const combobox = must(
      (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
        '[role="combobox"]',
      ) ?? undefined,
      'combobox',
    );
    const press = async (key: string) => {
      pressKey(focused(), key);
      await settle();
    };
    const active = () => focused().textContent?.trim();
    const isOpen = () => combobox.getAttribute('aria-expanded') === 'true';
    combobox.focus();
    return { host: fixture.componentInstance, combobox, press, active, isOpen };
  }

  it('opens with ArrowDown on the first option', async () => {
    const { press, active, isOpen } = await setup();

    await press('ArrowDown');

    expect(isOpen()).toBe(true);
    expect(focused().getAttribute('role')).toBe('option');
    expect(active()).toBe('Apple');
  });

  it('moves the active option with the arrows, Home and End', async () => {
    const { press, active } = await setup();
    await press('ArrowDown');

    await press('ArrowDown');
    expect(active()).toBe('Banana');
    await press('End');
    expect(active()).toBe('Cherry');
    await press('Home');
    expect(active()).toBe('Apple');
  });

  it('chooses with Enter, closes and returns focus to the combobox', async () => {
    const { host, combobox, press, isOpen } = await setup();
    await press('ArrowDown');
    await press('ArrowDown');

    await press('Enter');

    expect(host.value()).toBe('banana');
    expect(isOpen()).toBe(false);
    expect(focused()).toBe(combobox);
  });

  it('closes on Escape without changing the value', async () => {
    const { host, combobox, press, isOpen } = await setup();
    await press('ArrowDown');
    await press('ArrowDown');

    await press('Escape');

    expect(host.value()).toBeUndefined();
    expect(isOpen()).toBe(false);
    expect(focused()).toBe(combobox);
  });
});
