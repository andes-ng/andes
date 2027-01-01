import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { REPO } from './lint-case';
import { publicApiSurface } from './source-checks';

const SNAPSHOT = join(REPO, 'tools/architecture/api/ui.api.txt');

describe('the public API of @andes-ng/ui changes only on purpose (P1)', () => {
  it('matches the committed snapshot', () => {
    const current = publicApiSurface(REPO);
    if (process.env['UPDATE_API'] === '1') {
      mkdirSync(dirname(SNAPSHOT), { recursive: true });
      writeFileSync(SNAPSHOT, current);
    }

    const committed = existsSync(SNAPSHOT)
      ? readFileSync(SNAPSHOT, 'utf8')
      : '';
    expect(
      current,
      'The public API changed. If that is intended, run `UPDATE_API=1 pnpm nx run architecture:architecture`, commit the snapshot and add a version plan (`pnpm nx release plan`).',
    ).toBe(committed);
  });

  it('lists a class with the members a consumer can touch', () => {
    const snapshot = publicApiSurface(REPO);

    expect(snapshot).toContain('class AndesButton\n');
    expect(snapshot).toContain(
      'entry @andes-ng/ui/mermaid\nfunction provideAndesMarkdownMermaid\n',
    );
    expect(snapshot).not.toMatch(/^ {2}\.(_|#|ɵ)/m);
  });
});
