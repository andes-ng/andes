import { must } from '../../testing/must';
import {
  andesParseMarkdown,
  andesParseMarkdownInline,
  andesSlugifyMarkdown,
} from './markdown-parser';
import type { AndesMarkdownBlock, AndesMarkdownInline } from './markdown-types';

/** Renders a node list as compact text, so a spec reads the structure at a glance. */
function show(nodes: readonly AndesMarkdownInline[]): string {
  return nodes
    .map((node) => {
      switch (node.type) {
        case 'text':
          return node.value;
        case 'code':
          return `<code:${node.value}>`;
        case 'em':
        case 'strong':
        case 'del':
          return `<${node.type}:${show(node.children)}>`;
        case 'link':
          return `<a ${node.href}:${show(node.children)}>`;
        case 'image':
          return `<img ${node.src} "${node.alt}">`;
        case 'citation':
          return `<cite ${node.id}>`;
        case 'footnote':
          return `<note ${node.id}>`;
        case 'math':
          return `<math:${node.value}>`;
        case 'break':
          return '<br>';
        case 'softbreak':
          return '~';
      }
    })
    .join('');
}

const inline = (source: string, options = {}) =>
  show(andesParseMarkdownInline(source, options));

const blocks = (source: string, options = {}) =>
  andesParseMarkdown(source, options).blocks;

function types(list: readonly AndesMarkdownBlock[]): string[] {
  return list.map((block) => block.type);
}

