import {
  ANDES_RICH_TEXT_FULL_POLICY,
  applyPolicy,
  blockText,
  fixListDepths,
  isDocumentEmpty,
  linkAt,
  linkSpans,
  makeBlock,
  makeRun,
  marksAt,
  insertionHref,
  normalizeRuns,
  paragraph,
  plainText,
  sliceRuns,
  spliceRuns,
  stepCharacter,
  stepWord,
  truncateBlocks,
  mapRuns,
} from './rich-text-model';
import { present } from './present';

const bold = (text: string) => makeRun(text, ['bold']);
const plain = (text: string) => makeRun(text);

describe('runs', () => {
  it('joins neighbours with the same format and drops empty ones', () => {
    expect(
      normalizeRuns([plain('a'), plain(''), plain('b'), bold('c'), bold('d')]),
    ).toEqual([plain('ab'), bold('cd')]);
  });

  it('keeps links apart from plain text and from other links', () => {
    const runs = normalizeRuns([
      makeRun('a', [], 'https://a.example'),
      makeRun('b', [], 'https://a.example'),
      makeRun('c', [], 'https://b.example'),
    ]);

    expect(runs).toHaveLength(2);
    expect(present(runs[0]).text).toBe('ab');
  });

  it('slices, splices and maps by offset', () => {
    const runs = [plain('hello '), bold('world')];

    expect(sliceRuns(runs, 3, 8)).toEqual([plain('lo '), bold('wo')]);
    expect(spliceRuns(runs, 5, 6, [plain('_')])).toEqual([
      plain('hello_'),
      bold('world'),
    ]);
    expect(
      mapRuns(runs, 0, 5, (run) => ({ ...run, marks: ['italic'] })),
    ).toEqual([makeRun('hello', ['italic']), plain(' '), bold('world')]);
  });

  it('reads the marks the next character would carry, preferring the one before', () => {
    const runs = [plain('ab'), bold('cd')];

    expect(marksAt(runs, 2)).toEqual([]);
    expect(marksAt(runs, 3)).toEqual(['bold']);
    expect(marksAt(runs, 0)).toEqual([]);
    expect(marksAt([bold('x')], 0)).toEqual(['bold']);
  });

  it('extends a link only from inside it', () => {
    const runs = [
      plain('a'),
      makeRun('link', [], 'https://x.example'),
      plain('b'),
    ];

    expect(insertionHref(runs, 3)).toBe('https://x.example');
    expect(insertionHref(runs, 1)).toBeUndefined();
    expect(insertionHref(runs, 5)).toBeUndefined();
  });

  it('finds the link around an offset, edges included', () => {
    const runs = [
      plain('a'),
      makeRun('link', [], 'https://x.example'),
      plain('b'),
    ];

    expect(linkSpans(runs)).toEqual([
      { from: 1, to: 5, href: 'https://x.example' },
    ]);
    expect(linkAt(runs, 1)?.href).toBe('https://x.example');
    expect(linkAt(runs, 5)?.href).toBe('https://x.example');
    expect(linkAt(runs, 0)).toBeNull();
    expect(linkAt(runs, 6)).toBeNull();
  });
});

describe('characters', () => {
  it('steps over a whole emoji or accented letter', () => {
    const text = 'a\u{1F468}‍\u{1F469}‍\u{1F467}b';

    expect(stepCharacter(text, 1, 1)).toBe(text.length - 1);
    expect(stepCharacter(text, text.length - 1, -1)).toBe(1);
    expect(stepCharacter('éx', 0, 1)).toBe(2);
  });

  it('stays inside the text', () => {
    expect(stepCharacter('ab', 0, -1)).toBe(0);
    expect(stepCharacter('ab', 2, 1)).toBe(2);
  });

  it('steps by word, over spaces first', () => {
    const text = 'one two, three';

    expect(stepWord(text, 7, -1)).toBe(4);
    expect(stepWord(text, 4, -1)).toBe(0);
    expect(stepWord(text, 0, 1)).toBe(3);
    expect(stepWord(text, 3, 1)).toBe(7);
    expect(stepWord(text, 3, 1)).toBe(7);
    expect(stepWord(text, 7, 1)).toBe(8);
    expect(stepWord(text, 8, 1)).toBe(14);
  });
});

