import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FIXTURES, REPO } from './lint-case';

const CONFIG = join(REPO, '.dependency-cruiser.cjs');

function cruise(
  cwd: string,
  targets: string[],
  tsConfig: string,
): { status: number | null; output: string } {
  const bin = join(REPO, 'node_modules/.bin/depcruise');
  const run = spawnSync(
    bin,
    [
      ...targets,
      '--config',
      CONFIG,
      '--ts-config',
      tsConfig,
      '--output-type',
      'err',
    ],
    {
      cwd,
      encoding: 'utf8',
    },
  );
  return { status: run.status, output: `${run.stdout}${run.stderr}` };
}

describe('dependency-cruiser guards the import graph', () => {
  it('finds no violation in the repository', () => {
    const run = cruise(REPO, ['packages'], 'tsconfig.base.json');

    expect(run.output).not.toMatch(/error/);
    expect(run.status).toBe(0);
  });

  it('names the cycle on the case that breaks F4', () => {
    const run = cruise(
      join(FIXTURES, 'bad/f4-import-cycle'),
      ['packages'],
      'tsconfig.json',
    );

    expect(run.output).toContain('no-circular');
    expect(run.status).not.toBe(0);
  });

  it('stays quiet on the case that follows F4', () => {
    const run = cruise(
      join(FIXTURES, 'good/f4-import-cycle'),
      ['packages'],
      'tsconfig.json',
    );

    expect(run.status).toBe(0);
  });
});