describe('andesParseMarkdown: blocks', () => {
  it('reads ATX and setext headings with unique ids', () => {
    const list = blocks('# One\n\n## Two\n\nThree\n=====\n\n# One\n');

    expect(list.map((b) => b.type === 'heading' && [b.level, b.id])).toEqual([
      [1, 'one'],
      [2, 'two'],
      [1, 'three'],
      [1, 'one-1'],
    ]);
  });

  it('needs a space after the hashes and ignores a closing sequence', () => {
    expect(types(blocks('#hashtag'))).toEqual(['paragraph']);
    const heading = must(blocks('## Title ##')[0], 'heading');

    expect(heading.type === 'heading' && heading.text).toBe('Title');
  });

  it('slugifies unicode text and falls back to "section"', () => {
    expect(andesSlugifyMarkdown('Héllo, Wörld! 日本語')).toBe(
      'héllo-wörld-日本語',
    );
    const heading = must(blocks('# !!!')[0], 'heading');

    expect(heading.type === 'heading' && heading.id).toBe('section');
  });

  it('joins the lines of a paragraph and splits paragraphs at a blank line', () => {
    const list = blocks('one\ntwo\n\nthree');

    expect(list).toHaveLength(2);
    const head = must(list[0]);

    expect(head.type === 'paragraph' && show(head.children)).toBe('one~two');
  });

  it('reads fenced code with its language, a longer closing fence and an open fence', () => {
    const found = blocks(
      '```TypeScript title\nconst a = 1;\n```\n\n~~~~\nrest\n~~~\nnot closed',
    );
    const closed = must(found[0], 'closed');
    const open = must(found[1], 'open');

    expect(closed).toMatchObject({
      type: 'code',
      language: 'typescript',
      value: 'const a = 1;',
      closed: true,
    });
    expect(open).toMatchObject({ type: 'code', closed: false });
    expect(open.type === 'code' && open.value).toBe('rest\n~~~\nnot closed');
  });

  it('keeps markup inside code untouched', () => {
    const code = must(blocks('```\n**not bold** <b>x</b>\n```')[0], 'code');

    expect(code.type === 'code' && code.value).toBe('**not bold** <b>x</b>');
  });

  it('reads indented code', () => {
    const code = must(blocks('    a\n\n    b')[0], 'code');

    expect(code).toMatchObject({ type: 'code', value: 'a\n\nb' });
  });

  it('reads block quotes, with lazy continuation and nesting', () => {
    const quote = must(blocks('> one\ntwo\n>\n> > deep')[0], 'quote');

    expect(quote.type).toBe('blockquote');
    const inner = quote.type === 'blockquote' ? quote.children : [];

    expect(types(inner)).toEqual(['paragraph', 'blockquote']);
    const head = must(inner[0]);

    expect(head.type === 'paragraph' && show(head.children)).toBe('one~two');
  });

  it('reads thematic breaks', () => {
    expect(types(blocks('---\n***\n_ _ _'))).toEqual(['hr', 'hr', 'hr']);
  });

  it('reads tight and loose bullet and ordered lists', () => {
    const found = blocks(
      '- a\n- b\n\ntext\n\n- a\n\n- b\n\ntext\n\n3. x\n4. y',
    ).filter((block) => block.type === 'list');
    const tight = must(found[0], 'tight');
    const loose = must(found[1], 'loose');
    const ordered = must(found[2], 'ordered');

    expect(tight).toMatchObject({ type: 'list', ordered: false, tight: true });
    expect(loose).toMatchObject({ type: 'list', tight: false });
    expect(ordered).toMatchObject({
      type: 'list',
      ordered: true,
      start: 3,
      tight: true,
    });
  });

  it('reads nested lists and item continuation', () => {
    const list = must(blocks('- a\n  - b\n  - c\n- d\n\n  more')[0], 'list');

    expect(list.type).toBe('list');
    if (list.type !== 'list') {
      return;
    }
    expect(list.items).toHaveLength(2);
    expect(types(must(list.items[0]).children)).toEqual(['paragraph', 'list']);
    expect(types(must(list.items[1]).children)).toEqual([
      'paragraph',
      'paragraph',
    ]);
    expect(list.tight).toBe(false);
  });

  it('starts a new list when the bullet changes', () => {
    expect(types(blocks('- a\n+ b'))).toEqual(['list', 'list']);
  });

  it('interrupts a paragraph with a bullet but not with a number other than 1', () => {
    expect(types(blocks('text\n- item'))).toEqual(['paragraph', 'list']);
    expect(types(blocks('text\n2. item'))).toEqual(['paragraph']);
  });

  it('reads task lists', () => {
    const list = must(
      blocks('- [ ] todo\n- [x] done\n- [X] done too\n- [x]no space')[0],
      'list',
    );

    if (list.type !== 'list') {
      throw new Error('not a list');
    }
    expect(list.items.map((item) => item.checked)).toEqual([
      false,
      true,
      true,
      null,
    ]);
    expect(must(list.items[0]).text).toBe('todo');
  });

  it('reads GFM tables with alignment, escaped pipes and padded rows', () => {
    const table = must(
      blocks(
        '| A | B | C |\n|:--|:-:|--:|\n| 1 | 2 \\| 3 | 4 |\n| 5 |\n| 6 | 7 | 8 | 9 |',
      )[0],
      'table',
    );

    if (table.type !== 'table') {
      throw new Error('not a table');
    }
    expect(table.align).toEqual(['left', 'center', 'right']);
    expect(table.header.map(show)).toEqual(['A', 'B', 'C']);
    expect(table.rows.map((row) => row.map(show))).toEqual([
      ['1', '2 | 3', '4'],
      ['5', '', ''],
      ['6', '7', '8'],
    ]);
  });

  it('does not read a table without a matching delimiter row', () => {
    expect(types(blocks('a | b\n---'))).toEqual(['heading']);
    expect(types(blocks('a | b\n| - | - |\n'))).toEqual(['table']);
    expect(types(blocks('a | b | c\n--|--'))).toEqual(['paragraph']);
  });

  it('normalises line endings and null characters', () => {
    const paragraph = must(blocks('a\r\nb\rc\u0000')[0], 'paragraph');

    expect(paragraph.type === 'paragraph' && show(paragraph.children)).toBe(
      'a~b~c\ufffd',
    );
  });

  it('gives every block its line range', () => {
    const list = blocks('# A\n\ntext\nmore\n\n---');

    expect(list.map((b) => [b.line, b.lineEnd])).toEqual([
      [0, 1],
      [2, 4],
      [5, 6],
    ]);
  });
});

