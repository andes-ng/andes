import type { Proof } from './proofs';

/**
 * The CSS counterpart of `proofs.ts`: one entry per invariant a stylelint rule enforces. `bad/<case>`
 * breaks it and must be reported under every `ruleIds` entry; `good/<case>` follows it.
 */
export const styleProofs: readonly Proof[] = [
  {
    invariant: 'C1',
    case: 'c1-css-color-and-margin',
    ruleIds: ['andes/color-from-token', 'andes/no-host-margin'],
  },
  {
    invariant: 'C2',
    case: 'c2-transition-all',
    ruleIds: ['andes/no-transition-all'],
  },
  {
    invariant: 'C3',
    case: 'c3-visible-focus',
    ruleIds: ['andes/visible-focus'],
  },
  {
    invariant: 'C4',
    case: 'c4-reduced-motion',
    ruleIds: ['andes/reduced-motion'],
  },
  {
    invariant: 'C5',
    case: 'c5-named-values',
    ruleIds: [
      'andes/duration-from-token',
      'andes/z-index-from-token',
      'andes/length-from-token',
      'andes/repeated-literal',
    ],
  },
  { invariant: 'C6', case: 'c6-hover-media', ruleIds: ['andes/hover-media'] },
  {
    invariant: 'C7',
    case: 'c7-scoped-styles',
    ruleIds: ['andes/scoped-ng-deep', 'andes/scoped-unencapsulated'],
  },
  { invariant: 'C8', case: 'c8-no-important', ruleIds: ['andes/no-important'] },
  {
    invariant: 'C9',
    case: 'c9-one-line-selector',
    ruleIds: ['andes/one-line-selector'],
  },
];
