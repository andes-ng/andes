import { readFileSync } from 'node:fs';
import { must } from '../../testing/must';
import { plain } from '../../testing/resolve-literals';

/*
 * The states of the day chip of the year views, as the CSS declares them (the three local
 * variables --_chip-bg, --_chip-fg and --_chip-mark, set by state selectors), resolved the way the
 * cascade does (a rule with more states wins over one with fewer, then the later one) against the
 * theme tokens of the light and of the dark theme, and checked for contrast: the text on its
 * background 4.5:1, the mark on it 3:1, in every state and every combination of states.
 */

const css = plain(
  readFileSync('packages/ui/src/lib/event-calendar/event-calendar.css', 'utf8'),
).replace(/\/\*[\s\S]*?\*\//g, '');
const theme = readFileSync('packages/tokens/src/theme.css', 'utf8');

interface Rgba {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  readonly a: number;
}

const hex = (value: string): Rgba => {
  const h = value.replace('#', '');
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
    a: 1,
  };
};

/** The color tokens of a theme: the light block comes first, the dark block starts at its background. */
function tokens(dark: boolean): Record<string, Rgba> {
  const start = theme.indexOf('--andes-color-background: #0f172a');
  const block = dark ? theme.slice(start) : theme.slice(0, start);
  const found: Record<string, Rgba> = {};
  for (const match of block.matchAll(
    /--andes-color-([a-z-]+):\s*(#[0-9a-fA-F]{6});/g,
  )) {
    // The first declaration of the block wins (the dark block repeats a few for other selectors).
    found[must(match[1])] ??= hex(must(match[2]));
  }
  return found;
}

function split(args: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const char of args) {
    if (char === '(') depth++;
    if (char === ')') depth--;
    if (char === ',' && depth === 0) {
      parts.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  parts.push(current.trim());
  return parts;
}

function evaluate(expression: string, t: Record<string, Rgba>): Rgba {
  const value = expression.trim();
  if (value === 'transparent') {
    return { r: 0, g: 0, b: 0, a: 0 };
  }
  if (value === '#000000') {
    return { r: 0, g: 0, b: 0, a: 1 };
  }
  const named = /^var\(--andes-color-([a-z-]+)\)$/.exec(value);
  if (named) {
    return must(t[must(named[1])]);
  }
  const own = /^var\((--[a-z_-]+)(?:,\s*([\s\S]*))?\)$/.exec(value);
  if (own) {
    const aliases: Record<string, string> = {
      '--_today': 'var(--andes-color-primary)',
      '--_selection':
        'color-mix(in srgb, var(--andes-color-primary) 18%, transparent)',
    };
    const token = /^--andes-color-([a-z-]+)$/.exec(must(own[1]));
    if (token && t[must(token[1])]) {
      return must(t[must(token[1])]);
    }
    if (aliases[must(own[1])]) {
      return evaluate(must(aliases[must(own[1])]), t);
    }
    if (own[2]) {
      return evaluate(own[2], t);
    }
  }
  const mix = /^color-mix\(in srgb,([\s\S]*)\)$/.exec(value);
  if (mix) {
    const [first, second] = split(must(mix[1]));
    const firstPercent = /\s(\d+)%$/.exec(must(first));
    const weight = Number(firstPercent?.[1] ?? 50) / 100;
    const a = evaluate(must(first).replace(/\s\d+%$/, ''), t);
    const b = evaluate(must(second), t);
    const alpha = a.a * weight + b.a * (1 - weight);
    const channel = (x: number, y: number) =>
      alpha === 0 ? 0 : (x * a.a * weight + y * b.a * (1 - weight)) / alpha;
    return {
      r: channel(a.r, b.r),
      g: channel(a.g, b.g),
      b: channel(a.b, b.b),
      a: alpha,
    };
  }
  throw new Error(`Cannot resolve ${value}`);
}

const over = (top: Rgba, under: Rgba): Rgba => ({
  r: top.r * top.a + under.r * (1 - top.a),
  g: top.g * top.a + under.g * (1 - top.a),
  b: top.b * top.a + under.b * (1 - top.a),
  a: 1,
});

const luminance = ({ r, g, b }: Rgba): number => {
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};

const contrast = (a: Rgba, b: Rgba): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (must(hi) + 0.05) / (must(lo) + 0.05);
};

interface StateRule {
  readonly states: readonly string[];
  readonly declarations: Readonly<Record<string, string>>;
  readonly order: number;
}

/** Every rule of the chip that sets one of its variables, with the states of its selector. */
function chipRules(): StateRule[] {
  const rules: StateRule[] = [];
  let order = 0;
  for (const match of css.matchAll(
    /\.andes-event-calendar__mini-day((?:\[[^\]]+\]|:not\(\[[^\]]+\]\)|:[a-z-]+)*)\s*\{([^}]*)\}/g,
  )) {
    const declarations: Record<string, string> = {};
    for (const d of must(match[2]).matchAll(
      /--_chip-(bg|fg|mark):\s*([^;]+);/g,
    )) {
      declarations[must(d[1])] = must(d[2])
        .replace(/\s+/g, ' ')
        .replace(/\(\s+/g, '(')
        .replace(/\s+\)/g, ')')
        .trim();
    }
    if (!Object.keys(declarations).length) {
      continue;
    }
    const states = [
      ...must(match[1]).matchAll(
        /\[data-([a-z]+)\]|:not\(\[data-outside\]\)|:([a-z-]+)/g,
      ),
    ].map((s) => (s[0].startsWith(':not') ? 'inside' : must(s[1] ?? s[2])));
    rules.push({ states, declarations, order: order++ });
  }
  return rules;
}

