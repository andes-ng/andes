import { signal } from '@angular/core';

import {
  andesRichTextFindMatches,
  andesRichTextReplaceAll,
  andesRichTextReplaceOne,
  AndesRichTextFindSession,
} from './rich-text-find';
import { andesRichTextFromHtml, andesRichTextToHtml } from './rich-text-html';
import { createState, type AndesRichTextBlock } from './rich-text-model';
import { present } from './present';

const blocksOf = (html: string) => andesRichTextFromHtml(html);

const found = (
  blocks: readonly AndesRichTextBlock[],
  query: string,
  options = {},
) =>
  andesRichTextFindMatches(blocks, query, options).map((match) => [
    match.index,
    match.from,
    match.to,
  ]);

describe('finding text', () => {
  it('finds a word split by formatting and links', () => {
    const blocks = blocksOf(
      '<p>Hel<strong>lo</strong> <a href="https://a.test">hel</a>lo</p>',
    );

    expect(found(blocks, 'hello')).toEqual([
      [0, 0, 5],
      [0, 6, 11],
    ]);
  });

  it('finds accented words and emoji in list items and table cells', () => {
    const blocks = blocksOf(
      '<ul><li>Canción 🎉</li></ul><table><tbody><tr><td>canción</td></tr></tbody></table>',
    );

    expect(found(blocks, 'canción')).toEqual([
      [0, 0, 7],
      [1, 0, 7],
    ]);
    expect(found(blocks, '🎉')).toEqual([[0, 8, 10]]);
  });

  it('does not run from one block into the next', () => {
    expect(found(blocksOf('<p>Hel</p><p>lo</p>'), 'hello')).toEqual([]);
  });

  it('keeps a variable chip whole, as one character no query matches', () => {
    const blocks = blocksOf('<p>Dear {{ name }}, dear</p>');

    expect(found(blocks, 'name')).toEqual([]);
    expect(found(blocks, 'dear ')).toEqual([[0, 0, 5]]);
  });

  it('ignores case unless asked to match it', () => {
    const blocks = blocksOf('<p>Cat cat</p>');

    expect(found(blocks, 'cat')).toHaveLength(2);
    expect(found(blocks, 'cat', { matchCase: true })).toEqual([[0, 4, 7]]);
  });

  it('matches whole words only when asked to', () => {
    const blocks = blocksOf('<p>cat concat catalog cat, niñocat</p>');

    expect(found(blocks, 'cat', { wholeWord: true })).toEqual([
      [0, 0, 3],
      [0, 19, 22],
    ]);
  });

  it('finds nothing for an empty query', () => {
    expect(found(blocksOf('<p>abc</p>'), '')).toEqual([]);
  });
});

describe('replacing', () => {
  it('replaces one match with the formatting it started with', () => {
    const blocks = blocksOf('<p>say <strong>Hel</strong>lo now</p>');
    const match = present(andesRichTextFindMatches(blocks, 'hello')[0]);

    const next = andesRichTextReplaceOne(createState(blocks), match, 'Bye');

    expect(andesRichTextToHtml(next.blocks)).toBe(
      '<p>say <strong>Bye</strong> now</p>',
    );
    expect(next.selection.focus).toEqual({ index: 0, offset: 7 });
  });

  it('replaces every match, leaving chips and other text alone', () => {
    const blocks = blocksOf('<p>a {{ a }} a</p><p><em>a</em>b</p>');

    const next = andesRichTextReplaceAll(
      createState(blocks),
      andesRichTextFindMatches(blocks, 'a'),
      'xx',
    );

    expect(andesRichTextToHtml(next.blocks)).toBe(
      '<p>xx {{ a }} xx</p><p><em>xx</em>b</p>',
    );
  });

  it('removes the match when the replacement is empty', () => {
    const blocks = blocksOf('<p>one two</p>');

    const next = andesRichTextReplaceAll(
      createState(blocks),
      andesRichTextFindMatches(blocks, ' two'),
      '',
    );

    expect(andesRichTextToHtml(next.blocks)).toBe('<p>one</p>');
  });
});

describe('a search session', () => {
  function open(html: string, query: string) {
    const blocks = signal(blocksOf(html));
    const session = new AndesRichTextFindSession(blocks);
    session.start({ index: 0, offset: 0 });
    session.query.set(query);
    return { blocks, session };
  }

  it('walks the matches both ways and wraps around', () => {
    const { session } = open('<p>a a a</p>', 'a');

    expect(session.position()).toEqual({ current: 1, total: 3 });
    session.next();
    session.next();
    expect(session.position().current).toBe(3);
    session.next();
    expect(session.position().current).toBe(1);
    session.previous();
    expect(session.position().current).toBe(3);
  });

  it('starts at the first match at or after the caret', () => {
    const session = new AndesRichTextFindSession(
      signal(blocksOf('<p>a a</p><p>a</p>')),
    );

    session.start({ index: 0, offset: 2 });
    session.query.set('a');

    expect(session.position()).toEqual({ current: 2, total: 3 });
  });

  it('has no matches while closed', () => {
    const { session } = open('<p>a</p>', 'a');

    session.close();

    expect(session.matches()).toEqual([]);
    expect(session.position()).toEqual({ current: 0, total: 0 });
  });
});

describe('keeping the capitals of what is replaced', () => {
  const replaced = (
    html: string,
    query: string,
    text: string,
    matchCase = false,
  ) => {
    const blocks = blocksOf(html);
    const state = createState(blocks);
    const matches = andesRichTextFindMatches(blocks, query, { matchCase });
    return andesRichTextToHtml(
      andesRichTextReplaceAll(state, matches, text, { matchCase }).blocks,
    );
  };

  it('writes lower case, capitalised and upper case like the word replaced', () => {
    expect(replaced('<p>report Report REPORT</p>', 'report', 'summary')).toBe(
      '<p>summary Summary SUMMARY</p>',
    );
  });

  it('writes the replacement as typed when matching case', () => {
    expect(
      replaced('<p>Report REPORT report</p>', 'Report', 'summary', true),
    ).toBe('<p>summary REPORT report</p>');
  });

  it('writes the replacement as typed over mixed capitals', () => {
    expect(replaced('<p>RePort</p>', 'report', 'sumMary')).toBe(
      '<p>sumMary</p>',
    );
  });

  it('treats a single capital letter as a capital, not as a shout', () => {
    expect(replaced('<p>A</p>', 'a', 'one')).toBe('<p>One</p>');
  });

  it('puts the caret after what was written when capitals grow the text', () => {
    const blocks = blocksOf('<p>ABC end</p>');
    const match = present(andesRichTextFindMatches(blocks, 'abc')[0]);

    const next = andesRichTextReplaceOne(createState(blocks), match, 'ß');

    expect(next.selection.focus).toEqual({ index: 0, offset: 2 });
  });
});
