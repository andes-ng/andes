import { describe, expect, it } from 'vitest';
import { lintCase } from './lint-case';
import { proofs } from './proofs';

/**
 * A rule that has never failed has never been shown to work. Each rule runs on a case that breaks it
 * on purpose and must name it, then on a case that follows it and must stay quiet.
 */
describe.each(proofs)('$invariant · $case', (proof) => {
  it('names the rule on the case that breaks it', async () => {
    const reported = await lintCase('bad', proof.case);

    const ruleIds = new Set(reported.map((entry) => entry.ruleId));
    for (const ruleId of proof.ruleIds) {
      expect(ruleIds, `${ruleId} did not fire on bad/${proof.case}`).toContain(
        ruleId,
      );
    }
  });

  it('stays quiet on the case that follows it', async () => {
    const reported = await lintCase('good', proof.case);

    expect(reported).toEqual([]);
  });
});