function resolve(combination: readonly string[]) {
  const applicable = chipRules()
    .filter((rule) =>
      rule.states.every((s) => s === 'inside' || combination.includes(s)),
    )
    .sort((a, b) => a.states.length - b.states.length || a.order - b.order);
  const merged: Record<string, string> = {};
  for (const rule of applicable) {
    Object.assign(merged, rule.declarations);
  }
  return merged;
}

const COMBINATIONS: readonly (readonly string[])[] = [
  [],
  ['today'],
  ['range'],
  ['hover'],
  ['today', 'hover'],
  ['range', 'hover'],
  ['today', 'range'],
  ['today', 'range', 'hover'],
  // The ring of a selected day and the ring of the keyboard focus change no color: they are states
  // of the combination that need no rule, and must give the same colors as without them.
  ['selected'],
  ['today', 'selected'],
  ['today', 'focus-visible'],
  ['focus-visible'],
  ['today', 'selected', 'focus-visible', 'hover'],
];

describe('The day chip of the year views: its states', () => {
  it('declares its colors in one place: three variables, read once by the chip', () => {
    expect(css).toMatch(
      /\.andes-event-calendar__mini-day \{[^}]*background: var\(--_chip-bg\)[^}]*color: var\(--_chip-fg\)/,
    );
    expect(css).toMatch(/background: var\(--_chip-mark\)/);
    // No rule of a state sets the background or the color of the chip: only the variables.
    // (The forced-colors block replaces colors by the system's: it is outside the matrix.)
    const normal = css.slice(0, css.indexOf('@media (forced-colors'));
    for (const match of normal.matchAll(
      /(\.andes-event-calendar__mini-day(?:\[[^\]]+\]|:[a-z-]+(?:\(\[[^\]]+\]\))?)+)\s*\{([^}]*)\}/g,
    )) {
      expect(match[2], match[1]).not.toMatch(/(^|[;\s])(background|color)\s*:/);
    }
  });

  it.each(['light', 'dark'])(
    'keeps the text 4.5:1 and the mark 3:1 on the background in every state, in the %s theme',
    (name) => {
      const t = tokens(name === 'dark');
      for (const combination of COMBINATIONS) {
        const state = resolve(combination);
        const background = over(
          evaluate(must(state['bg']), t),
          must(t['background']),
        );
        const text = evaluate(must(state['fg']), t);
        const mark = evaluate(must(state['mark']), t);

        expect(
          contrast(text, background),
          `${name}: text, ${combination.join('+') || 'normal'}`,
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          contrast(mark, background),
          `${name}: mark, ${combination.join('+') || 'normal'}`,
        ).toBeGreaterThanOrEqual(3);
      }
    },
  );

  it('keeps today on the accent fill, with white text and mark, when it is hovered or in a range', () => {
    const t = tokens(false);
    for (const combination of [
      ['today', 'hover'],
      ['today', 'range'],
      ['today', 'range', 'hover'],
    ]) {
      const state = resolve(combination);
      const background = over(
        evaluate(must(state['bg']), t),
        must(t['background']),
      );

      // A fill from the accent (it may be darker), never the light hover fill or the light band.
      expect(background.b).toBeGreaterThan(background.r + 40);
      expect(luminance(background)).toBeLessThan(0.3);
      expect(state['fg']).toContain('primary-foreground');
      expect(state['mark']).toContain('primary-foreground');
    }
  });

  it('sets the light hover fill only on a chip that has no fill of the accent', () => {
    expect(resolve(['hover'])['bg']).toContain('--andes-color-muted');
    expect(resolve(['hover'])['fg']).toContain('--andes-color-foreground');
    expect(resolve(['today', 'hover'])['bg']).toContain('color-mix');
  });
});
