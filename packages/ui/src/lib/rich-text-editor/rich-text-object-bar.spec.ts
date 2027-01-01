import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { must } from '../../testing/must';
import { AndesRichTextEditor } from './rich-text-editor';
import type { AndesTemplateVariable } from './rich-text-template';

const VARIABLES: readonly AndesTemplateVariable[] = [
  {
    path: 'rows',
    label: 'Rows',
    type: 'list',
    children: [{ path: 'rows.name', label: 'Row name' }],
  },
  { path: 'items', label: 'Items', type: 'list' },
];

@Component({
  imports: [AndesRichTextEditor],
  template: `<andes-rich-text-editor
    aria-label="Notes"
    [(value)]="value"
    [tables]="true"
    [images]="true"
    [variables]="variables"
  />`,
})
class Host {
  readonly value = signal('');
  readonly variables = VARIABLES;
}

async function setup(value: string) {
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.value.set(value);
  document.body.append(fixture.nativeElement);
  const flush = async () => {
    for (let i = 0; i < 2; i += 1) {
      fixture.detectChanges();
      await fixture.whenStable();
    }
    fixture.detectChanges();
  };
  await flush();
  const editor = fixture.debugElement.query(By.directive(AndesRichTextEditor))
    .componentInstance as AndesRichTextEditor;
  const surface = must(
    document.querySelector<HTMLElement>('.andes-rte__surface'),
  );
  editor.focus({ cursor: 'start' });
  await flush();

  const press = async (element: Element, type: string) => {
    element.dispatchEvent(
      new MouseEvent(type, { bubbles: true, cancelable: true }),
    );
    await flush();
  };
  /** Selects the object block that holds the element the selector finds. */
  const select = async (selector: string) => {
    await press(must(surface.querySelector(selector)), 'mousedown');
  };
  /** Puts the caret in the block that holds the text, as a click would. */
  const caretIn = async (text: string) => {
    const walker = document.createTreeWalker(surface, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node && node.textContent !== text) node = walker.nextNode();
    const range = document.createRange();
    range.setStart(must(node), 1);
    range.collapse(true);
    surface.focus();
    const selection = must(document.getSelection());
    selection.removeAllRanges();
    selection.addRange(range);
    document.dispatchEvent(new Event('selectionchange'));
    await flush();
  };
  const bar = () =>
    document.querySelector<HTMLElement>('.andes-rte__object-bar');
  const named = (name: string, root: ParentNode = document) =>
    must(
      root.querySelector<HTMLElement>(
        `button[aria-label="${name}"], [role="radio"][aria-label="${name}"]`,
      ),
    );
  const click = async (name: string) => {
    named(name, must(bar())).click();
    await flush();
  };
  const menuItem = (label: string) =>
    Array.from(
      document.querySelectorAll<HTMLElement>(
        '[role="menuitem"], [role="menuitemradio"]',
      ),
    ).find((item) => item.textContent?.trim() === label);
  const pick = async (label: string) => {
    must(menuItem(label)).click();
    await flush();
  };
  const rightClick = async (selector: string) => {
    await press(must(surface.querySelector(selector)), 'contextmenu');
  };
  const field = (name: string) =>
    must(
      document.querySelector<HTMLInputElement>(`input[aria-label="${name}"]`),
    );
  const type = async (name: string, text: string) => {
    const input = field(name);
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await flush();
  };
  const enter = async (name: string) => {
    field(name).dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        cancelable: true,
      }),
    );
    await flush();
  };
  const textButton = async (text: string) => {
    must(
      Array.from(document.querySelectorAll('button')).find(
        (button) => button.textContent?.trim() === text,
      ),
    ).click();
    await flush();
  };
  return {
    fixture,
    flush,
    editor,
    surface,
    select,
    caretIn,
    bar,
    click,
    pick,
    menuItem,
    rightClick,
    field,
    type,
    enter,
    textButton,
    value: fixture.componentInstance.value,
  };
}

afterEach(() => {
  document.body.replaceChildren();
});

const COLUMNS =
  '<div data-columns="2"><div data-column><p>left</p></div><div data-column><p>right</p></div></div>';
const IMAGE = '<p><img src="https://example.com/a.png" alt="A"></p><p>end</p>';
const BUTTON =
  '<p data-button style="text-align:center"><a data-button href="https://example.com">Go</a></p><p>end</p>';
const SIGNATURE =
  '<div data-signature data-name="Ana" data-role="Lead"><p>Ana</p></div><p>end</p>';
const SOCIAL =
  '<p data-social><a href="https://example.com">Site</a></p><p>end</p>';