describe('blocks', () => {
  it('builds each type with only the fields it uses', () => {
    expect(makeBlock('heading', [], { level: 2 })).toMatchObject({
      type: 'heading',
      level: 2,
    });
    expect(
      makeBlock('list-item', [], { list: 'task', checked: true, depth: 1 }),
    ).toMatchObject({
      list: 'task',
      checked: true,
      depth: 1,
    });
    expect(
      makeBlock('list-item', [], { list: 'bullet', checked: true }),
    ).not.toHaveProperty('checked');
    expect(makeBlock('divider', [plain('x')]).runs).toEqual([]);
  });

  it('makes code plain text', () => {
    const block = makeBlock('code', [
      bold('a'),
      makeRun('b', [], 'https://x.example'),
    ]);

    expect(block.runs).toEqual([plain('ab')]);
  });

  it('keeps list nesting valid', () => {
    const fixed = fixListDepths([
      makeBlock('list-item', [], { depth: 2 }),
      makeBlock('list-item', [], { depth: 3 }),
      paragraph(),
      makeBlock('list-item', [], { depth: 1 }),
    ]);

    expect(fixed.map((block) => block.depth)).toEqual([0, 1, undefined, 0]);
  });

  it('tells an untouched document from one with content', () => {
    expect(isDocumentEmpty([paragraph()])).toBe(true);
    expect(isDocumentEmpty([paragraph('a')])).toBe(false);
    expect(isDocumentEmpty([makeBlock('divider')])).toBe(false);
    expect(isDocumentEmpty([makeBlock('heading', [], { level: 1 })])).toBe(
      false,
    );
  });

  it('writes the plain text one line per block', () => {
    expect(
      plainText([paragraph('a'), makeBlock('divider'), paragraph('b')]),
    ).toBe('a\n\nb');
  });
});

describe('policy', () => {
  const doc = [
    makeBlock('heading', [bold('Title')], { level: 2 }),
    makeBlock('quote', [makeRun('q', ['italic'], 'https://x.example')]),
    makeBlock('list-item', [plain('i')], { list: 'task', depth: 0 }),
    makeBlock('code', [plain('c')]),
    makeBlock('divider'),
  ];

  it('keeps everything under the full policy', () => {
    expect(
      applyPolicy(doc, ANDES_RICH_TEXT_FULL_POLICY).map((b) => b.type),
    ).toEqual(['heading', 'quote', 'list-item', 'code', 'divider']);
  });

  it('turns what is not allowed into paragraphs, dropping marks, links and dividers', () => {
    const policy = {
      ...ANDES_RICH_TEXT_FULL_POLICY,
      marks: ['italic' as const],
      headingLevels: [1 as const],
      quote: false,
      task: false,
      code: false,
      divider: false,
      links: false,
    };
    const out = applyPolicy(doc, policy);

    expect(out.map((b) => b.type)).toEqual([
      'paragraph',
      'paragraph',
      'paragraph',
      'paragraph',
    ]);
    expect(present(out[0]).runs).toEqual([plain('Title')]);
    expect(present(out[1]).runs).toEqual([makeRun('q', ['italic'])]);
    expect(blockText(present(out[3]))).toBe('c');
  });

  it('never returns an empty document', () => {
    expect(applyPolicy([], ANDES_RICH_TEXT_FULL_POLICY)).toHaveLength(1);
  });
});

describe('truncateBlocks', () => {
  it('keeps the first characters, counting a block break as one', () => {
    const doc = [paragraph('abc'), paragraph('def')];

    expect(plainText(truncateBlocks(doc, 5))).toBe('abc\nd');
    expect(plainText(truncateBlocks(doc, 3))).toBe('abc');
    expect(plainText(truncateBlocks(doc, 100))).toBe('abc\ndef');
    expect(plainText(truncateBlocks(doc, 0))).toBe('');
  });
});
