import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AndesRichTextEditor } from './rich-text-editor';
import type {
  AndesRichTextTemplate,
  AndesRichTextToolbarItem,
} from './rich-text-editor-types';

@Component({
  imports: [AndesRichTextEditor],
  template: `<andes-rich-text-editor
    aria-label="Notes"
    mode="document"
    [(value)]="value"
    [toolbar]="toolbar()"
    [toolbarLayout]="'wrap'"
    [templates]="templates"
  />`,
})
class Host {
  readonly value = signal('<p>Plain words</p>');
  readonly toolbar = signal<readonly AndesRichTextToolbarItem[]>([
    'textColor',
    'align',
    'templates',
  ]);
  readonly templates: AndesRichTextTemplate[] = [
    { id: 'one', name: 'Letter', content: '<p>Dear reader</p>' },
  ];
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  document.body.append(fixture.nativeElement);
  const flush = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  await flush();
  const root: HTMLElement = fixture.nativeElement;
  const surface = Array.from(
    root.querySelectorAll<HTMLElement>('[role="textbox"]'),
  ).find((box) => box.textContent?.includes('Plain words')) as HTMLElement;
  const click = async (selector: string) => {
    (document.querySelector(selector) as HTMLElement).click();
    await flush();
  };
  const selectAll = async () => {
    surface.focus();
    const range = document.createRange();
    const text = surface.querySelector('[data-rte-block]') as HTMLElement;
    range.selectNodeContents(text);
    const selection = document.getSelection() as Selection;
    selection.removeAllRanges();
    selection.addRange(range);
    document.dispatchEvent(new Event('selectionchange'));
    await flush();
  };
  const buttonNamed = (name: string) =>
    Array.from(document.querySelectorAll('button')).find(
      (button) =>
        (button.getAttribute('aria-label') ?? button.textContent?.trim()) ===
        name,
    ) as HTMLButtonElement;
  return {
    flush,
    click,
    selectAll,
    buttonNamed,
    host: fixture.componentInstance,
  };
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('AndesRichTextEditor built from library pieces', () => {
  it('colors the selected text from the color picker', async () => {
    const { selectAll, click, host } = await setup();
    await selectAll();
    await click('.andes-rte-tool__color button');
    await click('.cdk-overlay-container [role="option"]');

    expect(host.value()).toMatch(/color:\s*#/);
  });

  it('marks the alignment in use in its menu', async () => {
    const { selectAll, buttonNamed, flush } = await setup();
    await selectAll();
    buttonNamed('Alignment').click();
    await flush();

    const checked = document.querySelector(
      '.cdk-overlay-container [aria-checked="true"]',
    );
    expect(checked?.textContent?.trim()).toBe('Align left');
    expect(checked?.querySelector('ng-icon')).not.toBeNull();
  });

  it('asks before a template replaces a document that has text', async () => {
    const { buttonNamed, flush, host } = await setup();
    buttonNamed('Templates').click();
    await flush();
    buttonNamed('Replace document').click();
    await flush();

    expect(host.value()).toContain('Plain words');
    const confirm = Array.from(
      document.querySelectorAll<HTMLButtonElement>(
        '[role="dialog"] button, [role="alertdialog"] button',
      ),
    )
      .filter((button) => button.textContent?.trim() === 'Replace document')
      .at(-1) as HTMLButtonElement;
    confirm.click();
    await flush();

    expect(host.value()).toContain('Dear reader');
  });
});
