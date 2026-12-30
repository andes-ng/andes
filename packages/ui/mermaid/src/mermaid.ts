import type { AndesMarkdownDrawing } from '@andes-ng/ui';

/** The part of the diagram library the adapter uses, so none of its types reach the public API. */
export interface DiagramLibrary {
  initialize(config: Record<string, unknown>): void;
  render(id: string, source: string): Promise<{ readonly svg: string }>;
}

const COLORS = {
  background: ['--andes-color-background', '#ffffff'],
  primaryColor: ['--andes-color-muted', '#f1f5f9'],
  primaryTextColor: ['--andes-color-foreground', '#0f172a'],
  primaryBorderColor: ['--andes-color-border', '#d1d5db'],
  lineColor: ['--andes-color-foreground', '#0f172a'],
  textColor: ['--andes-color-foreground', '#0f172a'],
} as const;

/** The colors of the theme around `target`, resolved to values the library can compute with. */
function themeVariables(target: HTMLElement): Record<string, string> {
  const probe = target.ownerDocument.createElement('span');
  target.append(probe);
  const view = target.ownerDocument.defaultView;
  const variables: Record<string, string> = {};
  for (const [name, [token, fallback]] of Object.entries(COLORS)) {
    probe.style.color = `var(${token}, ${fallback})`;
    variables[name] = view?.getComputedStyle(probe).color || fallback;
  }
  probe.remove();
  return variables;
}

/**
 * The drawing as an image: a browser runs no script and follows no link inside one, so nothing
 * written in the document can act on the page. The library sizes its output to its container;
 * the image needs the size of the drawing itself.
 */
function picture(svg: string, document: Document): HTMLImageElement {
  const box = /viewBox="([^"]*)"/.exec(svg)?.[1]?.split(' ') ?? [];
  const [, , width, height] = box;
  const sized =
    width && height
      ? svg.replace('width="100%"', `width="${width}" height="${height}"`)
      : svg;
  const image = document.createElement('img');
  image.alt = '';
  image.style.maxWidth = '100%';
  image.style.height = 'auto';
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sized)}`;
  return image;
}

export function mermaidDrawing(
  load: () => Promise<DiagramLibrary>,
): AndesMarkdownDrawing {
  let drawings = 0;
  // The library keeps its configuration in a global, so one drawing is made at a time.
  let queue: Promise<unknown> = Promise.resolve();

  async function draw(source: string, target: HTMLElement): Promise<void> {
    const library = await load();
    library.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      suppressErrorRendering: true,
      htmlLabels: false,
      flowchart: { htmlLabels: false },
      theme: 'base',
      themeVariables: themeVariables(target),
    });
    const { svg } = await library.render(`andes-diagram-${++drawings}`, source);
    target.append(picture(svg, target.ownerDocument));
  }

  return {
    language: 'mermaid',
    draw(source, target) {
      const next = queue.then(() => draw(source, target));
      queue = next.catch(() => undefined);
      return next;
    },
  };
}
