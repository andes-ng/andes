/**
 * Paints the search matches with the browser's custom highlights: ranges drawn over the text
 * without a node, an attribute or a style being added to it, so nothing of a search can reach the
 * value, the exported HTML or the undo history. The registry is one per document, so the editors of
 * a page share the two highlights and each one adds and takes away only its own ranges.
 */
const MATCHES = 'andes-rte-find';
const CURRENT = 'andes-rte-find-current';

export class AndesRichTextHighlighter {
  private painted: { highlight: Highlight; range: Range }[] = [];

  paint(
    view: (Window & typeof globalThis) | null,
    matches: readonly Range[],
    current: Range | null,
  ): void {
    this.clear();
    // Older browsers search and walk the matches all the same, without the paint.
    const registry = view?.CSS?.highlights;
    if (!registry) return;
    const named = (name: string, priority: number): Highlight => {
      let highlight = registry.get(name);
      if (!highlight) {
        highlight = new view.Highlight();
        highlight.priority = priority;
        registry.set(name, highlight);
      }
      return highlight;
    };
    const add = (highlight: Highlight, range: Range): void => {
      highlight.add(range);
      this.painted.push({ highlight, range });
    };
    const all = named(MATCHES, 0);
    for (const range of matches) add(all, range);
    const active = named(CURRENT, 1);
    if (current) add(active, current);
  }

  clear(): void {
    for (const { highlight, range } of this.painted) highlight.delete(range);
    this.painted = [];
  }
}