const SPACER = '<div data-spacer style="height:24px"></div><p>end</p>';
const TABLE =
  '<table><tbody><tr><td>a</td><td>b</td></tr><tr><td>c</td><td>d</td></tr></tbody></table>';

describe('the bar of a columns row', () => {
  it('splits the row with a preset and aligns it, borders it and unwraps it', async () => {
    const page = await setup(COLUMNS);
    await page.caretIn('left');

    await page.click('Column layout');
    await page.pick('Narrow and wide (30 / 70)');
    expect(page.value()).toContain('data-widths="30,70"');

    await page.click('Align to bottom');
    expect(page.value()).toContain('data-valign="bottom"');

    await page.click('Column borders');
    expect(page.value()).toContain('data-border');

    await page.click('Remove columns, keep content');
    expect(page.value()).not.toContain('data-columns');
    expect(page.value()).toContain('left');
    expect(page.value()).toContain('right');
  });

  it('deletes the row with everything in it', async () => {
    const page = await setup(`${COLUMNS}<p>after</p>`);
    await page.caretIn('left');

    await page.click('Delete columns');

    expect(page.value()).not.toContain('left');
    expect(page.value()).toContain('after');
  });
});

describe('the bar of a table', () => {
  it.each([
    ['Insert row above', 3, 6],
    ['Insert row below', 3, 6],
    ['Insert column before', 2, 6],
    ['Insert column after', 2, 6],
    ['Delete row', 1, 2],
    ['Delete column', 2, 2],
  ])('%s changes the shape of the table', async (name, rows, cells) => {
    const page = await setup(TABLE);

    await page.click(name);

    expect(page.value().match(/<tr/g)).toHaveLength(rows);
    expect(page.value().match(/<t[dh][ >]/g)).toHaveLength(cells);
  });

  it('turns the header row on and removes the whole table', async () => {
    const page = await setup(`${TABLE}<p>after</p>`);

    await page.click('Header row');
    expect(page.value()).toContain('<th');

    await page.click('Delete table');
    expect(page.value()).not.toContain('<table');
  });

  it('aligns the cells from the menu of the bar', async () => {
    const page = await setup(TABLE);

    await page.click('Cell alignment');
    await page.pick('Align center');

    expect(page.value()).toContain('text-align:center');
  });

  it('repeats a row for each item of a list and stops repeating it', async () => {
    const page = await setup(TABLE);

    await page.click('Repeat row for each item');
    await page.type('Each item is called', 'row $!');
    await page.textButton('Apply');
    expect(page.value()).toContain('rows as row$');

    await page.click('Repeat row for each item');
    await page.textButton('Stop repeating');
    expect(page.value()).not.toContain('rows as');
  });

  it('calls each item "item" when the name is left empty', async () => {
    const page = await setup(TABLE);

    await page.click('Repeat row for each item');
    await page.type('Each item is called', '  ');
    await page.enter('Each item is called');

    expect(page.value()).toContain('rows as item');
  });

  it('offers the repeat and the cell alignment in the context menu', async () => {
    const page = await setup(TABLE);

    await page.rightClick('td[data-rte-block]');
    await page.pick('Align right');
    expect(page.value()).toContain('text-align:right');

    await page.rightClick('td[data-rte-block]');
    await page.pick('Repeat row for each item');
    await page.textButton('Apply');
    expect(page.value()).toContain('rows as item');

    await page.rightClick('td[data-rte-block]');
    await page.pick('Stop repeating');
    expect(page.value()).not.toContain('rows as');

    await page.rightClick('td[data-rte-block]');
    await page.pick('Delete column');
    expect(page.value().match(/<td/g)).toHaveLength(2);
  });
});

