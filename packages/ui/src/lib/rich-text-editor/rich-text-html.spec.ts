import { outline, stateOf } from '../../testing/rich-text-kit';
import {
  andesRichTextFromHtml,
  andesRichTextSanitizeHtml,
  andesRichTextToHtml,
} from './rich-text-html';
import { makeBlock, makeRun, paragraph } from './rich-text-model';
import { present } from './present';

const read = (html: string) => ({
  blocks: andesRichTextFromHtml(html),
});
const lines = (html: string) =>
  outline({ ...stateOf(''), blocks: read(html).blocks });

describe('andesRichTextToHtml', () => {
  it('writes an empty document as an empty string', () => {
    expect(andesRichTextToHtml([paragraph()])).toBe('');
  });

  it('writes blocks and marks', () => {
    const html = andesRichTextToHtml(
      stateOf(
        '# Title\n\nSome **bold** *italic* ~~gone~~ `code` <u>under</u>\n\n> quote',
      ).blocks,
    );

    expect(html).toBe(
      '<h1>Title</h1><p>Some <strong>bold</strong> <em>italic</em> <s>gone</s> <code>code</code> <u>under</u></p><blockquote><p>quote</p></blockquote>',
    );
  });

  it('merges consecutive quotes into one blockquote', () => {
    expect(andesRichTextToHtml(stateOf('> a\n>\n> b').blocks)).toBe(
      '<blockquote><p>a</p><p>b</p></blockquote>',
    );
  });

  it('nests lists by depth and keeps the kinds apart', () => {
    const html = andesRichTextToHtml(
      stateOf('- a\n    - b\n    - c\n- d\n\n1. x').blocks,
    );

    expect(html).toBe(
      '<ul><li>a<ul><li>b</li><li>c</li></ul></li><li>d</li></ul><ol><li>x</li></ol>',
    );
  });

  it('marks task lists and their state', () => {
    expect(andesRichTextToHtml(stateOf('- [x] done\n- [ ] todo').blocks)).toBe(
      '<ul data-task-list><li data-checked="true">done</li><li data-checked="false">todo</li></ul>',
    );
  });

  it('writes code with its language, divider and line breaks', () => {
    const blocks = [
      makeBlock('code', [makeRun('a < b')], { language: 'ts' }),
      makeBlock('divider'),
      paragraph('x'),
      makeBlock('paragraph', [makeRun('one\ntwo')]),
    ];

    expect(andesRichTextToHtml(blocks)).toBe(
      '<pre><code class="language-ts">a &lt; b</code></pre><hr><p>x</p><p>one<br>two</p>',
    );
  });

  it('writes links that open in a new tab, or not', () => {
    const blocks = [
      makeBlock('paragraph', [makeRun('go', [], 'https://x.example/?a=1&b=2')]),
    ];

    expect(andesRichTextToHtml(blocks)).toBe(
      '<p><a href="https://x.example/?a=1&amp;b=2" target="_blank" rel="noopener noreferrer">go</a></p>',
    );
    expect(andesRichTextToHtml(blocks, { newTabLinks: false })).toBe(
      '<p><a href="https://x.example/?a=1&amp;b=2">go</a></p>',
    );
  });

  it('escapes text and never writes an unsafe link even if the model holds one', () => {
    const blocks = [
      makeBlock('paragraph', [
        makeRun('<script>alert(1)</script>'),
        makeRun('x', [], 'javascript:alert(1)'),
      ]),
    ];

    expect(andesRichTextToHtml(blocks)).toBe(
      '<p>&lt;script&gt;alert(1)&lt;/script&gt;x</p>',
    );
  });

  it('keeps an empty paragraph between others', () => {
    expect(
      andesRichTextToHtml([paragraph('a'), paragraph(), paragraph('b')]),
    ).toBe('<p>a</p><p></p><p>b</p>');
  });
});

