import {
  AndesRichTextBlock,
  AndesRichTextPoint,
  AndesRichTextState,
  blockText,
  createState,
  insertionHref,
  makeRun,
  marksAt,
  orderedSelection,
  paragraph,
  point,
  spliceRuns,
} from '../lib/rich-text-editor/rich-text-model';
import { andesRichTextFromMarkdown } from '../lib/rich-text-editor/rich-text-markdown';
import { andesRichTextToMarkdown } from '../lib/rich-text-editor/rich-text-markdown';

/*
 * Test helpers for the rich text model (internal, never published): a state is written as
 * Markdown with the caret as "‸" and a selection as "⟦ ... ⟧", and read back the same way, so a
 * test says "Hello‸ world" instead of building blocks by hand.
 */

const CARET = '‸';
const START = '⟦';
const END = '⟧';

/** Reads a Markdown document with a caret or selection marker into a state. */
export function stateOf(markdown: string): AndesRichTextState {
  return withMarkers(andesRichTextFromMarkdown(markdown));
}

/** One paragraph per line, the text taken literally (no Markdown), with the same markers. */
export function rawState(text: string): AndesRichTextState {
  return withMarkers(text.split('\n').map((line) => paragraph(line)));
}

function withMarkers(
  blocks: readonly AndesRichTextBlock[],
): AndesRichTextState {
  const found: { kind: 'caret' | 'start' | 'end'; at: AndesRichTextPoint }[] =
    [];
  const cleaned = blocks.map((block, index) => {
    let runs = block.runs;
    for (;;) {
      const text = runs.map((run) => run.text).join('');
      const positions = [CARET, START, END]
        .map((marker) => ({ marker, at: text.indexOf(marker) }))
        .filter((entry) => entry.at !== -1)
        .sort((a, b) => a.at - b.at);
      if (positions.length === 0) {
        break;
      }
      const { marker, at } = positions[0];
      found.push({
        kind: marker === CARET ? 'caret' : marker === START ? 'start' : 'end',
        at: point(index, at),
      });
      runs = spliceRuns(runs, at, at + 1, []);
    }
    return { ...block, runs };
  });
  const caret = found.find((entry) => entry.kind === 'caret');
  const start = found.find((entry) => entry.kind === 'start');
  const end = found.find((entry) => entry.kind === 'end');
  const selection =
    start && end
      ? { anchor: start.at, focus: end.at }
      : {
          anchor: (caret ?? start ?? end)?.at ?? point(0, 0),
          focus: (caret ?? end ?? start)?.at ?? point(0, 0),
        };
  return createState(cleaned, selection);
}

/** Writes a state as Markdown, with the caret or selection marked. */
export function show(state: AndesRichTextState): string {
  const { start, end } = orderedSelection(state.selection);
  const collapsed = start.index === end.index && start.offset === end.offset;
  const marked: AndesRichTextBlock[] = state.blocks.map((block, index) => {
    if (block.type === 'divider') {
      return block;
    }
    let runs = block.runs;
    const inserts: { at: number; text: string }[] = [];
    if (collapsed) {
      if (start.index === index)
        inserts.push({ at: start.offset, text: CARET });
    } else {
      if (start.index === index)
        inserts.push({ at: start.offset, text: START });
      if (end.index === index) inserts.push({ at: end.offset, text: END });
    }
    for (const insert of inserts.sort((a, b) => b.at - a.at)) {
      runs = spliceRuns(runs, insert.at, insert.at, [
        makeRun(
          insert.text,
          marksAt(runs, insert.at),
          insertionHref(runs, insert.at),
        ),
      ]);
    }
    return { ...block, runs };
  });
  return andesRichTextToMarkdown(marked);
}

/** The model's own view of the block types and text, for assertions that ignore marks. */
export function outline(state: AndesRichTextState): string[] {
  return state.blocks.map((block) => {
    const tag =
      block.type === 'heading'
        ? `h${block.level}`
        : block.type === 'list-item'
          ? `${block.list}${block.depth ? `@${block.depth}` : ''}${block.checked ? '+' : ''}`
          : block.type;
    return `${tag}:${blockText(block)}`;
  });
}
