import { TestBed } from '@angular/core/testing';

import { must } from '../../testing/must';
import { AndesRichTextEditor } from './rich-text-editor';
import type { AndesTemplateVariable } from './rich-text-template';

const VARIABLES: readonly AndesTemplateVariable[] = [
  { path: 'name', label: 'Customer name' },
  { path: 'vip', label: 'Is VIP', type: 'boolean' },
  { path: 'rows', label: 'Rows', type: 'list' },
];

const BRAND = {
  name: 'Acme',
  logo: { src: 'https://e.co/logo.png', alt: 'Acme logo', width: 80 },
  footer: 'Acme footer line',
  address: 'Street 1',
  social: [{ label: 'Web', href: 'https://e.co' }],
};

async function setup(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(AndesRichTextEditor);
  const set = (name: string, value: unknown) =>
    fixture.componentRef.setInput(name, value);
  set('aria-label', 'Notes');
  for (const [name, value] of Object.entries(inputs)) set(name, value);
  document.body.append(fixture.nativeElement);
  const flush = async () => {
    for (let i = 0; i < 2; i += 1) {
      fixture.detectChanges();
      await fixture.whenStable();
    }
    fixture.detectChanges();
  };
  await flush();
  const editor = fixture.componentInstance;
  const surface = must(
    (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
      '.andes-rte__surface',
    ),
  );
  editor.focus({ cursor: 'end' });
  await flush();
  const key = async (name: string, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', {
      key: name,
      bubbles: true,
      cancelable: true,
      ...init,
    });
    surface.dispatchEvent(event);
    await flush();
    return event;
  };
  const input = async (inputType: string, data?: string) => {
    surface.dispatchEvent(
      new InputEvent('beforeinput', {
        inputType,
        ...(data === undefined ? {} : { data }),
        bubbles: true,
        cancelable: true,
      }),
    );
    await flush();
  };
  const transfer = (
    parts: Record<string, string>,
    files: readonly File[] = [],
  ) =>
    ({
      getData: (type: string) => parts[type] ?? '',
      setData: () => undefined,
      files,
      items: [],
      types: Object.keys(parts),
    }) as unknown as DataTransfer;
  const paste = async (
    parts: Record<string, string>,
    files: readonly File[] = [],
  ) => {
    const event = new Event('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'clipboardData', {
      value: transfer(parts, files),
    });
    surface.dispatchEvent(event);
    await flush();
    return event;
  };
  const drag = async (type: string, parts: Record<string, string> = {}) => {
    const event = new Event(type, { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'dataTransfer', { value: transfer(parts) });
    surface.dispatchEvent(event);
    await flush();
    return event;
  };
  return {
    fixture,
    editor,
    surface,
    flush,
    set,
    key,
    input,
    paste,
    drag,
    value: () => editor.value(),
  };
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('AndesRichTextEditor inserting structure', () => {
  it('inserts a columns row, a table of contents and a table', async () => {
    const page = await setup({ tables: true, mode: 'document' });

    page.editor.insertColumns('2');
    await page.flush();
    expect(page.editor.getHtml()).toContain('data-columns="2"');

    page.editor.applyLayout({ spaceAfter: 12 });
    page.editor.insertToc();
    page.editor.insertTable(2, 2);
    await page.flush();
    expect(page.editor.getHtml()).toContain('data-toc');
    expect(page.editor.getHtml()).toContain('<table');
  });

  it.each([
    [1, []],
    [2, ['data-columns="2"']],
    [3, ['data-columns="3"']],
  ])('inserts %i signers', async (count, rows) => {
    const page = await setup({ mode: 'document' });

    page.editor.insertSignatures(count);
    await page.flush();

    const html = page.editor.getHtml();
    expect(html.match(/data-signature/g)).toHaveLength(count);
    expect(html.match(/data-columns="\d"/g) ?? []).toEqual(rows);
  });

  it('adds one signer inside a columns row that is already there', async () => {
    const page = await setup({ mode: 'document' });
    page.editor.insertColumns('2');
    await page.flush();

    page.editor.insertSignatures(2);
    await page.flush();

    expect(page.editor.getHtml().match(/data-signature/g)).toHaveLength(1);
  });

  it('builds the brand blocks from the brand', async () => {
    const page = await setup({ brand: BRAND, images: true });

    for (const kind of [
      'header',
      'button',
      'divider',
      'social',
      'spacer',
      'footer',
      'logo',
    ] as const) {
      page.editor.insertBrandBlock(kind);
      await page.flush();
    }

    const html = page.value();
    expect(html).toContain('alt="Acme logo"');
    expect(html).toContain('Acme footer line');
    expect(html).toContain('Street 1');
    expect(html).toContain('data-social');
    expect(html).toContain('data-spacer');
    expect(html).toContain('data-button');
  });

  it('falls back to the brand name without a logo, and skips what it lacks', async () => {
    const page = await setup({ brand: { name: 'Acme' } });

    page.editor.insertBrandBlock('logo');
    page.editor.insertBrandBlock('social');
    await page.flush();
    expect(page.value()).toBe('');

    page.editor.insertBrandBlock('header');
    page.editor.insertBrandBlock('footer');
    await page.flush();
    expect(page.value().match(/Acme/g)?.length).toBeGreaterThanOrEqual(2);
  });

  it('inserts snippets in each format, cut to what the policy allows', async () => {
    const page = await setup({ marks: ['bold'] });

    page.editor.insertSnippet({
      id: '1',
      label: 'md',
      content: '**strong** *soft*',
      format: 'markdown',
    });
    page.editor.insertSnippet({
      id: '2',
      label: 'json',
      content: 'not json',
      format: 'json',
    });
    page.editor.insertSnippet({ id: '3', label: 'html', content: '<p>hi</p>' });
    await page.flush();

    expect(page.value()).toContain('<strong>strong</strong>');
    expect(page.value()).not.toContain('<em>');
    expect(page.value()).toContain('not json');
    expect(page.value()).toContain('hi');
  });

  it('replaces the document with a template, with its header and footer', async () => {
    const page = await setup({ mode: 'document', value: '<p>old</p>' });
    const applied: string[] = [];
    page.editor.templateApplied.subscribe((t) => applied.push(t.name));

    page.editor.applyTemplate(
      {
        id: 't',
        name: 'Letter',
        content: '<p>new</p>',
        header: '<p>H</p>',
        footer: '<p>F</p>',
      },
      'replace',
    );
    await page.flush();

    expect(page.value()).toBe('<p>new</p>');
    expect(page.editor.header()).toBe('<p>H</p>');
    expect(page.editor.footer()).toBe('<p>F</p>');
    expect(applied).toEqual(['Letter']);

    page.editor.applyTemplate(
      { id: 'u', name: 'Extra', content: '<p>more</p>' },
      'insert',
    );
    await page.flush();
    expect(page.value()).toContain('new');
    expect(page.value()).toContain('more');
  });

  it('asks the application to save the document as a template', async () => {
    const page = await setup({
      value: '<p>Hi {{name}}</p>',
      variables: VARIABLES,
    });
    const saved: { name: string; html: string; variables: unknown }[] = [];
    page.editor.templateSave.subscribe((s) => saved.push(s));

    page.editor.saveTemplate('  Greeting ');

    expect(saved[0]?.name).toBe('Greeting');
    expect(saved[0]?.html).toContain('{{');
    expect(saved[0]?.variables).toEqual(['name']);
  });
});

describe('AndesRichTextEditor variables and logic', () => {
  it('inserts a variable and wraps the line in a condition or a repeat', async () => {
    const page = await setup({ variables: VARIABLES, value: '<p>Hello</p>' });

    page.editor.insertVariable({ kind: 'variable', path: 'name' });
    await page.flush();
    expect(page.value()).toMatch(/\{\{ ?name ?\}\}/);

    page.editor.insertLogic('if');
    await page.flush();
    expect(page.value()).toContain('{{#if vip}}');

    page.editor.insertLogic('else');
    await page.flush();
    expect(page.value()).toContain('{{else}}');
  });

  it('repeats the line over the first list', async () => {
    const page = await setup({ variables: VARIABLES, value: '<p>Row</p>' });

    page.editor.insertLogic('each');
    await page.flush();

    expect(page.value()).toContain('{{#each rows as item}}');
  });

  it('shows the sample values once asked to', async () => {
    const page = await setup({
      variables: VARIABLES,
      value: '<p>{{name}}</p>',
      previewData: { name: 'Ana' },
    });

    page.editor.setVariableDisplay('value');
    await page.flush();

    expect(page.surface.textContent).toContain('Ana');
  });
});

describe('AndesRichTextEditor read-only', () => {
  it('ignores every way of changing the text', async () => {
    const page = await setup({
      value: '<p>same</p>',
      readonly: true,
      variables: VARIABLES,
      tables: true,
      images: true,
      brand: BRAND,
      fontSizes: [12],
    });
    const { editor } = page;

    editor.insertColumns('2');
    editor.insertSignatures(2);
    editor.insertToc();
    editor.insertTable(2, 2);
    editor.insertLogic('if');
    editor.insertVariable({ kind: 'variable', path: 'name' });
    editor.insertBrandBlock('divider');
    editor.insertSnippet({ id: '1', label: 'x', content: '<p>x</p>' });
    editor.applyTemplate({ id: 't', name: 't', content: 'x' }, 'replace');
    editor.applyLayout({ spaceAfter: 2 });
    editor.applyColor('color', '#fff');
    editor.applyFontSize(12);
    editor.updateObject('x', {});
    editor.removeObject('x');
    editor.tableAction('rowBelow');
    editor.setRowRepeat(null);
    editor.applyAtom(null);
    editor.unwrapMarker();
    editor.removeLink();
    editor.applyLink('https://e.co');
    editor.clear();
    editor.undo();
    editor.redo();
    editor.run({ type: 'mark', mark: 'bold' });
    editor.restoreVersion({
      id: '1',
      date: new Date(0),
      author: 'a',
      content: '<p>other</p>',
    });
    expect(editor.insertImageUrl({ src: 'https://e.co/a.png', alt: '' })).toBe(
      false,
    );
    await page.paste({ 'text/plain': 'x' });
    await page.drag('drop', { 'text/plain': 'x' });
    await page.input('insertText', 'x');
    await page.key('Tab');
    await page.flush();

    expect(page.value()).toBe('<p>same</p>');
  });

  it('cannot be focused while disabled, nor search or download', async () => {
    const page = await setup({ disabled: true, versions: [] });

    page.editor.openFind();
    page.editor.openVersions();
    page.editor.focusEditor();
    page.editor.download('pdf');

    expect(document.activeElement).not.toBe(page.surface);
    expect(page.editor.versionsOpen()).toBe(false);
  });
});

describe('AndesRichTextEditor keyboard', () => {
  it.each([
    ['Digit1', '<h1>word</h1>'],
    ['Digit3', '<h3>word</h3>'],
    ['KeyQ', '<blockquote>'],
    ['KeyC', '<pre>'],
  ])('sets the block with Ctrl+Alt+%s', async (code, expected) => {
    const page = await setup({ value: '<p>word</p>' });

    await page.key('x', { code, ctrlKey: true, altKey: true });

    expect(page.value()).toContain(expected);
  });

  it('announces each block kind it sets', async () => {
    const page = await setup({ value: '<p>word</p>' });
    const said: string[] = [];

    for (const key of [
      'h2',
      'bullet',
      'ordered',
      'task',
      'divider',
      'paragraph',
    ] as const) {
      page.editor.run({ type: 'block', key });
      await page.flush();
      const live = (page.fixture.nativeElement as HTMLElement).querySelectorAll(
        '[aria-live]',
      );
      said.push(
        Array.from(live, (region) => region.textContent?.trim()).join(''),
      );
    }

    expect(new Set(said).size).toBeGreaterThan(3);
  });

  it('opens the link form with Ctrl+K and closes it with Escape', async () => {
    const page = await setup({ value: '<p>word</p>' });
    const event = await page.key('k', { ctrlKey: true });
    expect(event.defaultPrevented).toBe(true);
    expect(page.editor.linkOpen()).toBe(true);
    await page.key('Escape');
    expect(page.editor.linkOpen()).toBe(false);
  });

  it('redoes with Ctrl+Y and undoes with Ctrl+Z', async () => {
    const page = await setup({ value: '<p>a</p>' });
    await page.input('insertText', 'b');
    await page.key('z', { ctrlKey: true });
    expect(page.value()).toBe('<p>a</p>');
    await page.key('y', { ctrlKey: true });
    expect(page.value()).toBe('<p>ab</p>');
  });

  it('moves from cell to cell with Tab', async () => {
    const page = await setup({
      tables: true,
      value:
        '<table><tbody><tr><td>a</td><td>b</td></tr></tbody></table><p>z</p>',
    });
    page.editor.focus({ cursor: 'start' });
    await page.flush();

    await page.key('Tab');
    await page.input('insertText', '!');

    // Tab selects what the next cell holds, so typing replaces it.
    expect(page.value()).toContain('<td>a</td><td>!</td>');
  });

  it('steps onto an image with the arrow keys and off it again', async () => {
    const page = await setup({
      images: true,
      value: '<p><img src="https://e.co/a.png" alt="x"></p><p></p>',
    });
    page.editor.focus({ cursor: 'start' });
    await page.flush();

    const off = await page.key('ArrowDown');
    const back = await page.key('ArrowLeft');
    const onward = await page.key('ArrowRight');

    expect([off, back, onward].map((e) => e.defaultPrevented)).toEqual([
      true,
      true,
      true,
    ]);
  });

  it('takes the typed variable with Enter before the list is shown', async () => {
    const page = await setup({ variables: VARIABLES, value: '' });
    for (const char of '{{cust') {
      page.surface.dispatchEvent(
        new InputEvent('beforeinput', {
          inputType: 'insertText',
          data: char,
          bubbles: true,
          cancelable: true,
        }),
      );
    }

    await page.key('Enter');

    expect(page.value()).toMatch(/\{\{ ?name ?\}\}/);
  });

  it('walks the variable suggestions with the arrows and dismisses them', async () => {
    const page = await setup({ variables: VARIABLES, value: '' });
    await page.input('insertText', '{');
    await page.input('insertText', '{');
    await page.flush();

    expect((await page.key('ArrowDown')).defaultPrevented).toBe(true);
    expect((await page.key('ArrowUp')).defaultPrevented).toBe(true);
    expect((await page.key('Escape')).defaultPrevented).toBe(true);
    await page.input('insertText', '}');
    await page.input('insertText', '}');
  });

  it('turns a typed token into a variable chip', async () => {
    const page = await setup({ variables: VARIABLES, value: '' });

    for (const char of '{{name}}') await page.input('insertText', char);

    expect(page.value()).toMatch(/\{\{ ?name ?\}\}/);
    expect(page.surface.querySelector('[data-rte-atom]')).not.toBeNull();
  });
});

describe('AndesRichTextEditor native input types', () => {
  it.each([
    ['deleteContentForward'],
    ['deleteWordForward'],
    ['deleteSoftLineForward'],
    ['deleteHardLineForward'],
  ])('%s removes what is ahead of the caret', async (inputType) => {
    const page = await setup({ value: '<p>one two</p>' });
    page.editor.focus({ cursor: 'start' });
    await page.flush();

    await page.input(inputType);

    expect(page.value().length).toBeLessThan('<p>one two</p>'.length);
  });

  it.each([['deleteSoftLineBackward'], ['deleteHardLineBackward']])(
    '%s removes the line behind the caret',
    async (inputType) => {
      const page = await setup({ value: '<p>one two</p>' });

      await page.input(inputType);

      expect(page.value()).not.toContain('one');
    },
  );

  it.each([['deleteByCut'], ['deleteByDrag'], ['deleteContent']])(
    '%s removes the selection',
    async (inputType) => {
      const page = await setup({ value: '<p>gone</p>' });
      page.editor.focus({ cursor: 'all' });
      await page.flush();

      await page.input(inputType);

      expect(page.value()).not.toContain('gone');
    },
  );

  it.each([
    ['formatBold', '<strong>'],
    ['formatItalic', '<em>'],
    ['formatUnderline', '<u>'],
    ['formatStrikeThrough', '<s>'],
  ])('%s formats the selection', async (inputType, tag) => {
    const page = await setup({ value: '<p>word</p>' });
    page.editor.focus({ cursor: 'all' });
    await page.flush();

    await page.input(inputType);

    expect(page.value()).toContain(tag);
  });

  it('takes a spelling replacement', async () => {
    const page = await setup({ value: '<p>teh</p>' });
    page.editor.focus({ cursor: 'all' });
    await page.flush();

    await page.input('insertReplacementText', 'the');

    expect(page.value()).toBe('<p>the</p>');
  });

  it('keeps what an input method composed in place', async () => {
    const page = await setup({ value: '<p>ab</p>' });
    page.surface.dispatchEvent(new CompositionEvent('compositionstart'));
    const walker = document.createTreeWalker(
      page.surface,
      NodeFilter.SHOW_TEXT,
    );
    const node = must(walker.nextNode());
    node.textContent = 'abこん';
    must(document.getSelection()).collapse(node, 4);

    page.surface.dispatchEvent(new CompositionEvent('compositionend'));
    await page.flush();

    expect(page.value()).toBe('<p>abこん</p>');
  });
});

describe('AndesRichTextEditor paste and drop', () => {
  it('turns a tab-separated paste into a table', async () => {
    const page = await setup({ tables: true, value: '' });

    await page.paste({ 'text/plain': 'a\tb\nc\td' });

    expect(page.value()).toContain('<table');
  });

  it('uploads a pasted image file', async () => {
    const page = await setup({
      images: true,
      uploadHandler: () => Promise.resolve('https://e.co/up.png'),
    });

    await page.paste({}, [new File(['x'], 'a.png', { type: 'image/png' })]);
    await page.flush();

    expect(page.value()).toContain('https://e.co/up.png');
  });

  it('rejects an image of the wrong type or too large, with the reason', async () => {
    const page = await setup({ images: true, imageMaxSize: 2 });
    const said: string[] = [];
    page.editor.imageError.subscribe((text) => said.push(text));

    page.editor.insertImageFiles([
      new File(['x'], 'a.txt', { type: 'text/plain' }),
      new File(['xxxxxx'], 'big.png', { type: 'image/png' }),
    ]);
    await page.flush();

    expect(said).toHaveLength(2);
    expect(said[0]).toContain('a.txt');
    expect(said[1]).toContain('big.png');
  });

  it('refuses an unsafe address from an upload', async () => {
    const page = await setup({
      images: true,
      uploadHandler: () => Promise.resolve('javascript:alert(1)'),
    });
    const said: string[] = [];
    page.editor.imageError.subscribe((text) => said.push(text));

    page.editor.insertImageFiles([
      new File(['x'], 'a.png', { type: 'image/png' }),
    ]);
    await page.flush();

    expect(said).toHaveLength(1);
    expect(page.value()).toBe('');
  });

  it('refuses a file too large to embed without an upload handler', async () => {
    const page = await setup({ images: true, dataUrlMaxSize: 1 });
    const said: string[] = [];
    page.editor.imageError.subscribe((text) => said.push(text));

    page.editor.insertImageFiles([
      new File(['xxxx'], 'a.png', { type: 'image/png' }),
    ]);
    await page.flush();

    expect(said[0]).toContain('a.png');
  });

  it('accepts a drag over and a drop of text', async () => {
    const page = await setup({ value: '<p>a</p>' });

    const over = await page.drag('dragover');
    await page.drag('drop', { 'text/plain': 'zz' });

    expect(over.defaultPrevented).toBe(true);
    expect(page.value()).toContain('zz');
  });

  it('does not start dragging the selected text', async () => {
    const page = await setup({ value: '<p>a</p>' });
    const event = await page.drag('dragstart');

    expect(event.defaultPrevented).toBe(true);
  });
});

describe('AndesRichTextEditor outputs', () => {
  const data = { name: 'Ana' };

  it('writes inline styles, an email and plain text, merged with data', async () => {
    const page = await setup({
      variables: VARIABLES,
      mode: 'email',
      brand: BRAND,
      value: '<p>Hi {{name}}</p>',
      header: '<p>Head {{name}}</p>',
      footer: '<p>Foot</p>',
      emailSubject: 'Hello {{name}}',
      emailPreheader: 'Pre {{name}}',
    });

    expect(page.editor.getHtml({ inlineStyles: true })).toContain('style=');
    const email = page.editor.getHtml({ emailSafe: true, data });
    expect(email).toContain('Ana');
    expect(email).toContain('<!DOCTYPE html>');
    expect(page.editor.getHtml({ emailSafe: true })).toContain('{{');
    expect(page.editor.renderHtml(data)).toContain('Ana');
    expect(page.editor.getPlainText(data)).toContain('Hi Ana');
    expect(page.editor.getPlainText()).toMatch(/\{\{ ?name ?\}\}/);
    expect(page.editor.getMarkdown()).toContain('Hi');
    expect(page.editor.getJson()).toContain('paragraph');
    expect(page.editor.getText()).toContain('Hi');
    expect(page.editor.channelMessage()).toBeUndefined();
  });

  it('builds the print page with its header, footer and first page', async () => {
    const page = await setup({
      variables: VARIABLES,
      mode: 'document',
      value: '<p>{{name}}</p>',
      header: '<p>Page {{ system.page }} of {{ system.pages }}</p>',
      footer: '<p>{{name}}</p>',
      differentFirstPage: true,
      firstPageHeader: '<p>Cover</p>',
    });
    const frame = () =>
      (page.fixture.nativeElement as HTMLElement).querySelector('iframe');

    page.editor.print(data);
    await page.flush();

    expect(frame()?.srcdoc).toContain('Ana');
    expect(frame()?.srcdoc).toContain('@top-center');
    page.editor.print();
    await page.flush();
    expect(frame()?.srcdoc).toContain('@page :first');
  });

  it('writes a channel message for the application to send', async () => {
    const page = await setup({
      channel: 'sms',
      value: '<p>Hi {{name}}</p>',
      variables: VARIABLES,
    });

    expect(JSON.stringify(page.editor.channelMessage(data))).toContain(
      'Hi Ana',
    );
  });

  it('asks the converter for a file, naming it after the heading', async () => {
    const requests: { fileName: string }[] = [];
    const page = await setup({
      value: '<h1>Report</h1><p>{{name}}</p>',
      variables: VARIABLES,
      previewData: data,
      watermark: ['Draft', ' '],
      page: { header: 'p {page} of {pages}', footer: 'f' },
      mode: 'document',
      converters: {
        docx: (request: { fileName: string }) => {
          requests.push(request);
          return Promise.resolve('https://e.co/x.docx');
        },
      },
    });

    page.editor.run({ type: 'download', format: 'docx' });
    await page.flush();

    expect(requests[0]?.fileName).toBe('Report.docx');
    page.editor.download('pdf');
    expect(requests).toHaveLength(1);
  });
});

describe('AndesRichTextEditor versions and search', () => {
  const version = {
    id: '1',
    date: new Date(0),
    author: 'a',
    content: '<p>old text</p>',
  };

  it('asks to save the current text and restores an older one', async () => {
    const page = await setup({ value: '<p>new</p>', versions: [version] });
    const saved: unknown[] = [];
    page.editor.versionSave.subscribe((save) => saved.push(save));

    page.editor.run({ type: 'versions' });
    page.editor.saveVersion('  ');
    page.editor.restoreVersion(version);
    await page.flush();

    expect(saved).toEqual([{ name: undefined, content: '<p>new</p>' }]);
    expect(page.editor.versionText(version)).toBe('old text');
    expect(page.value()).toBe('<p>old text</p>');
  });

  it('opens the search with Ctrl+F and leaves it with Escape', async () => {
    const page = await setup({ value: '<p>aaa</p>' });

    await page.key('f', { ctrlKey: true });
    expect(
      (page.fixture.nativeElement as HTMLElement).querySelector(
        'andes-rich-text-find-bar',
      ),
    ).not.toBeNull();
    page.editor.run({ type: 'find' });
    page.editor.replaceCurrent();
    page.editor.replaceAll();
    await page.key('Escape');

    expect(
      (page.fixture.nativeElement as HTMLElement).querySelector(
        'andes-rich-text-find-bar',
      ),
    ).toBeNull();
    expect(page.value()).toBe('<p>aaa</p>');
  });
});

describe('AndesRichTextEditor focus', () => {
  it('takes the focus when asked to on arrival, and gives it back', async () => {
    const page = await setup({ autoFocus: true, value: '<p>a</p>' });

    expect(document.activeElement).toBe(page.surface);
    page.editor.blur();
    expect(document.activeElement).not.toBe(page.surface);
  });

  it('starts the email header and footer from the brand', async () => {
    const page = await setup({ mode: 'email', brand: BRAND });

    expect(page.editor.header()).toContain('Acme');
    expect(page.editor.footer()).toContain('Acme footer line');
  });

  it('cuts the document down when the policy narrows', async () => {
    const page = await setup({ value: '<p><strong>b</strong></p>' });

    page.set('marks', []);
    await page.flush();

    expect(page.surface.querySelector('strong')).toBeNull();
  });
});