describe('the bar of an image', () => {
  it('aligns and sizes the image, keeping the width inside its bounds', async () => {
    const page = await setup(IMAGE);
    await page.select('figure');

    await page.click('Full width');
    expect(page.value()).toContain('data-align="full"');

    await page.type('Width (px)', '9000');
    await page.enter('Width (px)');
    expect(page.value()).toContain('width="4000"');
  });

  it('writes the description, caption and a safe link', async () => {
    const page = await setup(IMAGE);
    await page.select('figure');

    await page.click('Image details');
    await page.type('Alternative text', 'A mountain');
    await page.type('Caption', 'The summit');
    await page.type('Link', 'https://example.com/climb');
    await page.textButton('Done');

    expect(page.value()).toContain('alt="A mountain"');
    expect(page.value()).toContain('The summit');
    expect(page.value()).toContain('href="https://example.com/climb"');
  });

  it('drops a link that is not safe', async () => {
    const page = await setup(IMAGE);
    await page.select('figure');

    await page.click('Image details');
    await page.type('Link', 'javascript:alert(1)');
    await page.enter('Link');

    expect(page.value()).not.toContain('javascript:');
    expect(page.value()).toContain('<img');
  });

  it('warns that a description is missing', async () => {
    const page = await setup(
      '<p><img src="https://example.com/a.png" alt=""></p><p>x</p>',
    );
    await page.select('figure');

    expect(
      page.bar()?.querySelector('button[aria-label="No alternative text"]'),
    ).not.toBeNull();
  });

  it('asks for a new file from the context menu and removes the image', async () => {
    const page = await setup(IMAGE);
    const opened = vi
      .spyOn(HTMLInputElement.prototype, 'click')
      .mockImplementation(() => undefined);

    await page.rightClick('img');
    await page.pick('Replace image');
    expect(opened).toHaveBeenCalled();
    opened.mockRestore();

    await page.rightClick('img');
    await page.pick('Wrap text, image on the left');
    expect(page.value()).toContain('data-align="float-left"');

    await page.select('figure');
    await page.click('Remove image');
    expect(page.value()).not.toContain('<img');
  });

  it('takes the file chosen in the bar as the new image', async () => {
    const page = await setup(IMAGE);
    await page.select('figure');
    const input = must(
      page.bar()?.querySelector<HTMLInputElement>('input[type="file"]'),
    );
    Object.defineProperty(input, 'files', {
      configurable: true,
      value: [new File(['x'], 'new.png', { type: 'image/png' })],
    });
    input.dispatchEvent(new Event('change', { bubbles: true }));

    await vi.waitFor(async () => {
      await page.flush();
      expect(page.value()).toContain('data:image/png');
    });
  });
});

describe('the bar of a button', () => {
  it('rewrites its text and address, and falls back to the default text', async () => {
    const page = await setup(BUTTON);
    await page.select('.andes-rte__button');

    await page.click('Edit');
    await page.type('Button text', 'Start');
    await page.type('Button link', 'https://example.com/start');
    await page.enter('Button link');
    expect(page.value()).toContain('href="https://example.com/start"');
    expect(page.value()).toContain('>Start</a>');

    await page.click('Edit');
    await page.type('Button text', ' ');
    await page.textButton('Done');
    expect(page.value()).toContain('>Get started</a>');
  });

  it('aligns the button from the bar and from the context menu', async () => {
    const page = await setup(BUTTON);
    await page.select('.andes-rte__button');

    await page.click('Right');
    expect(page.value()).toContain('text-align:right');

    await page.rightClick('.andes-rte__button');
    await page.pick('Left');
    expect(page.value()).toContain('text-align:left');

    await page.rightClick('.andes-rte__button');
    await page.pick('Remove');
    expect(page.value()).not.toContain('data-button');
  });
});

describe('the bar of a signature', () => {
  it('edits who signs, leaving out what is empty', async () => {
    const page = await setup(SIGNATURE);
    await page.select('.andes-rte__signature');

    await page.click('Edit');
    await page.type('Name', 'Bo');
    await page.type('Role', '');
    await page.type('Date', '1 May');
    await page.type('Signature or stamp image address', 'https://e.com/s.png');
    await page.enter('Date');

    expect(page.value()).toContain('data-name="Bo"');
    expect(page.value()).not.toContain('data-role');
    expect(page.value()).toContain('data-date="1 May"');
    expect(page.value()).toContain('data-image="https://e.com/s.png"');
  });

  it('changes the line and the side of the signature', async () => {
    const page = await setup(SIGNATURE);
    await page.select('.andes-rte__signature');

    await page.click('Line');
    await page.pick('Dashed line');
    expect(page.value()).toContain('data-line="dashed"');

    await page.click('Center');
    expect(page.value()).toContain('data-align="center"');

    await page.rightClick('.andes-rte__signature');
    await page.pick('No line');
    expect(page.value()).toContain('data-line="none"');

    await page.rightClick('.andes-rte__signature');
    await page.pick('Right');
    expect(page.value()).toContain('data-align="right"');
  });
});

describe('the bar of the other objects', () => {
  it('sets the side of the social links', async () => {
    const page = await setup(SOCIAL);
    await page.select('.andes-rte__social');

    await page.click('Left');

    expect(page.value()).toContain('text-align:left');
  });

  it('keeps the height of a spacer between its bounds', async () => {
    const page = await setup(SPACER);
    await page.select('.andes-rte__spacer');

    await page.type('Height (px)', '900');
    await page.enter('Height (px)');

    expect(page.value()).toContain('height:400px');
  });

  it('removes a page break from its context menu', async () => {
    const page = await setup('<div data-page-break></div><p>end</p>');

    await page.rightClick('[data-rte-block]');
    await page.pick('Remove');

    expect(page.value()).not.toContain('page-break');
  });
});
