import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { focused, pressKey, withElementGeometry } from '../../testing/keyboard';
import { must } from '../../testing/must';
import { ANDES_DIALOG_IMPORTS } from './dialog';

@Component({
  imports: [ANDES_DIALOG_IMPORTS],
  template: `
    <button type="button" id="before">Before</button>
    <andes-dialog [(open)]="open">
      <button type="button" id="trigger" andesDialogTrigger>Edit</button>
      <andes-dialog-content *andesDialogContent [showCloseButton]="false">
        <div andesDialogHeader>
          <h2 andesDialogTitle>Edit profile</h2>
        </div>
        <input id="name" aria-label="Name" />
        <div andesDialogFooter>
          <button type="button" id="cancel" andesDialogClose>Cancel</button>
          <button type="button" id="save">Save</button>
        </div>
      </andes-dialog-content>
    </andes-dialog>
  `,
})
class Host {
  readonly open = signal(false);
}

/** The keyboard contract of a modal dialog, from the WAI-ARIA Authoring Practices. */
describe('AndesDialog keyboard and focus', () => {
  withElementGeometry();

  const byId = (id: string): HTMLElement =>
    must(document.getElementById(id) ?? undefined, id);

  async function openFromTrigger() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const settle = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      await new Promise((resolve) => setTimeout(resolve));
    };
    byId('trigger').focus();
    byId('trigger').click();
    await settle();
    return { fixture, settle, host: fixture.componentInstance };
  }

  it('moves focus into the dialog when it opens', async () => {
    await openFromTrigger();

    expect(focused()).toBe(byId('name'));
  });

  it('wraps Tab from either end back into the dialog', async () => {
    const { settle } = await openFromTrigger();
    const [start, end] = Array.from(
      document.querySelectorAll<HTMLElement>('.cdk-focus-trap-anchor'),
    );

    // Where Tab from the last control lands: the trap sends it to the first one.
    must(end, 'end anchor').focus();
    await settle();
    expect(focused()).toBe(byId('name'));

    // And Shift+Tab from the first control to the last.
    must(start, 'start anchor').focus();
    await settle();
    expect(focused()).toBe(byId('save'));
  });

  it('closes on Escape and returns focus to the control that opened it', async () => {
    const { host, settle } = await openFromTrigger();

    pressKey(focused(), 'Escape');
    await settle();

    expect(host.open()).toBe(false);
    expect(focused()).toBe(byId('trigger'));
  });

  it('returns focus to the trigger when a button of its own closes it', async () => {
    const { settle } = await openFromTrigger();

    byId('cancel').focus();
    byId('cancel').click();
    await settle();

    expect(focused()).toBe(byId('trigger'));
  });
});
