/**
 * The "/" menu, apart from its panel: where typing a slash asks for it, and which entries an
 * editor offers there. Nothing here touches the DOM.
 */
import type { AndesCommandEntry, AndesCommandItem } from '../command';

import {
  blockText,
  isCell,
  isCollapsed,
  isTextBlock,
  sliceRuns,
  type AndesRichTextPolicy,
  type AndesRichTextState,
} from './rich-text-model';
import type {
  AndesRichTextLabels,
  AndesRichTextToolbarItem,
} from './rich-text-editor-types';

/**
 * Whether the menu is offered (`true`, the default), or a function that takes the editor's own
 * entries and returns the ones to show, to add the application's or to leave some out. An added
 * item does its work in its `action`, which runs once the "/" is gone.
 */
export type AndesRichTextSlashMenu =
  boolean | ((entries: readonly AndesCommandEntry[]) => AndesCommandEntry[]);

/**
 * Whether the caret sits right after a "/" that starts a line or follows a space. A "/" inside a
 * word or an address, in code or in a table cell asks for nothing.
 */
export function andesRichTextSlashAtCaret(state: AndesRichTextState): boolean {
  if (!isCollapsed(state.selection)) return false;
  const { index, offset } = state.selection.focus;
  const block = state.blocks[index];
  if (!block || !isTextBlock(block) || block.type === 'code' || isCell(block)) {
    return false;
  }
  const text = blockText(block);
  if (text[offset - 1] !== '/') return false;
  if (offset > 1 && !/\s/.test(text[offset - 2] ?? '')) return false;
  return !sliceRuns(block.runs, offset - 1, offset)[0]?.marks.includes('code');
}

/** What an entry of the editor's own does when picked. */
export type AndesRichTextSlashBlock =
  | 'paragraph'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'bullet'
  | 'ordered'
  | 'task'
  | 'quote'
  | 'code'
  | 'divider'
  | 'table'
  | 'image'
  | 'pageBreak'
  | 'variable';

const PREFIX = 'rte:';

/** The block an entry stands for; `null` for an entry the application added. */
export function andesRichTextSlashBlockOf(
  item: AndesCommandItem,
): AndesRichTextSlashBlock | null {
  return item.value.startsWith(PREFIX)
    ? (item.value.slice(PREFIX.length) as AndesRichTextSlashBlock)
    : null;
}

interface Offer {
  readonly block: AndesRichTextSlashBlock;
  readonly label: string;
  readonly allowed: boolean;
  /** The toolbar controls that offer the same thing. */
  readonly tools: readonly AndesRichTextToolbarItem[];
  readonly keywords?: readonly string[];
}

/**
 * The editor's own entries: what its policy allows and, when it shows a toolbar, what that
 * toolbar offers. A group with nothing to offer is left out.
 */
export function andesRichTextSlashEntries(
  policy: AndesRichTextPolicy,
  toolbar: readonly AndesRichTextToolbarItem[],
  labels: AndesRichTextLabels,
): AndesCommandEntry[] {
  const group = (heading: string, offers: readonly Offer[]) => {
    const items = offers
      .filter(
        (offer) =>
          offer.allowed &&
          (toolbar.length === 0 ||
            offer.tools.some((tool) => toolbar.includes(tool))),
      )
      .map(({ block, label, keywords }) => ({
        value: `${PREFIX}${block}`,
        label,
        ...(keywords && { keywords }),
      }));
    return items.length > 0 ? [{ key: heading, heading, items }] : [];
  };
  const heading = (level: 1 | 2 | 3): Offer => ({
    block: `h${level}`,
    label: labels[`heading${level}`],
    allowed: policy.headingLevels.includes(level),
    tools: ['blockType'],
    keywords: [`h${level}`],
  });
  const text: Offer[] = [
    heading(1),
    heading(2),
    heading(3),
    {
      block: 'bullet',
      label: labels.bulletList,
      allowed: policy.bullet,
      tools: ['bulletList', 'blockType'],
    },
    {
      block: 'ordered',
      label: labels.orderedList,
      allowed: policy.ordered,
      tools: ['orderedList', 'blockType'],
    },
    {
      block: 'task',
      label: labels.taskList,
      allowed: policy.task,
      tools: ['taskList', 'blockType'],
    },
    {
      block: 'quote',
      label: labels.quote,
      allowed: policy.quote,
      tools: ['quote', 'blockType'],
    },
    {
      block: 'code',
      label: labels.codeBlock,
      allowed: policy.code,
      tools: ['codeBlock', 'blockType'],
    },
  ];
  // Paragraphs are always allowed, and alone they are nothing to choose from.
  if (text.some((offer) => offer.allowed)) {
    text.unshift({
      block: 'paragraph',
      label: labels.paragraph,
      allowed: true,
      tools: ['blockType', 'bulletList', 'orderedList'],
    });
  }
  return [
    ...group(labels.slashGroupText, text),
    ...group(labels.slashGroupInsert, [
      {
        block: 'divider',
        label: labels.divider,
        allowed: policy.divider,
        tools: ['divider'],
      },
      {
        block: 'table',
        label: labels.table,
        allowed: policy.tables !== false,
        tools: ['table'],
      },
      {
        block: 'image',
        label: labels.image,
        allowed: policy.images !== false,
        tools: ['image'],
      },
      {
        block: 'pageBreak',
        label: labels.pageBreak,
        allowed: policy.layout !== false,
        tools: ['pageBreak'],
      },
      {
        block: 'variable',
        label: labels.variable,
        allowed: policy.variables !== false,
        tools: ['variable'],
      },
    ]),
  ];
}
