import {
  deleteBackward,
  deleteForward,
  deleteSelection,
  insertFragment,
  splitBlock,
} from './rich-text-commands';
import {
  columnsOf,
  insertColumns,
  insertImage,
  makeColumns,
  moveColumn,
  regionAt,
  removeColumns,
  setColumnsLayout,
  setLayout,
} from './rich-text-document';
import {
  andesRichTextBrandFooterHtml,
  andesRichTextBrandHeaderHtml,
  andesRichTextToEmailHtml,
  andesRichTextToInlineHtml,
  andesRichTextToPlainText,
  andesRichTextToPrintHtml,
} from './rich-text-export';
import { andesRichTextFromHtml, andesRichTextToHtml } from './rich-text-html';
import { andesRichTextFromJson, andesRichTextToJson } from './rich-text-json';
import {
  andesRichTextFromMarkdown,
  andesRichTextToMarkdown,
} from './rich-text-markdown';
import {
  AndesRichTextBlock,
  ANDES_RICH_TEXT_FULL_POLICY,
  applyPolicy,
  blockText,
  caret,
  createState,
  makeAtomRun,
  makeBlock,
  makeRun,
  normalizeRegions,
  normalizeWidths,
  paragraph,
} from './rich-text-model';
import { andesTemplateCheck } from './rich-text-template';
import { present } from './present';

const text = (t: string, extra = {}) =>
  makeBlock('paragraph', [makeRun(t)], extra);

function twoColumns(): AndesRichTextBlock[] {
  return makeColumns('30-70', [[text('left')], [text('right'), text('more')]]);
}

const shape = (blocks: readonly AndesRichTextBlock[]) =>
  blocks.map(
    (b) =>
      `${b.type}:${blockText(b)}:${b.region ? `${b.region.col}/${b.region.cols}` : '-'}`,
  );

describe('columns in the model', () => {
  it('makes a row with presets and normalises widths', () => {
    expect(columnsOf('25-50-25')).toEqual({ cols: 3, widths: [25, 50, 25] });
    expect(columnsOf('3')).toEqual({ cols: 3 });
    expect(normalizeWidths([1, 1], 2)).toBeUndefined();
    expect(normalizeWidths([1, 3], 2)).toEqual([25, 75]);
    expect(shape(twoColumns())).toEqual([
      'paragraph:left:0/2',
      'paragraph:right:1/2',
      'paragraph:more:1/2',
    ]);
  });

  it('keeps every column non-empty and adopts blocks made between two of them', () => {
    const [a, b] = makeColumns('2');
    expect(shape(normalizeRegions([present(a)]))).toEqual([
      'paragraph::0/2',
      'paragraph::1/2',
    ]);
    const middle = paragraph('x');
    expect(
      present(normalizeRegions([present(a), middle, present(b)])[1]).region
        ?.col,
    ).toBe(0);
  });

  it('keeps Enter in the column and Backspace and Delete at its edges', () => {
    const blocks = twoColumns();
    const split = splitBlock(createState(blocks, caret(0, 4)));
    expect(shape(split.blocks).slice(0, 2)).toEqual([
      'paragraph:left:0/2',
      'paragraph::0/2',
    ]);

    const back = createState(blocks, caret(1, 0));
    expect(deleteBackward(back)).toBe(back);
    const forward = createState(blocks, caret(0, 4));
    expect(deleteForward(forward)).toBe(forward);
    // Inside one column lines still join.
    expect(
      shape(deleteBackward(createState(blocks, caret(2, 0))).blocks),
    ).toEqual(['paragraph:left:0/2', 'paragraph:rightmore:1/2']);
  });

  it('clears a selection across columns without breaking the row', () => {
    const state = createState(twoColumns(), {
      anchor: { index: 0, offset: 2 },
      focus: { index: 1, offset: 2 },
    });
    expect(shape(deleteSelection(state).blocks)).toEqual([
      'paragraph:le:0/2',
      'paragraph:ght:1/2',
      'paragraph:more:1/2',
    ]);
  });

  it('puts pasted blocks and images into the column the caret is in', () => {
    const pasted = insertFragment(createState(twoColumns(), caret(0, 4)), [
      paragraph('a'),
      paragraph('b'),
    ]);
    expect(pasted.blocks.filter((b) => b.region?.col === 0)).toHaveLength(2);
    const imaged = insertImage(createState(twoColumns(), caret(2, 4)), {
      src: '/a.png',
      alt: 'A',
    });
    expect(imaged.blocks.find((b) => b.type === 'image')?.region?.col).toBe(1);
  });

  it('keeps both halves of a split paragraph in their column when an image lands inside it', () => {
    const split = insertImage(createState(twoColumns(), caret(2, 2)), {
      src: '/a.png',
      alt: 'A',
    });
    const column = split.blocks.filter((b) => b.region?.col === 1);
    expect(column.map((b) => `${b.type}:${blockText(b)}`)).toEqual([
      'paragraph:right',
      'paragraph:mo',
      'image:',
      'paragraph:re',
    ]);
    expect(split.blocks.every((b) => b.region)).toBe(true);
  });

  it('inserts a row, moves between columns and changes or removes it', () => {
    let state = insertColumns(
      createState([paragraph('before')], caret(0, 6)),
      '3',
    );
    const info = regionAt(state);
    expect(info?.cols).toBe(3);
    expect(insertColumns(state, '2')).toBe(state);
    state = moveColumn(state, 1) ?? state;
    expect(regionAt(state)?.col).toBe(1);
    expect(
      moveColumn({ ...state, selection: caret(state.blocks.length - 1, 0) }, 1),
    ).toBeNull();
    state = setColumnsLayout(state, present(info).id, {
      preset: '70-30',
      valign: 'middle',
      border: true,
      gap: 32,
    });
    expect(regionAt(state)).toMatchObject({ cols: 2, widths: [70, 30] });
    expect(state.blocks.find((b) => b.region)?.region).toMatchObject({
      valign: 'middle',
      border: true,
      gap: 32,
    });
    const kept = removeColumns(state, present(info).id, true);
    expect(kept.blocks.some((b) => b.region)).toBe(false);
    expect(
      removeColumns(state, present(info).id, false).blocks.some(
        (b) => b.region,
      ),
    ).toBe(false);
  });

  it('drops columns where layout blocks are not allowed', () => {
    const cleaned = applyPolicy(twoColumns(), {
      ...ANDES_RICH_TEXT_FULL_POLICY,
      layout: false,
    });
    expect(cleaned.every((b) => !b.region)).toBe(true);
  });
});

