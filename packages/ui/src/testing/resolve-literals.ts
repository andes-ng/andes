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

/**
 * A `--_value-*` property: the name a component gives a duration, length or layer no token holds,
 * so that no declaration writes one. It has one value in a sheet, however often it is defined.
 */
const NAMED_VALUE = /[ \t]*(--_value-[\w-]+)\s*:\s*([^;{}]+);\n?/g;

/** `var( a )`, as a formatter wraps a long value, read as `var(a)`. */
const tight = (text: string): string =>
  text.replace(/\(\s+/g, '(').replace(/\s+\)/g, ')');

/**
 * Drops the `@media (hover: hover)` wrappers, keeping the rules inside them. A value wrapped only
 * because the wrapper indents it is closed up again.
 */
function unwrapHover(css: string): string {
  const open = '@media (hover: hover) {';
  let out = css;
  for (let at = out.indexOf(open); at !== -1; at = out.indexOf(open)) {
    let depth = 0;
    let close = at + open.length - 1;
    for (; close < out.length; close++) {
      if (out[close] === '{') {
        depth++;
      } else if (out[close] === '}' && --depth === 0) {
        break;
      }
    }
    out =
      out.slice(0, at) +
      tight(out.slice(at + open.length, close)) +
      out.slice(close + 1);
  }
  return out;
}

/** The token families that only name a value; what a spec guards is the value. */
const SCALE =
  /^--andes-(?:space|radius|size|px|em|font-size|line-height|text-line-height|font-weight|motion-duration|motion-ease|swatch|shadow-popup|shadow-raised|shadow-chip|filter-shadow|z-index-(?:raised|lifted|behind|stack|pinned))(?![a-z])/;

/**
 * A sheet, or one value, with every read of a scale token replaced by its fallback, which is the
 * token's own value: `var(--andes-space-2, 0.5rem)` reads as `0.5rem`. Which token a declaration
 * reads is what the style rules check, not the specs.
 */
function withoutScaleReads(css: string): string {
  let out = '';
  let from = 0;
  const call = /var\(\s*(--andes-[\w-]+)\s*,/g;
  for (let match = call.exec(css); match; match = call.exec(css)) {
    if (!SCALE.test(match[1] ?? '')) {
      continue;
    }
    const end = closing(css, match.index + 3);
    out +=
      css.slice(from, match.index) +
      plain(css.slice(call.lastIndex, end).trim());
    from = end + 1;
    call.lastIndex = from;
  }
  return (out + css.slice(from)).replace(
    /calc\(\s*-1 \* (\d*\.?\d+(?:px|rem|em|ms|s))\s*\)/g,
    '-$1',
  );
}

/**
 * {@link withoutScaleReads} over each declaration, so a `calc(` or `var(` the formatter wrapped
 * around a scale token reads as one line once the token is gone. Untouched text stays as written.
 */
export function plain(css: string): string {
  return css
    .split(/([;{}])/)
    .map((part) => {
      const read = withoutScaleReads(part);
      if (read === part) {
        return part;
      }
      const lead = /^\s*/.exec(part)?.[0] ?? '';
      return lead + tight(read.trim().replace(/\s+/g, ' '));
    })
    .join('');
}

/**
 * The sheet as a pointer device reads it, with the values written where they are used: hover
 * rules sit under the hover query and some values are named in a `--_value-*` property, and a spec
 * that guards the painted value compares neither indirection.
 */
export function asAuthored(css: string): string {
  const values = new Map<string, string>();
  const unnamed = css.replace(
    NAMED_VALUE,
    (_whole, name: string, value: string) => {
      values.set(name, tight(value.replace(/\s+/g, ' ').trim()));
      return '';
    },
  );
  return plain(
    unwrapHover(unnamed).replace(
      /var\(\s*(--_value-[\w-]+)\s*\)/g,
      (whole, name: string) => values.get(name) ?? whole,
    ),
  );
}