describe('andesParseMarkdown: inline', () => {
  it('reads emphasis, strong, nesting and strikethrough', () => {
    expect(inline('*a* **b** ***c*** _d_ __e__ ~~f~~ ~g~')).toBe(
      '<em:a> <strong:b> <em:<strong:c>> <em:d> <strong:e> <del:f> <del:g>',
    );
  });

  it('leaves intraword underscores and unpaired markers alone', () => {
    expect(inline('snake_case_name and 2 * 3 * 4')).toBe(
      'snake_case_name and 2 * 3 * 4',
    );
    expect(inline('a **b')).toBe('a **b');
  });

  it('reads code spans and does not read markup inside them', () => {
    expect(inline('`a *b*` and ``x ` y``')).toBe(
      '<code:a *b*> and <code:x ` y>',
    );
    expect(inline('a ` b')).toBe('a ` b');
  });

  it('reads backslash escapes and character references', () => {
    expect(inline('\\*no\\* &amp; &lt;b&gt; &#65; &#x42; &bogus;')).toBe(
      '*no* & <b> A B &bogus;',
    );
  });

  it('reads hard and soft breaks', () => {
    expect(inline('a  \nb\\\nc\nd')).toBe('a<br>b<br>c~d');
  });

  it('reads links with titles, angle destinations and balanced parentheses', () => {
    expect(
      inline(
        '[a](https://x.test "T") [b](<https://y.test/a b>) [c](https://z.test/a_(b))',
      ),
    ).toBe(
      '<a https://x.test:a> <a https://y.test/a b:b> <a https://z.test/a_(b):c>',
    );
    expect(
      andesParseMarkdownInline('[a](https://x.test "T")')[0],
    ).toMatchObject({
      title: 'T',
    });
  });

  it('reads emphasis and code inside a link label, but no link inside a link', () => {
    expect(inline('[**a** `b`](/x)')).toBe('<a /x:<strong:a> <code:b>>');
    expect(inline('[a [b](/y)](/x)')).toBe('<a /x:a [b](/y)>');
  });

  it('reads images and keeps the alt as plain text', () => {
    expect(inline('![a *b*](https://x.test/i.png)')).toBe(
      '<img https://x.test/i.png "a b">',
    );
  });

  it('reads angle autolinks and bare GFM autolinks', () => {
    expect(inline('<https://x.test> <me@x.test>')).toBe(
      '<a https://x.test:https://x.test> <a mailto:me@x.test:me@x.test>',
    );
    expect(
      inline('see https://x.test/a?b=1, (www.x.test/p). Mail me@x.test.'),
    ).toBe(
      'see <a https://x.test/a?b=1:https://x.test/a?b=1>, (<a http://www.x.test/p:www.x.test/p>). Mail <a mailto:me@x.test:me@x.test>.',
    );
    expect(inline('http://x.test/a_(b))')).toBe(
      '<a http://x.test/a_(b):http://x.test/a_(b)>)',
    );
  });

  it('can turn autolinks off, and never links inside code or link labels', () => {
    expect(inline('https://x.test', { autolink: false })).toBe(
      'https://x.test',
    );
    expect(inline('`https://x.test`')).toBe('<code:https://x.test>');
    expect(inline('[https://x.test](/y)')).toBe('<a /y:https://x.test>');
  });

  it('reads citations for known ids only', () => {
    const options = { citations: ['1', 'wiki'] };

    expect(inline('a [1] b [wiki] c [2] d 【wiki】', options)).toBe(
      'a <cite 1> b <cite wiki> c [2] d <cite wiki>',
    );
    expect(inline('[1](/x)', options)).toBe('<a /x:1>');
  });
});

describe('andesParseMarkdown: nothing unsafe comes out', () => {
  const hrefs = (source: string) =>
    JSON.stringify(andesParseMarkdownInline(source, { autolink: true }));

  it.each([
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    'java\tscript:alert(1)',
    'java\nscript:alert(1)',
    '&#106;avascript:alert(1)',
    '&#x6A;avascript:alert(1)',
    ' javascript:alert(1)',
    'jav&Tab;ascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:msgbox(1)',
    'file:///etc/passwd',
    '/\\evil.test',
    '​javascript:alert(1)',
  ])('refuses the link destination %j', (destination) => {
    const out = hrefs(
      `[click](<${destination}>) and [x](${destination.replace(/[ \n\t]/g, '')})`,
    );

    expect(out).not.toContain('"type":"link"');
    expect(out).not.toContain('"type":"image"');
  });

  it('refuses data: and non-web images and keeps the alt text', () => {
    expect(inline('![pic](data:image/png;base64,AAAA)')).toBe('pic');
    expect(inline('![pic](javascript:alert(1))')).toBe('pic');
    expect(inline('![pic](mailto:a@b.test)')).toBe('pic');
    expect(inline('![pic](/local.png)')).toBe('<img /local.png "pic">');
  });

  it('refuses a dangerous angle autolink and keeps its text as text', () => {
    expect(inline('<javascript:alert(1)>')).toBe('<javascript:alert(1)>');
  });

  it('treats raw HTML as text', () => {
    const paragraph = must(
      blocks(
        '<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\n<b>bold</b>',
      )[0],
      'paragraph',
    );
    const all = blocks(
      '<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\n<b>bold</b>',
    );

    expect(paragraph.type).toBe('paragraph');
    expect(all.map((b) => b.type === 'paragraph' && show(b.children))).toEqual([
      '<script>alert(1)</script>',
      '<img src=x onerror=alert(1)>',
      '<b>bold</b>',
    ]);
    expect(JSON.stringify(all)).not.toContain('"html"');
  });

  it('decodes entities to text, never to markup', () => {
    expect(inline('&lt;script&gt;alert(1)&lt;/script&gt;')).toBe(
      '<script>alert(1)</script>',
    );
  });

  it('survives deeply nested containers and emphasis without overflowing', () => {
    const quotes = `${'> '.repeat(5000)}x`;
    const lists = Array.from(
      { length: 3000 },
      (_, i) => `${' '.repeat(i * 2)}- x`,
    ).join('\n');
    const brackets = `${'['.repeat(5000)}x${']'.repeat(5000)}(/y)`;
    const stars = `${'*a '.repeat(5000)}`;

    for (const source of [quotes, lists, brackets, stars]) {
      expect(() => andesParseMarkdown(source)).not.toThrow();
    }
  });

  it('stays fast on pathological input', () => {
    const inputs = [
      '`'.repeat(1) + 'a '.repeat(20000),
      '[a '.repeat(20000),
      '![a '.repeat(20000),
      `${'a'.repeat(50000)}@`,
      ' '.repeat(50000) + 'x',
      `${'a '.repeat(25000)}\n${'| a '.repeat(2000)}`,
      '_a '.repeat(20000),
      `${'`'.repeat(1000)} ${'``'.repeat(1000)}`,
    ];
    const started = performance.now();
    for (const source of inputs) {
      andesParseMarkdown(source);
    }

    expect(performance.now() - started).toBeLessThan(4000);
  });

  it('stays linear on long runs of spaces after a list marker and of newlines', () => {
    const run = ' '.repeat(50000);
    const started = performance.now();

    andesParseMarkdown(`-${run}\u2028`);
    andesParseMarkdown(`1.${run}\u2028`);
    andesParseMarkdownInline(`${'\n'.repeat(50000)}x`);

    expect(performance.now() - started).toBeLessThan(600);
  });
});

