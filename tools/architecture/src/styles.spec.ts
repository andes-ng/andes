import { join } from 'node:path';
import stylelint from 'stylelint';
import { describe, expect, it } from 'vitest';
import { FIXTURES, REPO } from './lint-case';
import { styleProofs } from './style-proofs';

/** The repository's own config, run over one tree. */
async function lintStyles(
  root: string,
): Promise<{ rule: string; where: string; text: string }[]> {
  const { results } = await stylelint.lint({
    configFile: join(REPO, 'stylelint.config.mjs'),
    files: [join(root, 'packages/*/src/**/*.{css,ts}')],
  });
  return results.flatMap((result) =>
    [...result.warnings, ...result.invalidOptionWarnings].map((warning) => ({
      rule: 'rule' in warning ? warning.rule : 'invalid-option',
      where: `${result.source?.replace(`${root}/`, '')}:${'line' in warning ? warning.line : 0}`,
      text: warning.text,
    })),
  );
}

describe.each(styleProofs)('$invariant · $case', (proof) => {
  it('names the rule on the case that breaks it', async () => {
    const reported = await lintStyles(join(FIXTURES, 'bad', proof.case));

    const rules = new Set(reported.map((entry) => entry.rule));
    for (const ruleId of proof.ruleIds) {
      expect(rules, `${ruleId} did not fire on bad/${proof.case}`).toContain(
        ruleId,
      );
    }
  });

  it('stays quiet on the case that follows it', async () => {
    expect(await lintStyles(join(FIXTURES, 'good', proof.case))).toEqual([]);
  });
});

describe('what the style rules reach', () => {
  it('reports !important wherever it is written: there is no exception', async () => {
    const reported = await lintStyles(join(FIXTURES, 'bad', 'c8-no-important'));

    expect(
      reported.filter((entry) => entry.rule === 'andes/no-important'),
    ).toHaveLength(4);
  });

  it('reports a split selector in a sheet and in inline styles', async () => {
    const reported = await lintStyles(
      join(FIXTURES, 'bad', 'c9-one-line-selector'),
    );

    expect(reported.map((entry) => entry.where).sort()).toEqual([
      'packages/ui/src/lib/card/card-inline.ts:2',
      'packages/ui/src/lib/card/card.css:1',
    ]);
  });

  it('reads a sheet a component injects from a string marked as CSS', async () => {
    const reported = await lintStyles(join(FIXTURES, 'bad', 'c5-named-values'));

    expect(reported.map((entry) => entry.where)).toContain(
      'packages/ui/src/lib/print/print.ts:3',
    );
  });
});

describe('the component styles of the repository', () => {
  it('proves every rule the stylelint config turns on', async () => {
    const proven = new Set(styleProofs.flatMap((proof) => proof.ruleIds));
    const config = await stylelint.resolveConfig(
      join(REPO, 'packages/ui/src/index.css'),
      { configFile: join(REPO, 'stylelint.config.mjs') },
    );

    expect(
      Object.keys(config?.rules ?? { 'no-config': true }).filter(
        (ruleId) => !proven.has(ruleId),
      ),
    ).toEqual([]);
  });

  it('break none of the rules', async () => {
    expect(await lintStyles(REPO)).toEqual([]);
  });
});
