/**
 * Reads a component stylesheet as if every literal color and shadow a custom property holds were
 * written where the rule reads it.
 *
 * Why this exists: component CSS keeps a literal color out of the properties that paint
 * (`color: var(--andes-x-fg)`, never `color: #fff`) and defines it once on the host
 * (`--andes-x-fg: #fff`). A spec that guards the painted value of a rule - the token it reads and
 * the fallback behind it - resolves the sheet with this first, so its assertion still compares the
 * value that reaches the screen instead of the indirection.
 *
 * Only a custom property whose value is a literal (a hex color or a color function, alone or in a
 * shadow list) and holds no `var()` is resolved; a hook that is itself built from other
 * properties stays as written.
 *
 * Internal to the unit tests: excluded from the library build in `tsconfig.lib.json`.
 */

const LITERAL =
  /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(\s*[\d.]/;

/** The index of the parenthesis closing the one opened at `open`. */
function closing(text: string, open: number): number {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === '(') {
      depth++;
    } else if (text[i] === ')' && --depth === 0) {
      return i;
    }
  }
  return text.length - 1;
}

/**
 * Rewrites every `var(...)` call on one line, spaces inside the parentheses trimmed, and a call
 * that reads only one of `literals` is replaced by that literal.
 */
function rewriteVarCalls(text: string, literals: Map<string, string>): string {
  let out = '';
  let i = 0;
  while (i < text.length) {
    const start = text.indexOf('var(', i);
    if (start < 0) {
      break;
    }
    const end = closing(text, start + 3);
    const inner = text
      .slice(start + 4, end)
      .replace(/\s+/g, ' ')
      .trim();
    const literal = literals.get(inner);
    out +=
      text.slice(i, start) +
      (literal ?? 'var(' + rewriteVarCalls(inner, literals) + ')');
    i = end + 1;
  }
  return out + text.slice(i);
}

export function resolveLiteralVars(css: string): string {
  const literals = new Map<string, string>();
  for (const match of css.matchAll(/(--[\w-]+)\s*:\s*([^;{}]+);/g)) {
    const name = match[1];
    const value = match[2]?.replace(/\s+/g, ' ').trim();
    if (name && value && LITERAL.test(value) && !value.includes('var(')) {
      literals.set(name, value);
    }
  }
  return rewriteVarCalls(css, literals);
}
