/** Sample content the anchor stories share; never published. */

export const anchorFrame =
  'font-size: 0.875rem; line-height: 1.375rem; color: var(--andes-color-foreground, #0f172a); font-family: var(--andes-font-family, system-ui), sans-serif;';
export const anchorRow = `display: flex; gap: 24px; align-items: flex-start; ${anchorFrame}`;
/* The list above its panel: apart, so the list's own line doesn't read as a second panel border.
   A grid rather than a column flex, which would override the panel's height. */
export const anchorStack = `display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; ${anchorFrame}`;
export const anchorScroller = `height: 360px; overflow: auto; position: relative; flex: 1; border: 1px solid var(--andes-color-border, #d1d5db); border-radius: var(--andes-radius-md, 0.375rem); padding: 0 16px; background: var(--andes-color-background, #fff); ${anchorFrame}`;

const COPY =
  'Approval steps, document numbering, tax codes and warehouse rules are set up here. Scroll the panel to see the link of the section being read follow along.';

export interface AnchorStorySection {
  id: string;
  title: string;
  level?: 2 | 3;
}

export function anchorSections(
  entries: readonly AnchorStorySection[],
  height = 240,
): string {
  return entries
    .map(
      ({ id, title, level = 2 }) => `
      <section id="${id}" style="min-height: ${height}px; padding-top: 16px;">
        <h${level} style="margin: 0 0 8px; font-size: 1rem; line-height: 1.5rem; font-weight: 600;">${title}</h${level}>
        <p style="margin: 0; color: var(--andes-color-muted-foreground, #5f6f86);">${COPY}</p>
      </section>`,
    )
    .join('');
}

/** A region the keyboard can scroll, which a scrolling panel has to be. */
export function anchorPanel(
  content: string,
  name: string,
  style = anchorScroller,
): string {
  return `<div #scroller role="region" aria-label="${name}" tabindex="0" style="${style}">${content}</div>`;
}