describe('reading HTML', () => {
  it('reads blocks, marks and links', () => {
    const { blocks } = read(
      '<h2>Title</h2><p>a <strong>b</strong> <em>c</em> <a href="https://x.example">d</a></p>',
    );

    expect(blocks.map((b) => b.type)).toEqual(['heading', 'paragraph']);
    expect(present(blocks[0]).level).toBe(2);
    expect(
      present(blocks[1]).runs.map((r) => [r.text, r.marks, r.href]),
    ).toEqual([
      ['a ', [], undefined],
      ['b', ['bold'], undefined],
      [' ', [], undefined],
      ['c', ['italic'], undefined],
      [' ', [], undefined],
      ['d', [], 'https://x.example'],
    ]);
  });

  it('maps deeper headings to level 3 and the other emphasis tags to marks', () => {
    expect(present(read('<h5>x</h5>').blocks[0]).level).toBe(3);
    const runs = present(
      read(
        '<p><b>b</b><i>i</i><u>u</u><s>s</s><del>d</del><strike>k</strike><code>c</code></p>',
      ).blocks[0],
    ).runs;

    expect(runs.map((r) => [r.text, r.marks[0]])).toEqual([
      ['b', 'bold'],
      ['i', 'italic'],
      ['u', 'underline'],
      ['sdk', 'strike'],
      ['c', 'code'],
    ]);
  });

  it('reads styles that word processors use for emphasis', () => {
    const run = present(
      read(
        '<p><span style="font-weight:700">a</span><span style="font-style:italic;text-decoration:underline line-through">b</span></p>',
      ).blocks[0],
    ).runs;

    expect(present(run[0]).marks).toEqual(['bold']);
    expect(present(run[1]).marks).toEqual(['italic', 'underline', 'strike']);
  });

  it('does not make a word processor wrapper bold', () => {
    const { blocks } = read(
      '<b style="font-weight:normal" id="docs-internal-guid-1"><p>text</p></b>',
    );

    expect(present(blocks[0]).runs).toEqual([makeRun('text')]);
  });

  it('reads nested lists, task lists and numbered lists', () => {
    expect(
      lines(
        '<ul><li>a<ul><li>b</li></ul></li><li>c</li></ul><ol><li>x</li></ol>',
      ),
    ).toEqual(['bullet:a', 'bullet@1:b', 'bullet:c', 'ordered:x']);
    expect(
      lines(
        '<ul data-task-list><li data-checked="true">a</li><li data-checked="false">b</li></ul>',
      ),
    ).toEqual(['task+:a', 'task:b']);
    expect(
      lines(
        '<ul class="contains-task-list"><li class="task-list-item"><input type="checkbox" checked> done</li><li><input type="checkbox"> todo</li></ul>',
      ),
    ).toEqual(['task+:done', 'task:todo']);
  });

  it('reads paragraphs inside list items as the item text', () => {
    expect(lines('<ul><li><p>one</p><p>two</p></li></ul>')).toEqual([
      'bullet:one\ntwo',
    ]);
  });

  it('reads quotes, code (with language) and dividers', () => {
    expect(
      lines(
        '<blockquote><p>a</p><p>b</p></blockquote><pre><code class="language-ts">x\ny\n</code></pre><hr>',
      ),
    ).toEqual(['quote:a', 'quote:b', 'code:x\ny', 'divider:']);
    expect(
      present(read('<pre><code class="language-ts">x</code></pre>').blocks[0])
        .language,
    ).toBe('ts');
  });

  it('collapses whitespace and keeps soft line breaks', () => {
    expect(lines('<p>  a   b \n c <br> d  </p>')).toEqual([
      'paragraph:a b c\nd',
    ]);
  });

  it('keeps empty paragraphs but not empty divs', () => {
    expect(lines('<p>a</p><p><br></p><p>b</p><div></div>')).toEqual([
      'paragraph:a',
      'paragraph:',
      'paragraph:b',
    ]);
  });

  it('treats bare text and divs as paragraphs', () => {
    expect(lines('hello<div>world</div>')).toEqual([
      'paragraph:hello',
      'paragraph:world',
    ]);
  });

  it('reads tables as table cells, row by row', () => {
    expect(lines('<table><tr><td>a</td><td>b</td></tr></table>')).toEqual([
      'table-cell:a',
      'table-cell:b',
    ]);
  });

  it('always returns a block', () => {
    expect(read('').blocks).toHaveLength(1);
    expect(read('<script>x</script>').blocks).toHaveLength(1);
  });
});

