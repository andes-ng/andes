/**
 * Mapping between the editor's DOM and the document model.
 *
 * Every block is rendered as an element carrying `data-rte-block="<id>"`; the element that
 * directly holds its text (the block itself, or an inner element for list items) carries
 * `data-rte-text`. A position in the model is a block and a character offset, so a position in
 * the DOM maps to it by counting the text nodes in front of it. An inline object (a variable
 * chip) is an element with `data-rte-atom` and `contenteditable="false"`; it counts as one
 * character, whatever it shows.
 */
import {
  AndesRichTextBlock,
  AndesRichTextMark,
  AndesRichTextPoint,
  AndesRichTextRun,
  AndesRichTextRunStyle,
  AndesRichTextSelection,
  ANDES_RICH_TEXT_MARKS,
  blockLength,
  isTextBlock as isTextBlockType,
  makeRun,
  normalizeRuns,
  point,
  stripAtomCharacters,
} from './rich-text-model';
import { present } from './present';

/** The colours and size a run element carries (`data-color`, `data-highlight`, `data-size`). */
function runStyleOf(element: Node | null): AndesRichTextRunStyle {
  if (!element || element.nodeType !== 1) {
    return {};
  }
  const el = element as Element;
  return {
    color: el.getAttribute('data-color') ?? undefined,
    highlight: el.getAttribute('data-highlight') ?? undefined,
    fontSize: Number(el.getAttribute('data-font-size')) || undefined,
  };
}

export const BLOCK_ATTRIBUTE = 'data-rte-block';
export const TEXT_ATTRIBUTE = 'data-rte-text';
export const ATOM_ATTRIBUTE = 'data-rte-atom';

function blockElements(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(`[${BLOCK_ATTRIBUTE}]`));
}

export function textElementOf(block: HTMLElement): HTMLElement {
  return block.hasAttribute(TEXT_ATTRIBUTE)
    ? block
    : (block.querySelector<HTMLElement>(`[${TEXT_ATTRIBUTE}]`) ?? block);
}

function isInert(node: Node): boolean {
  let current: Node | null = node;
  while (current && current.nodeType !== 9) {
    if (
      current.nodeType === 1 &&
      (current as Element).getAttribute('contenteditable') === 'false'
    ) {
      return true;
    }
    current = current.parentNode;
  }
  return false;
}

function isAtom(node: Node): node is HTMLElement {
  return node.nodeType === 1 && (node as Element).hasAttribute(ATOM_ATTRIBUTE);
}

/** The atom element a node sits in (inside `root`), or `null`. */
function atomAround(node: Node, root: HTMLElement): HTMLElement | null {
  let current: Node | null = node;
  while (current && current !== root) {
    if (isAtom(current)) {
      return current;
    }
    current = current.parentNode;
  }
  return null;
}

/** The editable text nodes and the atoms of a block's text element, in order. */
function units(root: HTMLElement): (Text | HTMLElement)[] {
  const found: (Text | HTMLElement)[] = [];
  const visit = (node: Node) => {
    for (let child = node.firstChild; child; child = child.nextSibling) {
      if (isAtom(child)) {
        // What a chip shows is not text: it counts as one character.
        found.push(child);
      } else if (child.nodeType === 3) {
        if (!isInert(child)) {
          found.push(child as Text);
        }
      } else if (child.nodeType === 1) {
        visit(child);
      }
    }
  };
  visit(root);
  return found;
}

function unitLength(unit: Text | HTMLElement): number {
  return unit.nodeType === 3 ? (unit as Text).data.length : 1;
}

/** The text a block shows, as a count of characters before a DOM position. */
function offsetWithin(text: HTMLElement, node: Node, offset: number): number {
  const atom = atomAround(node, text);
  if (atom && text.contains(atom)) {
    // Inside a chip: the position before it.
    const parent = atom.parentNode as Node;
    return offsetWithin(
      text,
      parent,
      Array.prototype.indexOf.call(parent.childNodes, atom),
    );
  }
  if (!text.contains(node)) {
    // The position is beside the text (in the list marker, or on the block element itself).
    if (node.contains(text)) {
      let child: Node = text;
      while (child.parentNode && child.parentNode !== node) {
        child = child.parentNode;
      }
      const index = Array.prototype.indexOf.call(node.childNodes, child);
      return offset <= index ? 0 : textLength(text);
    }
    return text.compareDocumentPosition(node) & 2 /* PRECEDING */
      ? 0
      : textLength(text);
  }
  const here = text.ownerDocument.createRange();
  here.setStart(node, offset);
  here.collapse(true);
  let count = 0;
  for (const unit of units(text)) {
    if (unit === node) {
      return count + offset;
    }
    if (unit.nodeType === 3) {
      if (here.comparePoint(unit, 0) >= 0) {
        return count;
      }
    } else {
      const parent = unit.parentNode as Node;
      const index = Array.prototype.indexOf.call(parent.childNodes, unit);
      if (here.comparePoint(parent, index) >= 0) {
        return count;
      }
    }
    count += unitLength(unit);
  }
  return count;
}

