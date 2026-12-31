import { andesRichTextFromJson, andesRichTextToJson } from './rich-text-json';
import { andesRichTextFromMarkdown } from './rich-text-markdown';
import { makeBlock, makeRun, paragraph } from './rich-text-model';
import { present } from './present';

describe('JSON', () => {
  it('writes plain data and reads it back', () => {
    const blocks = andesRichTextFromMarkdown(
      '# T\n\n**b** [l](https://x.example)\n\n- [x] done\n    - nested\n\n```ts\nx\n```\n\n---',
    );
    const json = andesRichTextToJson(blocks);
    const back = andesRichTextFromJson(JSON.stringify(json));

    expect(json.version).toBe(1);
    expect(back?.map((b) => ({ ...b, id: '' }))).toEqual(
      blocks.map((b) => ({ ...b, id: '' })),
    );
  });

  it('writes an empty document with no blocks', () => {
    expect(andesRichTextToJson([paragraph()]).blocks).toEqual([]);
  });

  it('accepts an object as well as a string', () => {
    expect(
      present(
        andesRichTextFromJson({
          version: 1,
          blocks: [{ type: 'paragraph', runs: [{ text: 'a' }] }],
        })?.[0],
      ).runs,
    ).toEqual([makeRun('a')]);
  });

  it('rejects what is not a document', () => {
    expect(andesRichTextFromJson('not json')).toBeNull();
    expect(andesRichTextFromJson('[]')).toBeNull();
    expect(andesRichTextFromJson({ blocks: 'x' })).toBeNull();
    expect(andesRichTextFromJson(null)).toBeNull();
  });

  it('does not trust the content: unknown types, marks, links and fields are dropped', () => {
    const blocks = andesRichTextFromJson({
      version: 1,
      blocks: [
        { type: 'script', runs: [{ text: 'x' }] },
        'junk',
        {
          type: 'paragraph',
          onclick: 'alert(1)',
          runs: [
            {
              text: 'a',
              marks: ['bold', 'blink', 7],
              href: 'javascript:alert(1)',
            },
            { text: 'b', href: 'https://x.example' },
            { text: 5 },
            null,
          ],
        },
        { type: 'code', language: '<img src=x>', runs: [{ text: 'c' }] },
        { type: 'list-item', list: 'weird', depth: 99, runs: [] },
        { type: 'heading', level: 9, runs: [] },
      ],
    });

    expect(blocks?.map((b) => b.type)).toEqual([
      'paragraph',
      'code',
      'list-item',
      'heading',
    ]);
    expect(blocks?.[0]).not.toHaveProperty('onclick');
    expect(present(blocks?.[0]).runs).toEqual([
      makeRun('a', ['bold']),
      makeRun('b', [], 'https://x.example'),
    ]);
    expect(present(blocks?.[1]).language).toBeUndefined();
    expect(blocks?.[2]).toMatchObject({ list: 'bullet', depth: 0 });
    expect(present(blocks?.[3]).level).toBe(1);
  });

  it('keeps a document with no usable block as one empty paragraph', () => {
    expect(andesRichTextFromJson({ blocks: [] })).toHaveLength(1);
    expect(makeBlock('divider').runs).toEqual([]);
  });
});
