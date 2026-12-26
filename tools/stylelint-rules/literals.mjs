/**
 * Finds the literal design values a stylesheet writes: lengths, durations, colors, easing curves,
 * font weights and stacking layers. The rules and their package-wide count read the same scanner.
 *
 * Not values: zero, percentages, ratios, angles and viewport units; the text of `path()`, `url()`
 * and quoted strings; and the fallback of a `var()` that repeats its token's own value.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';
import componentStyles from './component-styles-syntax.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const THEME = join(ROOT, 'packages/tokens/src/theme.css');

const NUMBER = String.raw`(?<![\w.#-])-?(?:\d*\.)?\d+`;
const PATTERNS = [
  ['time', new RegExp(`${NUMBER}(?:ms|s)(?![\\w-])`, 'g')],
  ['length', new RegExp(`${NUMBER}(?:px|rem|em)(?![\\w-])`, 'g')],
  [
    'color',
    /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(\s*[\d.][^()]*\)/g,
  ],
  ['easing', /\bcubic-bezier\([\d\s.,-]+\)/g],
];
const WEIGHT_PROPERTY = /^(font|font-weight|--[\w-]*weight)$/;
const LAYER_PROPERTY = /^(z-index|--[\w-]*(z-index|layer))$/;

/** One spelling per value: `.2s` is `200ms`, `#FFF` is `#ffffff`, spacing does not count. */
export function canonical(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/\( /g, '(')
    .replace(/ \)/g, ')')
    .replace(/ ?, ?/g, ',')
    .replace(/(?<![\w.#])(\d*\.?\d+)(ms|s)(?![\w-])/g, (_, amount, unit) =>
      unit === 'ms' ? `${Number(amount)}ms` : `${Number(amount) * 1000}ms`,
    )
    .replace(/(?<![\w.#])\.(\d)/g, '0.$1')
    .replace(
      /#([0-9a-f])([0-9a-f])([0-9a-f])([0-9a-f])?(?![0-9a-f])/g,
      (_, r, g, b, a) => `#${r}${r}${g}${g}${b}${b}${a ? a + a : ''}`,
    );
}

/** The `--andes-*` declarations of the light theme, as written. */
export const TOKENS = new Map();
postcss.parse(readFileSync(THEME, 'utf8')).walkDecls(/^--andes-/, (d) => {
  if (!TOKENS.has(d.prop)) TOKENS.set(d.prop, d.value);
});

/** The value of a token, following the aliases that point at another token. */
export function tokenValue(name) {
  const value = TOKENS.get(name);
  const alias = value && /^var\((--andes-[\w-]+)\)$/.exec(value.trim());
  return alias ? tokenValue(alias[1]) : value && canonical(value);
}

function closing(text, open) {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === '(') depth++;
    else if (text[i] === ')' && --depth === 0) return i;
  }
  return text.length - 1;
}

/** The value with everything that is not a literal of its own blanked, offsets kept. */
function mask(value) {
  const out = value.split('');
  const blank = (from, to) => {
    for (let i = from; i < to; i++) out[i] = ' ';
  };
  for (const match of value.matchAll(/\/\*[\s\S]*?\*\/|'[^']*'|"[^"]*"/g))
    blank(match.index, match.index + match[0].length);
  for (const match of value.matchAll(/\b(?:url|path)\(/g))
    blank(match.index, closing(value, match.index + match[0].length - 1) + 1);
  for (const match of value.matchAll(/var\(\s*(--[\w-]+)\s*/g)) {
    const end = closing(value, match.index + 3);
    const after = match.index + match[0].length;
    const fallback =
      value[after] === ',' ? value.slice(after + 1, end).trim() : '';
    if (fallback && tokenValue(match[1]) === canonical(fallback))
      blank(match.index, end + 1);
    else blank(match.index, after);
  }
  return out.join('');
}

/** The literals one declaration writes, each with the key that says which value it is. */
export function literalsIn(property, value) {
  const text = mask(value);
  const found = [];
  const add = (kind, match, key) =>
    found.push({
      kind,
      start: match.index,
      end: match.index + match[0].length,
      text: match[0],
      key: `${kind}:${key}`,
    });
  for (const [kind, pattern] of PATTERNS) {
    for (const match of text.matchAll(pattern)) {
      if ((kind === 'time' || kind === 'length') && !parseFloat(match[0]))
        continue;
      add(kind, match, canonical(match[0].replace(/^-/, '')));
    }
  }
  if (WEIGHT_PROPERTY.test(property)) {
    for (const match of text.matchAll(/(?<![\w.#/-])[1-9]00(?![\w.%-])/g))
      add('weight', match, match[0]);
  }
  if (LAYER_PROPERTY.test(property)) {
    for (const match of text.matchAll(/(?<![\w.#-])-?[1-9]\d*(?![\w.%-])/g))
      add('layer', match, match[0]);
  }
  return found;
}

/** Descriptors of these at-rules cannot read `var()`: CSS resolves them without an element. */
const NO_VAR = /^(font-face|property|page)$/;

/** Calls `visit` for every declaration of a sheet that could read a token. */
export function walkValues(root, visit) {
  const file = root.source?.input.file;
  root.walkDecls((declaration) => {
    if (file === THEME && declaration.prop.startsWith('--andes-')) return;
    for (let p = declaration.parent; p; p = p.parent)
      if (p.type === 'atrule' && NO_VAR.test(p.name)) return;
    visit(declaration);
  });
}

/** The files whose styles the packages publish. */
export function publishedStyles() {
  const files = [];
  const walk = (folder) => {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const path = join(folder, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== 'testing' && entry.name !== 'node_modules')
          walk(path);
      } else if (/\.(css|ts)$/.test(entry.name)) {
        if (!/\.(stories|spec)\.ts$/.test(entry.name)) files.push(path);
      }
    }
  };
  for (const name of ['ui', 'primitives', 'tokens']) {
    const folder = join(ROOT, 'packages', name, 'src');
    if (existsSync(folder)) walk(folder);
  }
  return files;
}

export const parseStyles = (file, source) =>
  file.endsWith('.ts')
    ? componentStyles.parse(source, { from: file })
    : postcss.parse(source, { from: file });

let census;

/** How many times each literal is written across the published styles. */
export function packageCensus() {
  if (census) return census;
  const files = new Set(publishedStyles());
  const counts = new Map();
  for (const file of files) {
    const root = parseStyles(file, readFileSync(file, 'utf8'));
    walkValues(root, ({ prop, value }) => {
      for (const { key } of literalsIn(prop, value))
        counts.set(key, (counts.get(key) ?? 0) + 1);
    });
  }
  census = { files, counts };
  return census;
}
