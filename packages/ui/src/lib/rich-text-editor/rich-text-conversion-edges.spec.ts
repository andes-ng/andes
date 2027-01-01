import { must } from '../../testing/must';
import { andesRichTextFromHtml, andesRichTextToHtml } from './rich-text-html';
import {
  andesRichTextFromMarkdown,
  andesRichTextToMarkdown,
} from './rich-text-markdown';
import { makeBlock, makeRun, type AndesRichTextBlock } from './rich-text-model';

const md = (source: string) => andesRichTextFromMarkdown(source);
const html = (source: string) => andesRichTextFromHtml(source);
const text = (block: AndesRichTextBlock | undefined) =>
  (block?.runs ?? []).map((run) => run.text).join('');
const types = (blocks: readonly AndesRichTextBlock[]) =>
  blocks.map((block) => block.type);
const again = (blocks: readonly AndesRichTextBlock[]) =>
  andesRichTextFromHtml(andesRichTextToHtml(blocks));

describe('Markdown that only looks like formatting', () => {
  it.each([
    ['1\\. not a list', '1. not a list'],
    ['a \\* b', 'a * b'],
    ['a `code with ` tick', 'a code with  tick'],
    ['a ** b', 'a ** b'],
    ['snake_case_name', 'snake_case_name'],
    ['[no link]', '[no link]'],
    ['[no link](', '[no link]('],
    ['![broken](', '![broken]('],
    ['#hashtag', '#hashtag'],
    ['####### seven', '####### seven'],
    ['``', '``'],
  ])('keeps %s as text', (source, expected) => {
    const blocks = md(source);

    expect(types(blocks)).toEqual(['paragraph']);
    expect(text(blocks[0])).toBe(expected);
  });

  it('reads a code span that holds backticks and drops its padding', () => {
    const runs = md('`` a`b ``')[0]?.runs ?? [];

    expect(runs.map((run) => [run.text, run.marks])).toEqual([
      ['a`b', ['code']],
    ]);
  });

  it('reads a link in angle brackets and drops its title', () => {
    const run = md('[x](<https://example.com/a> "T")')[0]?.runs[0];

    expect(run?.href).toBe('https://example.com/a');
  });

  it('reads a fenced block with tildes, indented, left open', () => {
    const blocks = md('  ~~~~js extra\n  let a\n~~~\n');

    expect(types(blocks)).toEqual(['code']);
    expect(blocks[0]?.language).toBe('js');
    expect(text(blocks[0])).toContain('let a');
  });

  it('continues a list item on its own line', () => {
    const blocks = md('- first\n  more\n- second');

    expect(types(blocks)).toEqual(['list-item', 'list-item']);
    expect(text(blocks[0])).toContain('more');
  });

  it('keeps a line ending in two spaces as a break', () => {
    expect(text(md('one  \ntwo')[0])).toBe('one\ntwo');
  });
});

describe('Markdown images', () => {
  it('reads a caption and a link around the image', () => {
    const image = md(
      '[![A](https://e.co/a%28b%29.png "Cap \\"x\\"")](https://e.co)',
    )[0]?.image;

    expect(image).toMatchObject({
      alt: 'A',
      caption: 'Cap "x"',
      href: 'https://e.co',
    });
  });

  it.each([
    '![a](javascript:x)',
    '![a](https://e.co/a.png) trailing',
    '[![a](https://e.co/a.png)] nope',
  ])('leaves %s as a paragraph', (source) => {
    expect(types(md(source))).not.toContain('image');
  });
});

describe('Markdown tables and markers', () => {
  it('reads alignment, escaped pipes, breaks and a repeated row', () => {
    const blocks = md(
      '| a | b |\n| :---: | ---: |\n{{#each items as item}}\n| x \\| y | z<br>w |\n{{/each}}',
    );

    expect(blocks.map((b) => b.align)).toEqual([
      'center',
      'right',
      'center',
      'right',
    ]);
    expect(blocks[2]?.cell?.each).toBe('items as item');
    expect(text(blocks[2])).toBe('x | y');
    expect(text(blocks[3])).toBe('z\nw');
  });

  it('writes a table with alignment, breaks and no header row', () => {
    const out = andesRichTextToMarkdown(
      md('|  |  |\n| :---: | ---: |\n| a<br>b |  |'),
    );

    expect(out).toContain('| :---: | ---: |');
    expect(out).toContain('a<br>b');
  });

  it('writes blocks Markdown has no form for and drops spacers', () => {
    const out = andesRichTextToMarkdown([
      makeBlock('page-break'),
      makeBlock('toc'),
      makeBlock('spacer', [], { height: 8 }),
      makeBlock('signature', [], {
        signature: { name: 'Ana', role: 'Lead', date: '1 May' },
      }),
      makeBlock('social', [], {
        social: [
          { label: 'A', href: 'https://a.co' },
          { label: 'B', href: 'https://b.co' },
        ],
      }),
      makeBlock('button', [], {
        button: { label: 'Go', href: 'https://go.co' },
      }),
    ]);

    expect(out).toContain('<!-- pagebreak -->');
    expect(out).toContain('<!-- toc -->');
    expect(out).toContain('**Ana**\\\nLead\\\n1 May');
    expect(out).toContain('[A](https://a.co) · [B](https://b.co)');
    expect(out).toContain('[Go](https://go.co)');
    expect(md(out).map((b) => b.type)).toContain('toc');
  });

  it('numbers ordered items per level and keeps marked links together', () => {
    const out = andesRichTextToMarkdown([
      makeBlock('list-item', [makeRun('one')], { list: 'ordered' }),
      makeBlock('list-item', [makeRun('inside')], {
        list: 'ordered',
        depth: 1,
      }),
      makeBlock('list-item', [makeRun('two')], { list: 'ordered' }),
      makeBlock('list-item', [makeRun('done')], {
        list: 'task',
        checked: true,
      }),
      makeBlock('paragraph', [
        makeRun(' linked ', ['bold'], 'https://e.co'),
        makeRun('`x`', ['code']),
        makeRun('  spaced', ['italic']),
      ]),
    ]);

    expect(out).toContain('1. one');
    expect(out).toContain('    1. inside');
    expect(out).toContain('2. two');
    expect(out).toContain('- [x] done');
    expect(out).toContain('](https://e.co)');
    expect(out).toContain('`` `x` ``');
  });
});

