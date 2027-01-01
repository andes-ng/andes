import {
  andesChannelWrite,
  ANDES_CHANNEL_MESSAGING,
} from './rich-text-channel';
import {
  andesRichTextToInlineHtml,
  andesRichTextToPlainText,
} from './rich-text-export';
import { andesRichTextFromHtml, andesRichTextToHtml } from './rich-text-html';
import { andesRichTextFromJson, andesRichTextToJson } from './rich-text-json';
import { andesRichTextToMarkdown } from './rich-text-markdown';
import { AndesRichTextBlock, blockText } from './rich-text-model';
import { andesTemplateEngineRenderer } from './rich-text-renderer';

const MERGED =
  '<table><thead><tr><th colspan="2">Head</th><th rowspan="2">Side</th></tr></thead>' +
  '<tbody><tr><td>a</td><td>b</td></tr></tbody></table>';

const spans = (blocks: readonly AndesRichTextBlock[]) =>
  blocks.map(
    (b) =>
      `${b.cell?.row},${b.cell?.col} ${b.cell?.rowspan ?? 1}x${b.cell?.colspan ?? 1} ${blockText(b)}`,
  );

describe('merged cells in and out of the editor', () => {
  const blocks = andesRichTextFromHtml(MERGED);

  it('reads colspan and rowspan', () => {
    expect(spans(blocks)).toEqual([
      '0,0 1x2 Head',
      '0,2 2x1 Side',
      '1,0 1x1 a',
      '1,1 1x1 b',
    ]);
  });

  it('writes them back and reads its own output the same', () => {
    const html = andesRichTextToHtml(blocks);
    expect(html).toContain('<th colspan="2">Head</th>');
    expect(html).toContain('<th rowspan="2">Side</th>');
    expect(spans(andesRichTextFromHtml(html))).toEqual(spans(blocks));
  });

  it('keeps a row that only holds covered places', () => {
    const html =
      '<table><tbody><tr><td colspan="2" rowspan="2">x</td></tr><tr></tr>' +
      '<tr><td>a</td><td>b</td></tr></tbody></table>';
    expect(andesRichTextToHtml(andesRichTextFromHtml(html))).toBe(html);
  });

  it('accepts only whole spans, bounded, and never past the last row', () => {
    const read = (attributes: string) =>
      andesRichTextFromHtml(
        `<table><tr><td ${attributes}>x</td></tr></table>`,
      )[0]?.cell;
    for (const bad of [
      'colspan="0"',
      'colspan="-2"',
      'colspan="2.5"',
      'colspan="2;x"',
      'colspan="javascript:alert(1)"',
      'rowspan="1e9"',
    ]) {
      expect(read(bad)?.colspan).toBeUndefined();
      expect(read(bad)?.rowspan).toBeUndefined();
    }
    expect(read('colspan="100000"')?.colspan).toBe(50);
    expect(read('rowspan="40"')?.rowspan).toBeUndefined();
  });

  it('keeps the column widths under a merged first row', () => {
    const html =
      '<table><colgroup><col style="width:20%"><col style="width:30%"><col style="width:50%"></colgroup>' +
      '<tbody><tr><td colspan="2">x</td><td>y</td></tr></tbody></table>';
    expect(andesRichTextToHtml(andesRichTextFromHtml(html))).toBe(html);
  });

  it('carries them in JSON, refusing spans that are not numbers in range', () => {
    const json = andesRichTextToJson(blocks);
    expect(spans(andesRichTextFromJson(JSON.stringify(json)) ?? [])).toEqual(
      spans(blocks),
    );
    const hostile = JSON.stringify({
      version: 1,
      blocks: [
        {
          type: 'table-cell',
          cell: {
            table: 't',
            row: 0,
            col: 0,
            colspan: '4" onload="x',
            rowspan: 1e12,
            widths: ['<b>', 5],
          },
          runs: [{ text: 'x' }],
        },
      ],
    });
    const cell = andesRichTextFromJson(hostile)?.[0]?.cell;
    expect(cell?.colspan).toBeUndefined();
    expect(cell?.rowspan).toBe(50);
  });

  it('carries them in the email HTML, with the corners on the outer cells', () => {
    const html = andesRichTextToInlineHtml(blocks);
    expect(html).toContain('colspan="2"');
    expect(html).toContain('rowspan="2"');
    expect(html).toMatch(
      /rowspan="2"[^>]*border-top-right-radius:5px;border-bottom-right-radius:5px/,
    );
  });

  it('pads covered places in plain text and Markdown', () => {
    expect(andesRichTextToPlainText(blocks)).toContain(
      'Head |  | Side\na | b |',
    );
    expect(andesRichTextToMarkdown(blocks)).toBe(
      '| Head |   | Side |\n| --- | --- | --- |\n| a | b |   |',
    );
  });

  it('keeps them through the template engine and reads as lines in a chat message', () => {
    const html = andesTemplateEngineRenderer.render(
      '<table><tbody><tr><td colspan="2">{{ name }}</td></tr><tr><td>a</td><td>b</td></tr></tbody></table>',
      { name: 'Ana' },
      { escape: 'html' },
    );
    expect(html).toContain('<td colspan="2">Ana</td>');

    const message = andesChannelWrite(ANDES_CHANNEL_MESSAGING, {
      body: MERGED,
    });
    expect(message.fields['body']).toContain('Head');
    expect(message.fields['body']).not.toContain('<');
  });
});