function textLength(text: HTMLElement): number {
  return units(text).reduce((sum, unit) => sum + unitLength(unit), 0);
}

/** The block element holding a DOM position, or the one nearest to it. */
function locate(
  root: HTMLElement,
  node: Node,
  offset: number,
): { element: HTMLElement; before: boolean; after: boolean } | null {
  const blocks = blockElements(root);
  if (blocks.length === 0) {
    return null;
  }
  for (const element of blocks) {
    if (element.contains(node)) {
      return { element, before: false, after: false };
    }
  }
  const document = root.ownerDocument;
  const here = document.createRange();
  here.setStart(node, offset);
  here.collapse(true);
  for (const element of blocks) {
    const box = document.createRange();
    box.selectNode(element);
    if (here.compareBoundaryPoints(0 /* START_TO_START */, box) <= 0) {
      return { element, before: true, after: false };
    }
  }
  return {
    element: present(blocks[blocks.length - 1]),
    before: false,
    after: true,
  };
}

/** A DOM position as a model position, or `null` when it is outside the editor. */
export function domPointToModel(
  root: HTMLElement,
  blocks: readonly AndesRichTextBlock[],
  node: Node,
  offset: number,
): AndesRichTextPoint | null {
  if (!root.contains(node)) {
    return null;
  }
  const found = locate(root, node, offset);
  if (!found) {
    return null;
  }
  const id = found.element.getAttribute(BLOCK_ATTRIBUTE);
  const index = blocks.findIndex((block) => block.id === id);
  if (index === -1) {
    return null;
  }
  if (found.before) {
    return point(index, 0);
  }
  if (found.after) {
    return point(index, blockLength(present(blocks[index])));
  }
  if (!isTextBlockType(present(blocks[index]))) {
    return point(index, 0);
  }
  const text = textElementOf(found.element);
  return point(
    index,
    Math.min(
      offsetWithin(text, node, offset),
      blockLength(present(blocks[index])),
    ),
  );
}

/** The selection the browser holds, as a model selection (only when it is inside `root`). */
export function readDomSelection(
  root: HTMLElement,
  blocks: readonly AndesRichTextBlock[],
): AndesRichTextSelection | null {
  const selection = root.ownerDocument.getSelection();
  if (!selection || !selection.anchorNode || !selection.focusNode) {
    return null;
  }
  const anchor = domPointToModel(
    root,
    blocks,
    selection.anchorNode,
    selection.anchorOffset,
  );
  const focus = domPointToModel(
    root,
    blocks,
    selection.focusNode,
    selection.focusOffset,
  );
  return anchor && focus ? { anchor, focus } : null;
}

/** A model position as a DOM position. */
export function modelPointToDom(
  root: HTMLElement,
  blocks: readonly AndesRichTextBlock[],
  target: AndesRichTextPoint,
): { node: Node; offset: number } | null {
  const block = blocks[target.index];
  if (!block) {
    return null;
  }
  const element = blockElements(root).find(
    (candidate) => candidate.getAttribute(BLOCK_ATTRIBUTE) === block.id,
  );
  if (!element) {
    return null;
  }
  if (!isTextBlockType(block)) {
    const parent = element.parentNode;
    return parent
      ? {
          node: parent,
          offset: Array.prototype.indexOf.call(parent.childNodes, element),
        }
      : null;
  }
  const text = textElementOf(element);
  const list = units(text);
  if (list.length === 0) {
    return { node: text, offset: 0 };
  }
  const beside = (unit: HTMLElement, after: boolean) => {
    const parent = unit.parentNode as Node;
    const index = Array.prototype.indexOf.call(parent.childNodes, unit);
    return { node: parent, offset: after ? index + 1 : index };
  };
  let seen = 0;
  for (let i = 0; i < list.length; i++) {
    const unit = present(list[i]);
    if (unit.nodeType === 3) {
      const node = unit as Text;
      if (target.offset <= seen + node.data.length) {
        return { node, offset: target.offset - seen };
      }
      seen += node.data.length;
      continue;
    }
    if (target.offset === seen) {
      return beside(unit as HTMLElement, false);
    }
    seen += 1;
    const next = list[i + 1];
    if (target.offset === seen && (!next || next.nodeType !== 3)) {
      return beside(unit as HTMLElement, true);
    }
  }
  const last = present(list[list.length - 1]);
  return last.nodeType === 3
    ? { node: last, offset: (last as Text).data.length }
    : beside(last as HTMLElement, true);
}