describe('sanitising HTML', () => {
  const attacks: [string, string][] = [
    ['script tag', '<p>a</p><script>alert(1)</script>'],
    ['script in a paragraph', '<p>a<script>alert(1)</script>b</p>'],
    ['inline handler', '<p onclick="alert(1)" onmouseover="alert(2)">a</p>'],
    ['image onerror', '<img src=x onerror=alert(1)><p>a</p>'],
    ['svg onload', '<svg onload=alert(1)><circle/></svg><p>a</p>'],
    ['iframe', '<iframe src="https://evil.example"></iframe><p>a</p>'],
    ['javascript link', '<p><a href="javascript:alert(1)">a</a></p>'],
    [
      'mixed-case javascript link',
      '<p><a href="JaVaScRiPt:alert(1)">a</a></p>',
    ],
    [
      'entity-hidden javascript link',
      '<p><a href="jav&#x61;script:alert(1)">a</a></p>',
    ],
    [
      'tab-hidden javascript link',
      '<p><a href="java&#9;script:alert(1)">a</a></p>',
    ],
    [
      'data link',
      '<p><a href="data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==">a</a></p>',
    ],
    ['vbscript link', '<p><a href="vbscript:msgbox(1)">a</a></p>'],
    ['style tag', '<style>body{display:none}</style><p>a</p>'],
    ['style attribute', '<p style="background:url(javascript:alert(1))">a</p>'],
    ['object and embed', '<object data="x"></object><embed src="x"><p>a</p>'],
    [
      'form and button',
      '<form action="https://evil.example"><button>go</button><input name=x></form><p>a</p>',
    ],
    [
      'meta refresh',
      '<meta http-equiv="refresh" content="0;url=https://evil.example"><p>a</p>',
    ],
    ['base tag', '<base href="https://evil.example"><p>a</p>'],
    ['template', '<template><script>alert(1)</script></template><p>a</p>'],
    ['math', '<math><mtext><script>alert(1)</script></mtext></math><p>a</p>'],
    [
      'noscript',
      '<noscript><p title="</noscript><img src=x onerror=alert(1)>"></noscript><p>a</p>',
    ],
    [
      'mutation payload',
      '<form><math><mtext></form><form><mglyph><style></math><img src onerror=alert(1)>',
    ],
    ['comment', '<!--<img src=x onerror=alert(1)>--><p>a</p>'],
    ['srcdoc', '<iframe srcdoc="<script>alert(1)</script>"></iframe><p>a</p>'],
    ['nested depth', `${'<div>'.repeat(300)}a${'</div>'.repeat(300)}`],
  ];

  it.each(attacks)('removes the %s', (_name, payload) => {
    const clean = andesRichTextSanitizeHtml(payload);

    expect(clean).not.toMatch(
      /<script|<style|<iframe|<img|<svg|<object|<embed|<form|<input|<button|<meta|<base|<math|javascript:|vbscript:|data:|onerror|onclick|onload|onmouseover|style=|srcdoc/i,
    );
  });

  it('keeps the harmless text of removed wrappers', () => {
    expect(
      andesRichTextSanitizeHtml('<p>a<script>alert(1)</script>b</p>'),
    ).toBe('<p>ab</p>');
    expect(
      andesRichTextSanitizeHtml(
        '<section><span class="x">kept</span></section>',
      ),
    ).toBe('<p>kept</p>');
  });

  it('writes only the documented tags', () => {
    const clean = andesRichTextSanitizeHtml(
      '<div><h1>t</h1><p><strong>b</strong><em>i</em><u>u</u><s>s</s><code>c</code><a href="https://x.example" onclick="x" target="_blank" class="k" id="i">l</a></p><ul><li>a</li></ul><ol><li>b</li></ol><blockquote><p>q</p></blockquote><pre><code>c</code></pre><hr></div>',
    );
    const tags = new Set(
      [...clean.matchAll(/<\/?([a-z0-9]+)/g)].map((m) => m[1]),
    );
    const allowed = new Set([
      'p',
      'h1',
      'h2',
      'h3',
      'blockquote',
      'ul',
      'ol',
      'li',
      'pre',
      'code',
      'hr',
      'br',
      'strong',
      'em',
      'u',
      's',
      'a',
    ]);

    expect([...tags].filter((tag) => !allowed.has(present(tag)))).toEqual([]);
    expect(clean).toContain(
      '<a href="https://x.example" target="_blank" rel="noopener noreferrer">l</a>',
    );
    expect(clean).not.toMatch(/class="k"|id="i"|onclick/);
  });

  it('refuses the control and bidirectional override characters', () => {
    const clean = andesRichTextSanitizeHtml('<p>a\u0000b\u202ec\u0007d</p>');

    expect(clean).toBe('<p>abcd</p>');
  });

  it('is stable: sanitising twice gives the same result', () => {
    const once = andesRichTextSanitizeHtml(
      '<h2>T</h2><p>a <b>b</b> <a href="https://x.example">c</a></p><ul><li>x<ul><li>y</li></ul></li></ul>',
    );

    expect(andesRichTextSanitizeHtml(once)).toBe(once);
  });
});
