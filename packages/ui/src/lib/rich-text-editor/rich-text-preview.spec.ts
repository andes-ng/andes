import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AndesRichTextEditor } from './rich-text-editor';
import type { AndesRichTextPreviewControls } from './rich-text-editor-types';

@Component({
  imports: [AndesRichTextEditor],
  template: `<andes-rich-text-editor
    aria-label="Email"
    mode="email"
    [value]="'<p>Hello</p>'"
    [preview]="true"
    [emailSubject]="subject()"
    [emailFrom]="from()"
    [previewControls]="controls()"
  />`,
})
class Host {
  readonly subject = signal<string | undefined>('Your receipt');
  readonly from = signal<string | undefined>('Northwind');
  readonly controls = signal<AndesRichTextPreviewControls>({});
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  const flush = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  await flush();
  const root: HTMLElement = fixture.nativeElement;
  const bar = () =>
    root.querySelector('.andes-rte__preview-bar')?.textContent ?? '';
  return { host: fixture.componentInstance, root, bar, flush };
}

describe('email preview', () => {
  it('shows a named inbox card only when there is a sender and a subject', async () => {
    const { host, root, flush } = await setup();
    const card = () => root.querySelector('.andes-rte__inbox');
    expect(card()?.textContent).toContain('Inbox preview');
    host.subject.set(undefined);
    await flush();
    expect(card()).toBeNull();
    host.subject.set('Your receipt');
    host.from.set(undefined);
    await flush();
    expect(card()).toBeNull();
  });

  it('offers every width, theme and format, the dark one named as approximate', async () => {
    const { bar } = await setup();
    for (const label of ['Desktop', 'Mobile', 'Light', 'Plain text']) {
      expect(bar()).toContain(label);
    }
    expect(bar()).toContain('Dark (approx.)');
  });

  it('shows only the controls asked for, at the widths asked for', async () => {
    const { host, root, bar, flush } = await setup();
    host.controls.set({
      devices: ['mobile'],
      themes: ['light'],
      mobileWidth: 320,
    });
    await flush();
    expect(bar()).not.toContain('Desktop');
    expect(bar()).not.toContain('Mobile');
    expect(bar()).not.toContain('Dark');
    expect(bar()).toContain('Plain text');
    const preview = root.querySelector<HTMLElement>(
      '.andes-rte__email-preview',
    );
    expect(preview?.getAttribute('data-device')).toBe('mobile');
    expect(preview?.style.getPropertyValue('--_preview-width')).toBe('320px');
  });
});

describe('branded email surfaces', () => {
  it('marks the editor as branded so the message keeps the brand paper in either theme', () => {
    const fixture = TestBed.createComponent(AndesRichTextEditor);
    fixture.componentRef.setInput('mode', 'email');
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('.andes-rte--branded')).toBeNull();

    fixture.componentRef.setInput('brand', { name: 'Northwind' });
    fixture.detectChanges();
    const branded = root.matches('.andes-rte--branded')
      ? root
      : root.querySelector('.andes-rte--branded');
    expect(branded).not.toBeNull();
  });
});
