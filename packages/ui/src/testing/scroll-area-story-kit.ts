/**
 * What the scroll area stories share: the demo boxes and the sample data. Internal to the
 * stories: excluded from the library build in `tsconfig.lib.json`.
 */

export const SCROLL_AREA_STYLES = [
  `
  .box { box-sizing: border-box; width: 18rem; height: 14rem; border: 1px solid var(--andes-color-border); border-radius: var(--andes-radius-md); background: var(--andes-color-background); color: var(--andes-color-foreground); font-size: 0.875rem; line-height: 1.375rem; }
  .pad { padding: 0.75rem 1rem; }
  .row { padding: 0.375rem 0; border-block-end: 1px solid var(--andes-color-border); }
  .wide { display: flex; gap: 0.75rem; padding: 0.75rem; }
  .card { flex: none; width: 9rem; height: 6rem; display: grid; place-content: center; justify-items: center; gap: 0.5rem; border: 1px solid var(--andes-color-border); border-radius: var(--andes-radius-md); background: var(--andes-color-muted); }
  .grid { display: grid; grid-template-columns: repeat(12, 6rem); gap: 0.5rem; padding: 0.75rem; width: max-content; }
  .grid div { height: 3rem; display: grid; place-items: center; border-radius: var(--andes-radius-sm); background: var(--andes-color-muted); font-size: 0.75rem; }
  .gallery { display: flex; flex-wrap: wrap; gap: 2rem; align-items: flex-start; }
  .stack { display: flex; flex-direction: column; gap: 0.75rem; align-items: flex-start; }
  .actions { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .caption { margin: 0 0 0.25rem; font-size: 0.75rem; line-height: 1.25rem; color: var(--andes-color-muted-foreground); }
  .message { display: flex; gap: 0.5rem; align-items: flex-start; padding: 0.375rem 0; }
  .nav { display: flex; flex-direction: column; gap: 0.25rem; padding: 0.5rem; }
  `,
];

export const INVOICES = Array.from({ length: 30 }, (_, i) => ({
  id: i + 1,
  name: `Invoice INV-${1000 + i}`,
}));

export const CELLS = Array.from({ length: 12 * 14 }, (_, i) => i + 1);

/** The sentence shown under a story in the docs. */
export function about(story: string) {
  return { docs: { description: { story } } };
}