describe('paragraph layout', () => {
  it('indents, hangs, spaces, keeps with next, breaks before and tones', () => {
    let state = createState([paragraph('a')], caret(0, 0));
    state = setLayout(state, {
      indent: 1,
      hanging: true,
      spaceBefore: 12,
      keepNext: true,
      breakBefore: true,
      tone: 'info',
    });
    expect(state.blocks[0]).toMatchObject({
      indent: 1,
      hanging: true,
      spaceBefore: 12,
      keepNext: true,
      breakBefore: true,
      tone: 'info',
    });
    state = setLayout(state, {
      indent: -1,
      hanging: false,
      spaceBefore: null,
      tone: null,
    });
    expect(present(state.blocks[0]).indent).toBeUndefined();
    expect(present(state.blocks[0]).tone).toBeUndefined();
  });

  it('carries layout into the next paragraph but not the page break', () => {
    const state = splitBlock(
      createState(
        [text('ab', { indent: 2, breakBefore: true, tone: 'warning' })],
        caret(0, 2),
      ),
    );
    expect(state.blocks[1]).toMatchObject({ indent: 2, tone: 'warning' });
    expect(present(state.blocks[1]).breakBefore).toBeUndefined();
  });

  it('outdents and removes a callout with Backspace at the start before joining', () => {
    let state = createState(
      [paragraph('x'), text('y', { indent: 1, tone: 'info' })],
      caret(1, 0),
    );
    state = deleteBackward(state);
    expect(present(state.blocks[1]).indent).toBeUndefined();
    state = deleteBackward(state);
    expect(present(state.blocks[1]).tone).toBeUndefined();
  });
});

function layoutDocument(): AndesRichTextBlock[] {
  return [
    text('Indented', {
      indent: 2,
      spaceBefore: 8,
      spaceAfter: 16,
      keepNext: true,
    }),
    text('Hanging', { indent: 1, hanging: true, breakBefore: true }),
    text('Note', { tone: 'success' }),
    ...makeColumns('30-70', [
      [
        makeBlock('image', [], {
          image: { src: '/a.png', alt: 'A', width: 120 },
        }),
      ],
      [
        text('Beside'),
        makeBlock('signature', [], {
          signature: {
            name: '{{ signer.name }}',
            role: 'Director',
            date: '2026-01-01',
            line: 'dashed',
            align: 'center',
          },
        }),
      ],
    ]),
    makeBlock('toc'),
    makeBlock('heading', [makeRun('Title')], { level: 2 }),
  ];
}