describe('andesParseMarkdown: streaming and incremental parsing', () => {
  it('keeps the closed blocks of a longer text, object for object', () => {
    const first = andesParseMarkdown(
      '# Title\n\nfirst paragraph\n\nsecond par',
    );
    const second = andesParseMarkdown(
      '# Title\n\nfirst paragraph\n\nsecond paragraph is longer\n\nthird',
      {},
      first,
    );

    expect(second.blocks[0]).toBe(first.blocks[0]);
    expect(second.blocks[1]).toBe(first.blocks[1]);
    expect(second.blocks[2]).not.toBe(first.blocks[2]);
    expect(second.blocks).toHaveLength(4);
  });

  it('gives the same tree as parsing the whole text at once', () => {
    const text =
      '# A\n\ntext **bold**\n\n- a\n- b\n\n```js\ncode\n```\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n# A\n';
    let document = andesParseMarkdown('');
    let accumulated = '';
    for (const chunk of text.match(/[\s\S]{1,7}/g) ?? []) {
      accumulated += chunk;
      document = andesParseMarkdown(accumulated, {}, document);
    }

    expect(document.blocks).toEqual(andesParseMarkdown(text).blocks);
  });

  it('keeps heading ids unique across the kept and the new blocks', () => {
    const first = andesParseMarkdown('# Same\n\ntext\n\n# Same');
    const second = andesParseMarkdown(
      '# Same\n\ntext\n\n# Same\n\nmore\n\n# Same',
      {},
      first,
    );

    expect(
      second.blocks.flatMap((b) => (b.type === 'heading' ? [b.id] : [])),
    ).toEqual(['same', 'same-1', 'same-2']);
  });

  it('does not reuse blocks when the options changed or the text was replaced', () => {
    const first = andesParseMarkdown('a\n\nb');

    expect(
      andesParseMarkdown('a\n\nb\n\nc', { autolink: false }, first).blocks[0],
    ).not.toBe(first.blocks[0]);
    expect(andesParseMarkdown('x\n\nb', {}, first).blocks[0]).not.toBe(
      first.blocks[0],
    );
  });

  it('closes markup still open at the end of a stream, and only there', () => {
    const streaming = { streaming: true };

    expect(inline('a **bold te', streaming)).toBe('a <strong:bold te>');
    expect(inline('a *it', streaming)).toBe('a <em:it>');
    expect(inline('a ~~gone', streaming)).toBe('a <del:gone>');
    expect(inline('use `code', streaming)).toBe('use <code:code>');
    expect(inline('see [the doc](https://x.te', streaming)).toBe('see the doc');
    expect(inline('see ![alt](https://x.te', streaming)).toBe('see ');
    expect(inline('a **bold te')).toBe('a **bold te');
    expect(inline('use `code')).toBe('use `code');
    expect(inline('see [the doc](https://x.te', { autolink: false })).toBe(
      'see [the doc](https://x.te',
    );
  });

  it('completes only the last block of a streaming document', () => {
    const found = blocks('a **one\n\nb **two', { streaming: true });
    const first = must(found[0], 'first');
    const last = must(found[1], 'last');

    expect(first.type === 'paragraph' && show(first.children)).toBe('a **one');
    expect(last.type === 'paragraph' && show(last.children)).toBe(
      'b <strong:two>',
    );
  });
});
