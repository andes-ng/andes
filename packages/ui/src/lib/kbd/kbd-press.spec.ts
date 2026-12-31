import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFileSync } from 'node:fs';

import { AndesKbd } from './kbd';
import { AndesKbdGroup } from './kbd-group';

@Component({
  imports: [AndesKbd, AndesKbdGroup],
  template: `
    <andes-kbd id="combo" shortcut="Mod+K" platform="mac" [listen]="listen()" />
    <andes-kbd id="quiet" key="K" />
    <andes-kbd-group id="group" [keys]="['Shift', '?']" listen />
  `,
})
class HostComponent {
  readonly listen = signal(true);
}

describe('AndesKbd listen', () => {
  let fixture: ReturnType<typeof TestBed.createComponent<HostComponent>>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  function send(type: 'keydown' | 'keyup', key: string, code: string): void {
    document.dispatchEvent(new KeyboardEvent(type, { key, code }));
    fixture.detectChanges();
  }

  function pressed(id: string): string[] {
    const root = fixture.nativeElement as HTMLElement;
    return Array.from(
      root.querySelectorAll(`#${id} kbd[data-pressed]`),
      (cap) => cap.textContent?.trim() ?? '',
    );
  }

  it('sinks the cap of each key while it is held', () => {
    send('keydown', 'k', 'KeyK');
    expect(pressed('combo')).toEqual(['K']);

    send('keyup', 'k', 'KeyK');
    expect(pressed('combo')).toEqual([]);
  });

  it('reads Mod as the platform modifier', () => {
    send('keydown', 'Control', 'ControlLeft');
    expect(pressed('combo')).toEqual([]);

    send('keydown', 'Meta', 'MetaLeft');
    expect(pressed('combo')).toEqual(['⌘Command']);
  });

  it('lets go of every key when Command is released: a Mac sends no other keyup', () => {
    send('keydown', 'Meta', 'MetaLeft');
    send('keydown', 'k', 'KeyK');
    send('keyup', 'Meta', 'MetaLeft');

    expect(pressed('combo')).toEqual([]);
  });

  it('releases a key whose character changed while it was held', () => {
    send('keydown', '/', 'Slash');
    send('keydown', 'Shift', 'ShiftLeft');
    send('keydown', '?', 'Slash');
    expect(pressed('group')).toEqual(['Shift', '?']);

    send('keyup', '/', 'Slash');
    expect(pressed('group')).toEqual(['Shift']);
  });

  it('lets go when the window loses focus', () => {
    send('keydown', 'k', 'KeyK');
    window.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    expect(pressed('combo')).toEqual([]);
  });

  it('is off by default', () => {
    send('keydown', 'k', 'KeyK');

    expect(pressed('quiet')).toEqual([]);
  });

  it('stops listening when turned off, with nothing left sunk', async () => {
    send('keydown', 'k', 'KeyK');
    fixture.componentInstance.listen.set(false);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(pressed('combo')).toEqual([]);
    send('keydown', 'k', 'KeyK');
    expect(pressed('combo')).toEqual([]);
  });
});

describe('kbd press motion', () => {
  const css = readFileSync('packages/ui/src/lib/kbd/kbd.css', 'utf8');

  it('moves the cap only for readers who allow motion', () => {
    expect(css).toMatch(
      /prefers-reduced-motion: reduce[\s\S]*\[data-pressed\]\s*\{\s*transform: none/,
    );
  });
});
