import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AndesButton } from '../button';
import { must } from '../../testing/must';
import { AndesShortcut } from './kbd-shortcut';

@Component({
  imports: [AndesShortcut, AndesButton],
  template: `
    <andes-button
      [andesShortcut]="shortcut()"
      andesShortcutPlatform="windows"
      [disabled]="disabled()"
      [andesShortcutInFields]="inFields()"
      (andesShortcutPressed)="count.set(count() + 1)"
      >Save</andes-button
    >
    <input aria-label="Name" />
    <textarea aria-label="Notes"></textarea>
    <div contenteditable="true"><span id="rich">x</span></div>
    <input type="checkbox" aria-label="Done" />
    <div id="page"></div>
  `,
})
class HostComponent {
  readonly shortcut = signal('Mod+S');
  readonly disabled = signal(false);
  readonly inFields = signal(false);
  readonly count = signal(0);
}

describe('AndesShortcut', () => {
  let fixture: ReturnType<typeof TestBed.createComponent<HostComponent>>;
  let clock: number;

  beforeEach(() => {
    fixture = TestBed.createComponent(HostComponent);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    clock = 0;
  });

  afterEach(() => fixture.nativeElement.remove());

  function press(
    key: string,
    init: KeyboardEventInit = {},
    selector = '#page',
    after = 10,
  ): KeyboardEvent {
    const event = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      ...init,
    });
    clock += after;
    Object.defineProperty(event, 'timeStamp', { value: clock });
    const root = fixture.nativeElement as HTMLElement;
    must(root.querySelector(selector), selector).dispatchEvent(event);
    fixture.detectChanges();
    return event;
  }

  const count = () => fixture.componentInstance.count();
  const save = { ctrlKey: true };

  it('emits and cancels the browser action when the combination is pressed', () => {
    const event = press('s', save);

    expect(count()).toBe(1);
    expect(event.defaultPrevented).toBe(true);
  });

  it('leaves other keys alone', () => {
    const event = press('s');

    expect(count()).toBe(0);
    expect(event.defaultPrevented).toBe(false);
  });

  it.each(['input', 'textarea', '#rich'])(
    'ignores keys typed in %s',
    (selector) => {
      press('s', save, selector);

      expect(count()).toBe(0);
    },
  );

  it('runs a modifier shortcut from a text field when asked to', () => {
    fixture.componentInstance.inFields.set(true);
    fixture.detectChanges();

    press('s', save, 'input');

    expect(count()).toBe(1);
  });

  it('never takes a plain key from a text field, even when asked to', () => {
    fixture.componentInstance.inFields.set(true);
    fixture.componentInstance.shortcut.set('S');
    fixture.detectChanges();

    press('s', {}, 'input');

    expect(count()).toBe(0);
  });

  it('still runs from a checkbox, which takes no text', () => {
    press('s', save, 'input[type="checkbox"]');

    expect(count()).toBe(1);
  });

  it('is disabled with its host', () => {
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();
    const event = press('s', save);

    expect(count()).toBe(0);
    expect(event.defaultPrevented).toBe(false);
  });

  it('is disabled inside an inert region', () => {
    (fixture.nativeElement as HTMLElement).setAttribute('inert', '');
    press('s', save);

    expect(count()).toBe(0);
  });

  it('ignores held-down repeats and keys another handler has taken', () => {
    press('s', { ...save, repeat: true });
    const root = fixture.nativeElement as HTMLElement;
    const page = must(root.querySelector('#page'), 'the page');
    page.addEventListener('keydown', (event) => event.preventDefault(), {
      once: true,
    });
    press('s', save);

    expect(count()).toBe(0);
  });

  it('runs a sequence typed in time', () => {
    fixture.componentInstance.shortcut.set('G then I');
    fixture.detectChanges();
    press('g');
    press('i');

    expect(count()).toBe(1);
  });

  it('forgets a sequence after a pause of more than a second', () => {
    fixture.componentInstance.shortcut.set('G then I');
    fixture.detectChanges();
    press('g');
    press('i', {}, '#page', 1500);

    expect(count()).toBe(0);
  });

  it('forgets a sequence once the user types in a field', () => {
    fixture.componentInstance.shortcut.set('G then I');
    fixture.detectChanges();
    press('g');
    press('x', {}, 'input');
    press('i');

    expect(count()).toBe(0);
  });

  it('does nothing once its host is out of the document', () => {
    const host = must(
      (fixture.nativeElement as HTMLElement).querySelector('andes-button'),
      'andes-button',
    );
    host.remove();
    const event = press('s', save);

    expect(count()).toBe(0);
    expect(event.defaultPrevented).toBe(false);
  });

  it('starts over after each match', () => {
    fixture.componentInstance.shortcut.set('G then G');
    fixture.detectChanges();
    press('g');
    press('g');
    press('g');

    expect(count()).toBe(1);
  });
});
