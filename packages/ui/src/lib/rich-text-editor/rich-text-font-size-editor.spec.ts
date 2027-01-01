import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { AndesSelect } from '../select';
import { AndesRichTextEditor } from './rich-text-editor';

@Component({
  imports: [AndesRichTextEditor],
  template: `<andes-rich-text-editor
    aria-label="Notes"
    [(value)]="value"
    [fontSizes]="sizes()"
    [channel]="channel()"
    [toolbarLayout]="'wrap'"
  />`,
})
class Host {
  readonly value = signal('<p>words</p>');
  readonly sizes = signal<readonly number[]>([12, 24]);
  readonly channel = signal<string | undefined>(undefined);
}

async function setup(configure: (host: Host) => void = () => undefined) {
  const fixture = TestBed.createComponent(Host);
  configure(fixture.componentInstance);
  document.body.append(fixture.nativeElement);
  const flush = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  await flush();
  const editor = fixture.debugElement.query(By.directive(AndesRichTextEditor))
    .componentInstance as AndesRichTextEditor;
  const select = () =>
    fixture.debugElement
      .queryAll(By.directive(AndesSelect))
      .map((found) => found.componentInstance as AndesSelect)
      .find(
        (found) =>
          (fixture.nativeElement as HTMLElement).querySelector(
            '.andes-rte-toolbar__size',
          ) !== null &&
          found
            .options()
            ?.some((option) => 'value' in option && option.value === 'default'),
      );
  const choose = async (value: string) => {
    select()?.selectionChange.emit(value);
    await flush();
  };
  return {
    fixture,
    flush,
    editor,
    select,
    choose,
    host: fixture.componentInstance,
  };
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('AndesRichTextEditor text size', () => {
  it('offers the sizes the application gives, and the default', async () => {
    const { select } = await setup();

    expect(select()?.options()).toMatchObject([
      { value: 'default' },
      { value: '12', label: '12' },
      { value: '24', label: '24' },
    ]);
  });

  it('offers nothing with no sizes, or on a channel that cannot carry one', async () => {
    const none = await setup((host) => host.sizes.set([]));
    expect(none.select()).toBeUndefined();
    document.body.replaceChildren();
    const sms = await setup((host) => host.channel.set('sms'));
    expect(sms.select()).toBeUndefined();
  });

  it('sizes the selection, shows it and undoes it in one step', async () => {
    const page = await setup();
    page.editor.focus({ cursor: 'all' });
    await page.flush();
    await page.choose('24');

    expect(page.host.value()).toBe(
      '<p><span style="font-size:24px">words</span></p>',
    );
    expect(page.select()?.value()).toBe('24');
    const span = page.fixture.nativeElement.querySelector('[data-rte-run]');
    expect((span as HTMLElement).style.fontSize).toBe('24px');

    page.editor.undo();
    await page.flush();
    expect(page.host.value()).toBe('<p>words</p>');
    expect(page.select()?.value()).toBe('default');
  });

  it('shows nothing for a selection of mixed sizes', async () => {
    const page = await setup((host) =>
      host.value.set('<p>a<span style="font-size:24px">b</span></p>'),
    );
    page.editor.focus({ cursor: 'all' });
    await page.flush();

    expect(page.select()?.value()).toBeNull();
  });

  it('keeps the chosen size on composed text, such as an accented letter', async () => {
    const page = await setup();
    const surface = (page.fixture.nativeElement as HTMLElement).querySelector(
      '.andes-rte__surface',
    ) as HTMLElement;
    page.editor.focus({ cursor: 'end' });
    await page.flush();
    await page.choose('24');

    surface.dispatchEvent(new CompositionEvent('compositionstart'));
    const text = surface.querySelector('[data-rte-run]')?.firstChild as Text;
    text.data = 'wordsá';
    document.getSelection()?.collapse(text, 6);
    surface.dispatchEvent(new CompositionEvent('compositionend'));
    await page.flush();

    expect(page.host.value()).toBe(
      '<p>words<span style="font-size:24px">á</span></p>',
    );
  });

  it('keeps the size on the line Enter opens, and one undo closes it', async () => {
    const page = await setup((host) =>
      host.value.set('<p><span style="font-size:24px">words</span></p>'),
    );
    const surface = (page.fixture.nativeElement as HTMLElement).querySelector(
      '.andes-rte__surface',
    ) as HTMLElement;
    page.editor.focus({ cursor: 'end' });
    await page.flush();
    const input = async (inputType: string, data?: string) => {
      surface.dispatchEvent(
        new InputEvent('beforeinput', {
          inputType,
          data: data ?? null,
          cancelable: true,
          bubbles: true,
        }),
      );
      await page.flush();
    };

    await input('insertParagraph');
    expect(page.select()?.value()).toBe('24');
    await input('insertText', 'x');

    expect(page.host.value()).toBe(
      '<p><span style="font-size:24px">words</span></p><p><span style="font-size:24px">x</span></p>',
    );
    page.editor.undo();
    page.editor.undo();
    await page.flush();
    expect(page.host.value()).toBe(
      '<p><span style="font-size:24px">words</span></p>',
    );
  });

  it('leaves the caret after composed text, so typing goes on from it', async () => {
    const page = await setup();
    const surface = (page.fixture.nativeElement as HTMLElement).querySelector(
      '.andes-rte__surface',
    ) as HTMLElement;
    page.editor.focus({ cursor: 'end' });
    await page.flush();

    surface.dispatchEvent(new CompositionEvent('compositionstart'));
    const text = surface.querySelector('[data-rte-run]')?.firstChild as Text;
    text.data = 'wordsá';
    document.getSelection()?.collapse(text, 6);
    surface.dispatchEvent(new CompositionEvent('compositionend'));
    await page.flush();
    surface.dispatchEvent(
      new InputEvent('beforeinput', {
        inputType: 'insertText',
        data: 'z',
        cancelable: true,
        bubbles: true,
      }),
    );
    await page.flush();

    expect(page.host.value()).toBe('<p>wordsáz</p>');
  });
});
