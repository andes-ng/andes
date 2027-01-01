import { canHighlight, highlightCode } from './markdown-highlight';

const tokens = (code: string, language: string) =>
  (highlightCode(code, language) ?? [])
    .filter((token) => token.type !== 'plain')
    .map((token) => `${token.type}:${token.text}`);

describe('highlightCode', () => {
  it('reads the parts of a c-like language', () => {
    expect(
      tokens(
        'const n = 0x1F; // note\nlet s = "a\\"b";\n/* block */ return null;',
        'ts',
      ),
    ).toEqual([
      'keyword:const',
      'number:0x1F',
      'comment:// note',
      'keyword:let',
      'string:"a\\"b"',
      'comment:/* block */',
      'keyword:return',
      'literal:null',
    ]);
  });

  it('keeps every character: the tokens join back to the code', () => {
    const code = 'if (a) {\n  b("x");\n}\né中';
    const joined = (highlightCode(code, 'js') ?? [])
      .map((t) => t.text)
      .join('');

    expect(joined).toBe(code);
  });

  it('reads python docstrings, shell variables, json keys, css rules and sql', () => {
    expect(
      tokens('def f():\n    """doc"""\n    return True  # yes', 'python'),
    ).toEqual([
      'keyword:def',
      'string:"""doc"""',
      'keyword:return',
      'literal:True',
      'comment:# yes',
    ]);
    expect(tokens('echo "hi $USER" # c\nexport A=${B}', 'sh')).toEqual([
      'keyword:echo',
      'string:"hi $USER"',
      'comment:# c',
      'keyword:export',
      'attr:${B}',
    ]);
    expect(tokens('{"a": [1, true], "b": null}', 'json')).toEqual([
      'attr:"a"',
      'number:1',
      'literal:true',
      'attr:"b"',
      'literal:null',
    ]);
    expect(
      tokens('@media (min-width: 40rem) { a { color: red; } }', 'css'),
    ).toContain('keyword:@media');
    expect(tokens('select id from t where x = 1', 'SQL')).toEqual([
      'keyword:select',
      'keyword:from',
      'keyword:where',
      'number:1',
    ]);
  });

  it('reads markup and diffs', () => {
    expect(tokens('<a href="x" disabled>t</a><!-- c -->', 'html')).toEqual([
      'tag:a',
      'attr:href',
      'string:"x"',
      'attr:disabled',
      'tag:/a',
      'comment:<!-- c -->',
    ]);
    expect(
      tokens('--- a\n+++ b\n@@ -1 +1 @@\n-old\n+new\n ctx', 'diff'),
    ).toEqual([
      'meta:--- a\n+++ b\n@@ -1 +1 @@\n',
      'removed:-old\n',
      'added:+new\n',
    ]);
  });

  it('knows its languages, case-insensitively, and nothing else', () => {
    expect(canHighlight('TypeScript')).toBe(true);
    expect(canHighlight('klingon')).toBe(false);
    expect(highlightCode('x', 'klingon')).toBeNull();
    expect(highlightCode('x', 'constructor')).toBeNull();
    expect(highlightCode('x', '__proto__')).toBeNull();
    expect(canHighlight('toString')).toBe(false);
  });

  it('stays fast on large and unterminated input', () => {
    const started = performance.now();
    highlightCode(`"${'a'.repeat(200_000)}`, 'js');
    highlightCode('/*'.repeat(50_000), 'js');
    highlightCode('<a '.repeat(30_000), 'html');
    highlightCode('x '.repeat(50_000), 'sql');

    expect(performance.now() - started).toBeLessThan(2500);
  });
});
