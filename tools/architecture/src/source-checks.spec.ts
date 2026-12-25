import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { REPO } from './lint-case';
import {
  a11yGateViolations,
  commentViolations,
  componentViolations,
  cssViolations,
  deepImportViolations,
  publicNameViolations,
} from './source-checks';

const temporary: string[] = [];

/** A throwaway workspace holding only the given files, so a check can be shown to fail. */
function workspace(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'andes-arch-'));
  temporary.push(root);
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  return root;
}

afterEach(() => {
  for (const dir of temporary.splice(0))
    rmSync(dir, { recursive: true, force: true });
});

describe('the repository follows the source conventions', () => {
  it('has no authorship tags and no commented-out code', () => {
    expect(commentViolations(REPO)).toEqual([]);
  });

  it('reaches another component only through its barrel', () => {
    expect(deepImportViolations(REPO)).toEqual([]);
  });

  it('gives every component folder a barrel, a spec and a story', () => {
    expect(componentViolations(REPO)).toEqual([]);
  });

  it('prefixes every public name with Andes', () => {
    expect(publicNameViolations(REPO)).toEqual([]);
  });

  it('reads colors through custom properties and puts no margin on a host', () => {
    expect(cssViolations(REPO)).toEqual([]);
  });

  it('audits every story for accessibility in CI, with nothing switched off', () => {
    expect(a11yGateViolations(REPO)).toEqual([]);
  });
});

describe('each source check fails on a file that breaks it', () => {
  it('L2 names an authorship tag and commented-out code', () => {
    const root = workspace({
      'packages/ui/src/lib/a/a.ts':
        '/** @author someone */\n// const old = 1;\nexport const a = 1;\n',
    });

    expect(commentViolations(root)).toHaveLength(2);
  });

  it('A2 names an import that reaches inside another component', () => {
    const root = workspace({
      'packages/ui/src/lib/badge/badge.ts':
        "import { x } from '../button/button';\nexport const b = x;\n",
      'packages/ui/src/lib/button/button.ts': 'export const x = 1;\n',
      'packages/ui/src/lib/button/index.ts': "export * from './button';\n",
    });

    expect(deepImportViolations(root)).toEqual([
      expect.stringContaining("imports '../button/button'"),
    ]);
  });

  it('A2 accepts the barrel, an import inside the component and the shared test helpers', () => {
    const root = workspace({
      'packages/ui/src/lib/badge/badge.ts':
        "import { x } from '../button';\nimport { y } from './inner/y';\nimport { z } from '../../testing/z';\nexport const b = [x, y, z];\n",
      'packages/ui/src/lib/badge/inner/y.ts': 'export const y = 1;\n',
      'packages/ui/src/lib/button/index.ts': 'export const x = 1;\n',
      'packages/ui/src/testing/z.ts': 'export const z = 1;\n',
    });

    expect(deepImportViolations(root)).toEqual([]);
  });

  it('S1 names a component folder without a barrel, a spec or a story', () => {
    const root = workspace({
      'packages/ui/src/lib/card/card.ts': 'export const c = 1;\n',
      'packages/ui/src/lib/palette/index.ts': 'export const p = 1;\n',
      'packages/ui/src/lib/palette/palette.spec.ts': '',
    });

    expect(componentViolations(root)).toEqual([
      'packages/ui/src/lib/card lacks a barrel (index.ts), a spec, a story',
    ]);
  });

  it('C1 names a literal color in a property and a margin on the host', () => {
    const root = workspace({
      'packages/ui/src/lib/tag/tag.css':
        ':host {\n  --andes-tag-bg: #fff;\n  margin-inline: 4px;\n  color: #fff;\n}\n.icon {\n  margin-inline-end: 4px;\n  background: rgb(0 0 0);\n  border-color: var(--andes-tag-bg);\n}\n',
    });

    expect(cssViolations(root)).toEqual([
      expect.stringContaining('margin-inline on :host'),
      expect.stringContaining('color: #fff is a literal color'),
      expect.stringContaining('background: rgb(0 0 0) is a literal color'),
    ]);
  });

  it('V1 names a gate that does not block and a story that switches the audit off', () => {
    const root = workspace({
      'packages/ui/.storybook/preview.ts': "a11y: { test: 'todo' },\n",
      '.github/workflows/verify.yml': 'needs: [quality, build]\n',
      'packages/ui/src/lib/a/a.stories.ts':
        "parameters: { a11y: { disable: true } },\nconfig: { rules: [{ id: 'x', enabled: false }] },\n",
    });

    expect(a11yGateViolations(root)).toEqual([
      expect.stringContaining("test: 'error'"),
      expect.stringContaining('test-a11y ui'),
      expect.stringContaining('a11y-gate-proof.sh'),
      expect.stringContaining('a.stories.ts:1'),
      expect.stringContaining('a.stories.ts:2'),
    ]);
  });

  it('A3 names a public export without the Andes prefix', () => {
    const root = workspace({
      'packages/ui/src/index.ts':
        'export const AndesThing = 1;\nexport const provideAndesThing = 3;\nexport const resolveThing = 2;\n',
    });

    expect(publicNameViolations(root)).toEqual([
      expect.stringContaining('resolveThing'),
    ]);
  });
});
