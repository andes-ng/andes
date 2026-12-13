import { describe, expect, it } from 'vitest';

import { libDir, readLibFile, readTokensFile } from './source-file';

describe('source files of the library', () => {
  it('reads a file that sits in a component folder', () => {
    expect(readLibFile('alert', 'alert.css')).toContain(':host');
  });

  it('lists the files of a component folder', () => {
    expect(libDir('alert')).toEqual(
      expect.arrayContaining(['alert.ts', 'alert.css', 'index.ts']),
    );
  });

  it('reads a file of the tokens package', () => {
    expect(readTokensFile('theme.css')).toContain('--andes-');
  });

  it('fails naming the path when the file does not exist', () => {
    expect(() => readLibFile('alert', 'missing.css')).toThrow(
      'packages/ui/src/lib/alert/missing.css',
    );
  });
});
