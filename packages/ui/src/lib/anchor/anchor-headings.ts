/** Turns the headings of a page region into anchor items, nested by heading level. */

import type { AndesAnchorItem } from './anchor-token';

/**
 * The items for the elements `selector` matches inside `root`, in document order. A heading
 * without an `id` is given one made from its text, because a link needs a target. Headings with
 * no text, and any inside `skip` (the anchor itself), are left out.
 */
export function andesAnchorHeadingItems(
  root: Element,
  selector: string,
  skip: Element,
): AndesAnchorItem[] {
  const items: AndesAnchorItem[] = [];
  const open: { level: number; item: AndesAnchorItem }[] = [];
  for (const heading of Array.from(root.querySelectorAll(selector))) {
    const title = heading.textContent?.replace(/\s+/g, ' ').trim();
    if (!title || skip.contains(heading)) {
      continue;
    }
    heading.id ||= freeId(heading.ownerDocument, title);
    const item = { key: heading.id, href: `#${heading.id}`, title };
    // `H2` is level 2; anything that is not a heading element sits at the top level.
    const level = Number(heading.tagName.slice(1)) || 1;
    while ((open.at(-1)?.level ?? 0) >= level) {
      open.pop();
    }
    const parent = open.at(-1)?.item;
    if (parent) {
      (parent.children ??= []).push(item);
    } else {
      items.push(item);
    }
    open.push({ level, item });
  }
  return items;
}

/** A readable id from the title that nothing else in the document uses. */
function freeId(doc: Document, title: string): string {
  const slug =
    title
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-|-$/g, '') || 'section';
  let id = slug;
  for (let count = 2; doc.getElementById(id); count++) {
    id = `${slug}-${count}`;
  }
  return id;
}