/** Puts the browser's selection on a model selection. Returns whether it changed anything. */
export function writeDomSelection(
  root: HTMLElement,
  blocks: readonly AndesRichTextBlock[],
  selection: AndesRichTextSelection,
): boolean {
  const anchor = modelPointToDom(root, blocks, selection.anchor);
  const focus = modelPointToDom(root, blocks, selection.focus);
  const live = root.ownerDocument.getSelection();
  if (!anchor || !focus || !live) {
    return false;
  }
  if (
    live.anchorNode === anchor.node &&
    live.anchorOffset === anchor.offset &&
    live.focusNode === focus.node &&
    live.focusOffset === focus.offset
  ) {
    return false;
  }
  live.setBaseAndExtent(anchor.node, anchor.offset, focus.node, focus.offset);
  return true;
}

/** Where the caret is drawn. An empty line has no box of its own, so its content gives it. */
function caretRect(node: Node, offset: number): DOMRect | undefined {
  const range = node.ownerDocument?.createRange();
  range?.setStart(node, offset);
  // Not every DOM measures a range.
  const rect = range?.getBoundingClientRect?.();
  if (rect?.height) {
    return rect;
  }
  const near = node.childNodes[offset] ?? node;
  const element = near.nodeType === 1 ? (near as Element) : near.parentElement;
  return element?.getBoundingClientRect();
}

/**
 * Scrolls the boxes around the caret, up to `limit`, until it shows. The browser does this by
 * itself only for what it types: a selection written from the model moves nothing.
 */
export function revealCaret(root: HTMLElement, limit: HTMLElement): void {
  const selection = root.ownerDocument.getSelection();
  const node = selection?.focusNode;
  const view = root.ownerDocument.defaultView;
  if (!selection || !node || !view || !root.contains(node)) {
    return;
  }
  const caret = caretRect(node, selection.focusOffset);
  if (!caret) {
    return;
  }
  for (
    let box = node.parentElement;
    box && box !== limit;
    box = box.parentElement
  ) {
    const style = view.getComputedStyle(box);
    const scrolls = /auto|scroll/.test(`${style.overflow} ${style.overflowY}`);
    if (!scrolls || box.scrollHeight <= box.clientHeight) {
      continue;
    }
    const frame = box.getBoundingClientRect();
    const below =
      caret.bottom + (parseFloat(style.paddingBottom) || 0) - frame.bottom;
    const above = frame.top + (parseFloat(style.paddingTop) || 0) - caret.top;
    if (below > 0) {
      box.scrollTop += below;
    } else if (above > 0) {
      box.scrollTop -= above;
    }
  }
}

/**
 * The runs a block's text element shows right now, read from the DOM. Used after an input method
 * (IME) composition, which the browser edits in place.
 */
export function readRunsFromDom(
  text: HTMLElement,
  atoms: readonly AndesRichTextRun[] = [],
): AndesRichTextRun[] {
  const runs: AndesRichTextRun[] = [];
  let previous: AndesRichTextRun | undefined;
  let atomIndex = 0;
  for (const unit of units(text)) {
    if (unit.nodeType !== 3) {
      // The chips are not edited by the input method: take them back from the model, in order.
      const atom = atoms[atomIndex];
      atomIndex += 1;
      if (atom) {
        runs.push(atom);
      }
      continue;
    }
    const node = unit as Text;
    let marks: AndesRichTextMark[] = [];
    let href: string | undefined;
    let found = false;
    let current: Node | null = node.parentNode;
    while (current && current !== text) {
      if (
        current.nodeType === 1 &&
        (current as Element).hasAttribute('data-rte-run')
      ) {
        const element = current as Element;
        marks = (element.getAttribute('data-marks') ?? '')
          .split(' ')
          .filter((mark): mark is AndesRichTextMark =>
            ANDES_RICH_TEXT_MARKS.includes(mark as AndesRichTextMark),
          );
        href = element.getAttribute('data-href') ?? undefined;
        found = true;
        break;
      }
      current = current.parentNode;
    }
    if (!found && previous) {
      marks = [...previous.marks];
    }
    const run = makeRun(
      stripAtomCharacters(node.data),
      marks,
      href,
      runStyleOf(current),
    );
    previous = run;
    runs.push(run);
  }
  return normalizeRuns(runs);
}
