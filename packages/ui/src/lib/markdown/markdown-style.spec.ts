import { resolve } from 'node:path';

import { atRule } from '../../testing/at-rule';
import { readSource } from '../../testing/source-file';

/*
  The unit-test DOM measures nothing, so these read the stylesheets and pin the
  declarations the alignment depends on.
*/

function readStylesheet(name: string): string {
  const candidates = [
    resolve(process.cwd(), 'packages/ui/src/lib', name),
    resolve(process.cwd(), 'src/lib', name),
  ];
  for (const path of candidates) {
    try {
      return readSource(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    } catch {
      // Try the next location: the runner's working directory differs per setup.
    }
  }
  throw new Error(`Cannot read ${name} from ${candidates.join(' or ')}`);
}

/** The declarations of the first rule that starts with `selector`, on one line. */
const rule = (css: string, selector: string) =>
  atRule(css, `${selector} {`).replace(/\s+/g, ' ');

describe('Markdown alignment contract', () => {
  const inlines = readStylesheet('markdown/markdown-inlines.css');
  const blocks = readStylesheet('markdown/markdown-blocks.css');

  it('lays the new tab mark out as a box, so its drawing is not clipped', () => {
    expect(rule(inlines, '.andes-markdown__external')).toContain(
      'display: inline-flex',
    );
  });

  it('lays the heading link icon out as a box, so its drawing is not clipped', () => {
    expect(rule(blocks, '.andes-markdown__anchor ng-icon')).toContain(
      'display: inline-flex',
    );
  });

  it('centers a task checkbox on the first line of its item', () => {
    expect(rule(blocks, '.andes-markdown__task')).toContain(
      'margin-block-start: calc((1lh - 1.375rem) / 2)',
    );
  });

  it('leaves only the eye on a preview mask too narrow for its label', () => {
    const image = readStylesheet('image/image.css');

    expect(rule(image, '.andes-image__mask')).toContain(
      'container-type: inline-size',
    );
    expect(atRule(image, '@container (max-width: 6rem)')).toContain(
      '.andes-image__mask-text',
    );
  });
});
