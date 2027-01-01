import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { AndesRichTextEditor } from './rich-text-editor';

const TABLE =
  '<table><tbody><tr><td>a</td><td>b</td></tr><tr><td>c</td><td>d</td></tr></tbody></table>';

@Component({
  imports: [AndesRichTextEditor],
  template: `<andes-rich-text-editor
    aria-label="Notes"
    [(value)]="value"
    [tables]="true"
  />`,
})
class Host {
  readonly value = signal(TABLE);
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
  const editor = fixture.debugElement.query(By.directive(AndesRichTextEditor))
    .componentInstance as AndesRichTextEditor;
  const surface = document.querySelector('.andes-rte__surface') as HTMLElement;
  editor.focus({ cursor: 'start' });
  await flush();
  const press = async (key: string, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      ...init,
    });
    surface.dispatchEvent(event);
    await flush();
    return event;
  };
  const selected = () =>
    Array.from(surface.querySelectorAll('[data-rte-cell-selected]')).map(
      (cell) => cell.textContent?.trim(),
    );
  const entries = () =>
    Array.from(document.querySelectorAll('[role="menuitem"]')).map(
      (item) => item.textContent?.trim() ?? '',
    );
  const rightClick = async (cell: number) => {
    const target = surface.querySelectorAll('td')[cell] as HTMLElement;
    target.dispatchEvent(
      new MouseEvent('contextmenu', {
        bubbles: true,
        cancelable: true,
        button: 2,
      }),
    );
    await flush();
    await flush();
  };
  const choose = async (label: string) => {
    (
      Array.from(
        document.querySelectorAll<HTMLElement>('[role="menuitem"]'),
      ).find((item) => item.textContent?.trim() === label) as HTMLElement
    ).click();
    await flush();
  };
  const button = (name: string) =>
    document.querySelector<HTMLButtonElement>(
      `.andes-rte__object-bar button[aria-label="${name}"]`,
    );
  return {
    fixture,
    flush,
    editor,
    surface,
    press,
    selected,
    entries,
    rightClick,
    choose,
    button,
    host: fixture.componentInstance,
  };
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('AndesRichTextEditor merged cells', () => {
  const grow = async (page: Awaited<ReturnType<typeof setup>>) => {
    await page.press('ArrowDown', { shiftKey: true });
    await page.press('ArrowRight', { shiftKey: true });
  };

  it('selects cells with Shift and the arrows, marked and out of the value', async () => {
    const page = await setup();
    const before = page.host.value();
    await grow(page);

    expect(page.selected()).toEqual(['a', 'b', 'c', 'd']);
    expect(page.host.value()).toBe(before);
    expect(page.editor.canUndo()).toBe(false);
  });

  it('merges from the floating bar and splits again, each in one undo step', async () => {
    const page = await setup();
    const before = page.host.value();
    await grow(page);
    expect(page.button('Merge cells')).not.toBeNull();
    page.button('Merge cells')?.click();
    await page.flush();

    const merged = page.host.value();
    expect(merged).toContain(
      '<td colspan="2" rowspan="2">a<br>b<br>c<br>d</td>',
    );
    const cell = page.surface.querySelector('td');
    expect(cell?.getAttribute('colspan')).toBe('2');
    expect(cell?.getAttribute('rowspan')).toBe('2');
    expect(page.button('Merge cells')).toBeNull();

    page.button('Split cell')?.click();
    await page.flush();
    expect(page.host.value()).not.toContain('colspan');
    expect(page.surface.querySelectorAll('td')).toHaveLength(4);

    page.editor.undo();
    await page.flush();
    expect(page.host.value()).toBe(merged);
    page.editor.undo();
    await page.flush();
    expect(page.host.value()).toBe(before);
  });

  it('keeps the selected cells on right click in one of them and offers to merge', async () => {
    const page = await setup();
    await grow(page);
    await page.rightClick(0);

    expect(page.entries()).toContain('Merge cells');
    expect(page.entries()).not.toContain('Split cell');
    await page.choose('Merge cells');
    expect(page.host.value()).toContain('colspan="2"');
    await page.rightClick(0);
    expect(page.entries()).toContain('Split cell');
    expect(page.entries()).not.toContain('Merge cells');
  });

  it('leaves Shift and the arrows to the text inside one cell', async () => {
    const page = await setup();
    const event = await page.press('ArrowRight', { shiftKey: true });

    expect(event.defaultPrevented).toBe(false);
    expect(page.selected()).toEqual([]);
  });
});
