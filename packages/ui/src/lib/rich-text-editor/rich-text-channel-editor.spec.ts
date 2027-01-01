import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { provideAndesChannelProfiles } from './rich-text-channel';
import { AndesRichTextChannelFrame } from './rich-text-channel-preview';
import { AndesRichTextEditor } from './rich-text-editor';

@Component({
  imports: [AndesRichTextEditor, AndesRichTextChannelFrame],
  template: `<andes-rich-text-editor
    #editor
    aria-label="Message"
    channelSender="Northwind"
    [channel]="channel()"
    [value]="value()"
    [preview]="preview()"
    [channelFields]="fields()"
  >
    <ng-template andesRichTextChannelFrame="ticker" let-message>
      <p class="ticker">{{ message.fields.body }}</p>
    </ng-template>
  </andes-rich-text-editor>`,
})
class Host {
  readonly channel = signal('messaging');
  readonly value = signal('<p><strong>Hello</strong> <u>Ana</u></p>');
  readonly preview = signal(false);
  readonly fields = signal<Record<string, string>>({});
}

async function setup(channel = 'messaging') {
  TestBed.configureTestingModule({
    providers: [
      provideAndesChannelProfiles({
        id: 'ticker',
        label: 'Ticker',
        surface: 'plain',
        output: 'text',
        limits: [{ max: 3, unit: 'characters', severity: 'error' }],
        previews: [{ id: 'ticker', label: 'Ticker', frame: 'ticker' }],
      }),
    ],
  });
  const fixture = TestBed.createComponent(Host);
  const host = fixture.componentInstance;
  host.channel.set(channel);
  const flush = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  await flush();
  const root: HTMLElement = fixture.nativeElement;
  const one = (selector: string) => root.querySelector<HTMLElement>(selector);
  return { host, root, one, flush };
}

describe('AndesRichTextEditor with a channel profile', () => {
  it('cuts the content to what the channel carries', async () => {
    const { one } = await setup();
    const surface = one('.andes-rte__surface');
    expect(surface?.querySelector('[data-marks~="bold"]')).not.toBeNull();
    expect(surface?.querySelector('[data-marks~="underline"]')).toBeNull();
    expect(one('[aria-label="Underline"]')).toBeNull();
  });

  it('counts SMS parts and the encoding in the counter', async () => {
    const { host, one, flush } = await setup('sms');
    host.value.set(`<p>${'á'.repeat(71)}</p>`);
    await flush();
    expect(one('.andes-rte__count')?.textContent?.trim()).toBe(
      '71 characters · 2 SMS (UCS-2)',
    );
  });

  it('counts a push body once, and adds the byte limit only when it is broken', async () => {
    const { host, one, flush } = await setup('push');
    host.value.set(`<p>${'a'.repeat(173)}</p>`);
    await flush();
    const counter = () => one('.andes-rte__count')?.textContent?.trim();
    expect(counter()).toBe('173/240');

    host.value.set(`<p>${'a'.repeat(4097)}</p>`);
    await flush();
    expect(counter()).toBe('4097/240 · 4097/4096');
  });

  it('shows the fields of the channel with their own counters', async () => {
    const { host, root, flush } = await setup('push');
    host.fields.set({ title: 'Parcel' });
    await flush();
    const field = root.querySelector('.andes-rte__field');
    expect(field?.querySelector('input')?.value).toBe('Parcel');
    expect(field?.textContent).toContain('6/65');
  });

  it('previews the message in the frame of the channel, marked approximate', async () => {
    const { host, one, flush } = await setup();
    host.preview.set(true);
    await flush();
    const frame = one('.andes-rte-channel');
    expect(frame?.getAttribute('data-frame')).toBe('bubble');
    expect(frame?.querySelector('[data-marks~="bold"]')?.textContent).toBe(
      'Hello',
    );
    expect(frame?.textContent).toContain('Approximate preview');
  });

  it('keeps the text editable beside its preview, on a line that can be moved', async () => {
    const { host, one, flush } = await setup();
    expect(one('andes-splitter')).toBeNull();

    host.preview.set(true);
    await flush();
    await flush();

    const split = one('andes-splitter');
    expect(split?.querySelector('[role="separator"]')).not.toBeNull();
    expect(split?.querySelector('.andes-rte-channel')).not.toBeNull();
    expect(one('.andes-rte__body')?.hidden).toBe(false);
    expect(one('.andes-rte__surface')?.getAttribute('contenteditable')).toBe(
      'true',
    );

    host.value.set('<p>Changed</p>');
    await flush();
    expect(one('.andes-rte-channel')?.textContent).toContain('Changed');
  });

  it('cuts each field of a notification to the lines its frame shows', async () => {
    const { host, one, flush } = await setup('push');
    host.fields.set({ title: 'Parcel' });
    host.preview.set(true);
    await flush();
    const clamp = (part: string) =>
      one(`.andes-rte-channel__${part}`)?.style.getPropertyValue('--_lines');
    expect(clamp('title')).toBe('1');
    expect(clamp('body')).toBe('4');
  });

  it('draws the frame of an application profile with its template', async () => {
    const { host, one, flush } = await setup('ticker');
    host.preview.set(true);
    await flush();
    expect(one('.ticker')?.textContent).toBe('Hello Ana');
    expect(one('.andes-rte__count--exceeded')).not.toBeNull();
  });

  it('edits a page or an email column for the profiles that are written on one', async () => {
    const { host, one, flush } = await setup('document');
    expect(one('.andes-rte--mode-document')).not.toBeNull();
    host.channel.set('email');
    await flush();
    expect(one('.andes-rte--mode-email')).not.toBeNull();
  });
});

describe('the character counter', () => {
  it('takes the muted colour of the theme, so it reads in dark mode too', async () => {
    const { readFileSync } = await import('node:fs');
    const css = readFileSync(
      'packages/ui/src/lib/rich-text-editor/rich-text-editor.css',
      'utf8',
    );
    const rule = css.slice(css.indexOf('.andes-rte__count {')).split('}')[0];
    expect(rule).toContain('color: var(--andes-color-muted-foreground');
  });
});