describe('HTML from elsewhere', () => {
  it('reads inline styles as marks', () => {
    const runs =
      html(
        '<p><span style="font-style:oblique;text-decoration:underline line-through">a</span></p>',
      )[0]?.runs ?? [];

    expect(must(runs[0]).marks).toEqual(
      expect.arrayContaining(['italic', 'underline', 'strike']),
    );
  });

  it('reads a background colour as a highlight', () => {
    const run = html('<p><span style="background:#ff0">a</span></p>')[0]
      ?.runs[0];

    expect(run?.highlight).toBeTruthy();
  });

  it('reads a checkbox list as tasks', () => {
    const blocks = html(
      '<ul class="contains-task-list"><li class="task-list-item"><input type="checkbox" checked>done</li><li class="task-list-item">todo</li></ul><li>loose</li>',
    );

    expect(blocks.slice(0, 2).map((b) => b.list)).toEqual(['task', 'task']);
    expect(blocks[0]?.checked).toBe(true);
  });

  it('reads social links, a button and a signature and writes them back', () => {
    const source =
      '<p data-social><a href="https://a.co">A</a><a href="javascript:x">B</a></p>' +
      '<div data-button><a href="https://go.co" style="background-color:#000;color:#fff">Go</a></div>' +
      '<div data-signature data-name="Ana" data-line="none" data-align="right"></div>';
    const blocks = again(html(source));

    expect(types(blocks)).toEqual(['social', 'button', 'signature']);
    expect(blocks[0]?.social).toEqual([{ label: 'A', href: 'https://a.co' }]);
    expect(blocks[1]?.button).toMatchObject({ href: 'https://go.co' });
    expect(blocks[2]?.signature).toMatchObject({
      line: 'none',
      align: 'right',
    });
  });

  it('reads a columns row with its widths, gap and border', () => {
    const blocks = html(
      '<div data-columns="2" data-widths="30,70" data-gap="8" data-valign="middle" data-border><div data-column></div><div data-column><p>b</p></div></div>',
    );

    expect(blocks[0]?.region).toMatchObject({
      widths: [30, 70],
      gap: 8,
      valign: 'middle',
      border: true,
    });
    expect(again(blocks)[0]?.region?.widths).toEqual([30, 70]);
  });

  it('walks a columns wrapper with no columns as plain content', () => {
    expect(types(html('<div data-columns="2">just text</div>'))).toEqual([
      'paragraph',
    ]);
  });

  it('keeps table widths, merged cells and block content inside a cell', () => {
    const blocks = html(
      '<table><colgroup><col style="width:30%"><col></colgroup><tbody><tr><td colspan="2"><p>a</p><p>b</p></td></tr><tr><th>c</th><td>d</td></tr></tbody></table>',
    );

    expect(text(blocks[0])).toBe('a\nb');
    expect(blocks[0]?.cell?.colspan).toBe(2);
    expect(andesRichTextToHtml(blocks)).toContain('colspan="2"');
  });

  it('drops a code language that is not a name', () => {
    const blocks = html('<pre><code class="language-a&lt;b">x</code></pre>');

    expect(blocks[0]?.type).toBe('code');
    expect(blocks[0]?.language).toBeUndefined();
  });

  it('reads a template marker written as a paragraph', () => {
    expect(types(html('<p>{{#if vip}}</p><p>x</p><p>{{/if}}</p>'))).toEqual([
      'template',
      'paragraph',
      'template',
    ]);
  });

  it('writes the layout, alignment and colours a block asks for', () => {
    const out = andesRichTextToHtml([
      makeBlock('heading', [makeRun('T')], {
        level: 2,
        align: 'right',
        indent: 1,
        spaceAfter: 4,
      }),
      makeBlock('image', [], {
        image: { src: 'https://e.co/a.png', alt: '', align: 'float-right' },
      }),
      makeBlock('image', [], {
        image: { src: 'javascript:x', alt: '' },
      }),
      makeBlock('button', [], { button: { label: 'Go', href: 'nope:x' } }),
      makeBlock('paragraph', [
        makeRun('h', [], undefined, { highlight: '#ff0', color: '#000' }),
      ]),
    ]);

    expect(out).toContain('<h2 style="text-align:right');
    expect(out).toContain('float:right');
    expect(out).not.toContain('javascript:');
    expect(out).toContain('href="#"');
    expect(out).toContain('background-color:#ff0');
  });
});

describe('HTML without a DOM parser', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('keeps the text, one paragraph per tag boundary, with entities read', () => {
    vi.stubGlobal('DOMParser', undefined);

    const blocks = html('<p>a &amp; b</p><p>c</p>');

    expect(blocks.map((b) => text(b))).toEqual(['a & b', 'c']);
    expect(types(html('<p></p>'))).toEqual(['paragraph']);
  });
});
