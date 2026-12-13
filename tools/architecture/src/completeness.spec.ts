import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PACKAGE_DIRS, FIXTURES, REPO, rulesFor } from './lint-case';
import { proofs } from './proofs';

const invariants = readFileSync(join(REPO, 'docs/INVARIANTS.md'), 'utf8');
const [enforced = '', notEnforced = ''] = invariants.split(
  '## Not enforced yet',
);
const rows = (text: string): { id: string; check: string }[] =>
  text
    .split('\n')
    .map((line) =>
      /^\|\s*([A-Z][0-9]+[a-z]?)\s*\|.*\|\s*(.+?)\s*\|\s*$/.exec(line),
    )
    .filter((match): match is RegExpExecArray => match !== null)
    .map((match) => ({ id: match[1] as string, check: match[2] as string }));

/** Every rule the package configs turn on, read from a throwaway tree that holds all five packages. */
function configuredRules(): string[] {
  const configs = rulesFor(join(FIXTURES, 'complete'));
  return configs
    .flatMap((config) => Object.entries(config.rules ?? {}))
    .filter(
      ([, level]) =>
        ![0, 'off'].includes(
          (Array.isArray(level) ? level[0] : level) as string | number,
        ),
    )
    .map(([ruleId]) => ruleId);
}

describe('no rule ships unproven (Q7)', () => {
  it('has a breaking and a following case for every proof', () => {
    for (const proof of proofs) {
      expect(
        existsSync(join(FIXTURES, 'bad', proof.case)),
        `bad/${proof.case}`,
      ).toBe(true);
      expect(
        existsSync(join(FIXTURES, 'good', proof.case)),
        `good/${proof.case}`,
      ).toBe(true);
    }
  });

  it('proves every rule that eslint/*.mjs turns on', () => {
    const proven = new Set(proofs.flatMap((proof) => proof.ruleIds));

    expect([
      ...new Set(configuredRules().filter((ruleId) => !proven.has(ruleId))),
    ]).toEqual([]);
  });

  it('reads the rules of all five packages', () => {
    expect(Object.keys(PACKAGE_DIRS)).toHaveLength(5);
    expect(configuredRules().length).toBeGreaterThan(20);
  });
});

describe('docs/INVARIANTS.md matches the checks', () => {
  it('lists every proven invariant as enforced', () => {
    const listed = new Set(rows(enforced).map((row) => row.id));

    expect(
      proofs.map((proof) => proof.invariant).filter((id) => !listed.has(id)),
    ).toEqual([]);
  });

  it('names an existing check for every enforced invariant', () => {
    const proven = new Set(proofs.map((proof) => proof.invariant));
    const missing = rows(enforced)
      .filter((row) => !proven.has(row.id))
      .filter((row) => {
        const specs = [...row.check.matchAll(/`([\w-]+\.spec\.ts)`/g)].map(
          (m) => m[1] as string,
        );
        const external =
          /`(nx typecheck|nx run-many -t test-coverage|@nx\/enforce-module-boundaries|tsconfig\.base\.json|\.dependency-cruiser\.cjs|scripts\/package-check\.sh)/.test(
            row.check,
          );
        return (
          !external &&
          (specs.length === 0 ||
            !specs.every((s) =>
              existsSync(join(REPO, 'tools/architecture/src', s)),
            ))
        );
      })
      .map((row) => row.id);

    expect(missing).toEqual([]);
  });

  it('keeps an invariant either enforced or not enforced, never both', () => {
    const both = rows(enforced).filter((row) =>
      rows(notEnforced).some((other) => other.id === row.id),
    );

    expect(both).toEqual([]);
  });
});

describe('the coverage floor is set in every package (X2)', () => {
  const FLOORS = ['statements', 'branches', 'functions', 'lines'];

  it.each(['ui', 'primitives', 'testing'])(
    '%s has a test-coverage target with a floor for every measure',
    (name) => {
      const project = JSON.parse(
        readFileSync(join(REPO, 'packages', name, 'project.json'), 'utf8'),
      ) as {
        targets: Record<
          string,
          { options?: { coverageThresholds?: Record<string, number> } }
        >;
      };
      const floor =
        project.targets['test-coverage']?.options?.coverageThresholds;

      expect(
        FLOORS.filter((measure) => !((floor?.[measure] ?? 0) > 0)),
      ).toEqual([]);
    },
  );

  it('tokens sets a floor for every measure in its vitest config', () => {
    const config = readFileSync(
      join(REPO, 'packages/tokens/vitest.config.mts'),
      'utf8',
    );
    const thresholds = /thresholds:\s*\{([^}]*)\}/.exec(config)?.[1] ?? '';

    expect(FLOORS.filter((measure) => !thresholds.includes(measure))).toEqual(
      [],
    );
  });
});
