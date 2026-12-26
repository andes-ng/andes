/** Marks the temporary page element the chart prints from. */
export const PRINT_ATTRIBUTE = 'data-andes-org-chart-print';

/** The frame that holds the printed page: in the document, so it can print, and nowhere on screen. */
const FRAME_STYLE = /* css */ `
  position: fixed;
  inline-size: 0;
  block-size: 0;
  border: 0;
`;

/** The page inside the frame holds the chart image alone, as large as fits without being cut. */
const PAGE_STYLE = /* css */ `
  html,
  body {
    margin: 0;
    padding: 0;
    --_paper: var(--andes-swatch-white, #ffffff);
    background: var(--_paper);
  }

  body {
    display: flex;
    align-items: center;
    justify-content: center;
    block-size: 100vh;
    overflow: hidden;
  }

  img {
    display: block;
    max-inline-size: 100%;
    max-block-size: 100%;
    inline-size: auto;
    block-size: auto;
    object-fit: contain;
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }
`;

/** `@page` takes no custom property, and its orientation follows the image. */
const pageRule = (landscape: boolean): string =>
  `@page { size: ${landscape ? 'landscape' : 'portrait'}; margin: 10mm; }`;

/**
 * Prints an image of the chart on one page. The image goes into the document of a temporary frame,
 * so no style of the application reaches the page and nothing on screen has to be hidden, in the
 * orientation that suits its shape. The frame is removed once the print dialog closes, and the
 * promise resolves then.
 */
export async function printOrgChartImage(
  document: Document,
  source: Blob,
  width: number,
  height: number,
): Promise<void> {
  const view = document.defaultView;
  if (!view || typeof view.print !== 'function') {
    return;
  }
  const url = URL.createObjectURL(source);
  const frame = document.createElement('iframe');
  frame.setAttribute(PRINT_ATTRIBUTE, '');
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  frame.style.cssText = FRAME_STYLE;
  document.body.append(frame);
  const page = frame.contentDocument;
  const target = frame.contentWindow;
  if (!page || !target) {
    frame.remove();
    URL.revokeObjectURL(url);
    return;
  }
  const image = page.createElement('img');
  image.alt = '';
  image.width = Math.max(Math.round(width), 1);
  image.height = Math.max(Math.round(height), 1);
  image.src = url;
  const style = page.createElement('style');
  style.textContent = PAGE_STYLE + pageRule(width >= height);
  page.head.append(style);
  page.body.append(image);

  return new Promise<void>((resolve) => {
    let done = false;
    // For a browser that never says the dialog closed.
    let fallback: ReturnType<typeof setTimeout> | undefined;
    const finish = () => {
      if (done) {
        return;
      }
      done = true;
      clearTimeout(fallback);
      target.removeEventListener('afterprint', finish);
      frame.remove();
      URL.revokeObjectURL(url);
      resolve();
    };
    target.addEventListener('afterprint', finish);
    const start = async () => {
      if (typeof image.decode === 'function') {
        try {
          await image.decode();
        } catch {
          // An image the browser cannot decode would print blank; the dialog still opens.
        }
      }
      try {
        // Some engines print the focused window, whatever `print` was called on.
        target.focus();
        target.print();
      } finally {
        // Browsers that block until the dialog closes are done by now; the rest send afterprint.
        if (!done) {
          fallback = setTimeout(finish, 120_000);
        }
      }
    };
    void start();
  });
}