const deep = (blocks: readonly AndesRichTextBlock[]) =>
  blocks.map((b) => ({
    type: b.type,
    text: blockText(b),
    col: b.region?.col,
    cols: b.region?.cols,
    widths: b.region?.widths,
    indent: b.indent,
    hanging: b.hanging,
    spaceBefore: b.spaceBefore,
    spaceAfter: b.spaceAfter,
    keepNext: b.keepNext,
    breakBefore: b.breakBefore,
    tone: b.tone,
    signature: b.signature,
  }));

describe('layout in the formats', () => {
  it('round-trips through HTML', () => {
    const html = andesRichTextToHtml(layoutDocument());
    expect(html).toContain('data-columns="2" data-widths="30,70"');
    expect(html).toContain('data-signature data-name="{{ signer.name }}"');
    expect(html).toContain('<nav data-toc></nav>');
    expect(html).toContain('data-tone="success"');
    expect(deep(andesRichTextFromHtml(html))).toEqual(deep(layoutDocument()));
  });

  it('round-trips through JSON', () => {
    const json = JSON.stringify(andesRichTextToJson(layoutDocument()));
    expect(deep(andesRichTextFromJson(json) ?? [])).toEqual(
      deep(layoutDocument()),
    );
  });

  it('degrades in Markdown to columns one after the other', () => {
    const markdown = andesRichTextToMarkdown(layoutDocument());
    expect(markdown).toContain('<!-- toc -->');
    expect(markdown).toContain('**{{ signer.name }}**');
    const back = andesRichTextFromMarkdown(markdown);
    expect(back.some((b) => b.region)).toBe(false);
    expect(back.some((b) => b.type === 'toc')).toBe(true);
  });

  it('writes columns as stacking table cells in email and a flex row inline', () => {
    const email = andesRichTextToEmailHtml(layoutDocument());
    expect(email).toContain('class="andes-email-col" width="30%"');
    expect(email).toContain('@media only screen and (max-width:620px)');
    expect(email).toContain(
      'class="andes-email-callout andes-email-callout-success"',
    );
    const inline = andesRichTextToInlineHtml(layoutDocument());
    expect(inline).toContain('display:flex');
    expect(inline).toContain('break-before:page');
    expect(inline).toContain('padding-left:4em;text-indent:-2em');
    expect(andesRichTextToPlainText(layoutDocument())).toContain(
      '{{ signer.name }}',
    );
  });

  it('prints a rich header and a footer with page numbers', () => {
    const header = [text('Northwind Andes')];
    const footer = [
      makeBlock('paragraph', [
        makeRun('Page '),
        makeAtomRun({ kind: 'variable', path: 'system.page' }),
        makeRun(' of '),
        makeAtomRun({ kind: 'variable', path: 'system.pages' }),
      ]),
    ];
    const page = andesRichTextToPrintHtml(layoutDocument(), { header, footer });
    expect(page).toContain('<thead>');
    expect(page).toContain('counter(page)');
    expect(page).toContain('counter(pages)');
    const first = andesRichTextToPrintHtml([paragraph('x')], {
      header,
      footer,
      firstHeader: [],
      firstFooter: [text('Cover')],
    });
    expect(first).toContain('@page :first');
  });

  it('suggests an email header and footer from the brand', () => {
    const header = andesRichTextBrandHeaderHtml(
      { name: 'Acme', logo: { src: '/logo.png' } },
      { viewInBrowser: 'View in browser' },
    );
    expect(header).toContain('{{ system.viewInBrowserUrl }}');
    const footer = andesRichTextBrandFooterHtml(
      { name: 'Acme', address: 'Street 1' },
      {
        unsubscribe: 'Unsubscribe',
        preferences: 'Preferences',
        sentTo: 'Sent to',
      },
    );
    expect(footer).toContain('{{ system.year }}');
    expect(footer).toContain('{{ system.unsubscribeUrl }}');
    expect(andesRichTextFromHtml(footer).length).toBeGreaterThan(3);
  });

  it('never reports the reserved system and brand variables as unknown', () => {
    const blocks = [
      makeBlock('paragraph', [
        makeAtomRun({ kind: 'variable', path: 'system.year' }),
        makeAtomRun({ kind: 'variable', path: 'brand.name' }),
      ]),
    ];
    expect(
      andesTemplateCheck(blocks, [{ path: 'a', label: 'A' }]).issues,
    ).toEqual([]);
  });
});
