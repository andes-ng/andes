import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Finds a source file from the workspace root, never from the spec's own URL.
 *
 * Why this exists: with coverage on, the test builder bundles every spec into a chunk at the
 * workspace root, so `import.meta.url` no longer names the spec and a path built from it points
 * at the wrong folder. The runner always starts at the workspace root, so a path from there is
 * the same with and without coverage.
 *
 * Internal to the unit tests: excluded from the library build in `tsconfig.lib.json`.
 */
const LIB = 'packages/ui/src/lib';
const TOKENS = 'packages/tokens/src';

function read(path: string): string {
  return readFileSync(join(process.cwd(), path), 'utf-8');
}

/** The text of `file` inside the component folder `lib/<folder>`. */
export function readLibFile(folder: string, file: string): string {
  return read(`${LIB}/${folder}/${file}`);
}

/** The names of the files directly inside the component folder `lib/<folder>`. */
export function libDir(folder: string): string[] {
  return readdirSync(join(process.cwd(), LIB, folder));
}

/** The text of `file` inside the tokens package source, such as `theme.css`. */
export function readTokensFile(file: string): string {
  return read(`${TOKENS}/${file}`);
}
