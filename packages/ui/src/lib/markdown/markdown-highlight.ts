/*
 * A small syntax colourer for fenced code. It is loaded on demand (a dynamic import) the first
 * time a fence names a language, so a document without code never pays for it. It does not
 * parse: it reads comments, strings, numbers, keywords and a few language specifics, and hands
 * back plain tokens that the code block writes as text. Internal.
 */

export type HighlightTokenType =
  | 'plain'
  | 'comment'
  | 'string'
  | 'number'
  | 'keyword'
  | 'literal'
  | 'tag'
  | 'attr'
  | 'added'
  | 'removed'
  | 'meta';

export interface HighlightToken {
  readonly type: HighlightTokenType;
  readonly text: string;
}

interface Grammar {
  readonly lineComments: readonly string[];
  readonly blockComment?: readonly [string, string];
  readonly quotes: string;
  readonly tripleQuotes?: boolean;
  readonly keywords: ReadonlySet<string>;
  readonly literals: ReadonlySet<string>;
  /** `$name` and `${name}` in shells; `@rule` in stylesheets. */
  readonly sigil?: '$' | '@';
  readonly jsonKeys?: boolean;
  readonly caseInsensitive?: boolean;
}

const words = (list: string): ReadonlySet<string> => new Set(list.split(' '));

const C_LIKE_COMMON =
  'if else for while do switch case break continue return new delete in of instanceof typeof void this super class extends implements interface enum static public private protected readonly abstract final try catch finally throw throws import export from as default const let var function async await yield get set type namespace module package struct union fn impl trait pub use mod mut ref match where loop crate self Self func go defer chan range map select fallthrough goto extern unsafe override virtual inline operator template typename using sealed lambda with val fun object open data is when init lateinit companion suspend guard let defer protocol extension foreach echo';

const GRAMMARS: Readonly<Record<string, Grammar>> = {
  clike: {
    lineComments: ['//'],
    blockComment: ['/*', '*/'],
    quotes: '"\'`',
    keywords: words(C_LIKE_COMMON),
    literals: words(
      'true false null undefined NaN Infinity nil None nullptr NULL',
    ),
  },
  python: {
    lineComments: ['#'],
    quotes: '"\'',
    tripleQuotes: true,
    keywords: words(
      'and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case',
    ),
    literals: words('True False None'),
  },
  shell: {
    lineComments: ['#'],
    quotes: '"\'`',
    keywords: words(
      'if then else elif fi for while until do done case esac in function select time return exit export local readonly declare unset source alias cd echo printf set shift trap eval exec',
    ),
    literals: words('true false'),
    sigil: '$',
  },
  json: {
    lineComments: [],
    quotes: '"',
    keywords: words(''),
    literals: words('true false null'),
    jsonKeys: true,
  },
  yaml: {
    lineComments: ['#'],
    quotes: '"\'',
    keywords: words(''),
    literals: words('true false null yes no on off'),
    jsonKeys: true,
  },
  css: {
    lineComments: ['//'],
    blockComment: ['/*', '*/'],
    quotes: '"\'',
    keywords: words(
      'important and or not only from to var calc url rgb rgba hsl hsla',
    ),
    literals: words('inherit initial unset none auto'),
    sigil: '@',
  },
  sql: {
    lineComments: ['--'],
    blockComment: ['/*', '*/'],
    quotes: '"\'`',
    keywords: words(
      'select from where and or not in is null like between join inner left right outer full cross on group by order having limit offset insert into values update set delete create alter drop table index view database primary key foreign references unique default constraint as distinct union all case when then else end exists count sum avg min max asc desc with',
    ),
    literals: words('true false null'),
    caseInsensitive: true,
  },
};

const ALIASES: Readonly<Record<string, string>> = {
  js: 'clike',
  jsx: 'clike',
  mjs: 'clike',
  cjs: 'clike',
  javascript: 'clike',
  ts: 'clike',
  tsx: 'clike',
  typescript: 'clike',
  java: 'clike',
  kotlin: 'clike',
  kt: 'clike',
  scala: 'clike',
  c: 'clike',
  h: 'clike',
  cpp: 'clike',
  'c++': 'clike',
  cc: 'clike',
  hpp: 'clike',
  cs: 'clike',
  csharp: 'clike',
  go: 'clike',
  golang: 'clike',
  rust: 'clike',
  rs: 'clike',
  swift: 'clike',
  dart: 'clike',
  php: 'clike',
  scss: 'css',
  less: 'css',
  css: 'css',
  py: 'python',
  python: 'python',
  sh: 'shell',
  bash: 'shell',
  zsh: 'shell',
  shell: 'shell',
  console: 'shell',
  json: 'json',
  jsonc: 'json',
  json5: 'json',
  yaml: 'yaml',
  yml: 'yaml',
  toml: 'yaml',
  sql: 'sql',
  html: 'markup',
  xml: 'markup',
  svg: 'markup',
  vue: 'markup',
  xhtml: 'markup',
  diff: 'diff',
  patch: 'diff',
};

/** `true` when `language` can be coloured. */
export function canHighlight(language: string): boolean {
  return Object.hasOwn(ALIASES, language.toLowerCase());
}

function push(
  tokens: HighlightToken[],
  type: HighlightTokenType,
  text: string,
) {
  if (text === '') {
    return;
  }
  const last = tokens[tokens.length - 1];
  if (last && last.type === type) {
    tokens[tokens.length - 1] = { type, text: last.text + text };
  } else {
    tokens.push({ type, text });
  }
}

/* A digit, then whatever belongs to the same word: prefixes, separators, units and a signed exponent. */
const NUMBER = /\d(?:[eE][+-]|[\w.%])*/y;
const IDENT = /[A-Za-z_$][\w$-]*/y;

function readString(code: string, start: number, grammar: Grammar): number {
  const quote = code.charAt(start);
  if (grammar.tripleQuotes && code.startsWith(quote.repeat(3), start)) {
    const close = code.indexOf(quote.repeat(3), start + 3);
    return close < 0 ? code.length : close + 3;
  }
  const multiline = quote === '`';
  let i = start + 1;
  while (i < code.length) {
    const c = code.charAt(i);
    if (c === '\\') {
      i += 2;
      continue;
    }
    if (c === quote) {
      return i + 1;
    }
    if (c === '\n' && !multiline) {
      return i;
    }
    i++;
  }
  return code.length;
}

function scan(code: string, grammar: Grammar): HighlightToken[] {
  const tokens: HighlightToken[] = [];
  let i = 0;
  const keyword = (word: string) =>
    grammar.caseInsensitive ? word.toLowerCase() : word;
  while (i < code.length) {
    const c = code.charAt(i);

    const lineComment = grammar.lineComments.find((mark) =>
      code.startsWith(mark, i),
    );
    if (lineComment) {
      // A `#` inside a shell word (`$#`, `${a#b}`) or a CSS colour is not a comment.
      const before = code[i - 1];
      const isComment =
        lineComment !== '#' || before === undefined || /[\s;]/.test(before);
      if (isComment) {
        let end = code.indexOf('\n', i);
        end = end < 0 ? code.length : end;
        push(tokens, 'comment', code.slice(i, end));
        i = end;
        continue;
      }
    }
    if (grammar.blockComment && code.startsWith(grammar.blockComment[0], i)) {
      const close = code.indexOf(
        grammar.blockComment[1],
        i + grammar.blockComment[0].length,
      );
      const end =
        close < 0 ? code.length : close + grammar.blockComment[1].length;
      push(tokens, 'comment', code.slice(i, end));
      i = end;
      continue;
    }
    if (grammar.quotes.includes(c)) {
      const end = readString(code, i, grammar);
      const text = code.slice(i, end);
      let isKey = false;
      if (grammar.jsonKeys) {
        let k = end;
        while (code[k] === ' ' || code[k] === '\t') {
          k++;
        }
        isKey = code[k] === ':';
      }
      push(tokens, isKey ? 'attr' : 'string', text);
      i = end;
      continue;
    }
    if (grammar.sigil && c === grammar.sigil) {
      IDENT.lastIndex = i + 1;
      const match = IDENT.exec(code);
      if (match && match.index === i + 1) {
        const end = i + 1 + match[0].length;
        push(
          tokens,
          grammar.sigil === '@' ? 'keyword' : 'attr',
          code.slice(i, end),
        );
        i = end;
        continue;
      }
      if (c === '$' && code[i + 1] === '{') {
        const close = code.indexOf('}', i);
        const end = close < 0 ? code.length : close + 1;
        push(tokens, 'attr', code.slice(i, end));
        i = end;
        continue;
      }
    }
    if (/\d/.test(c) && !/[\w$]/.test(code[i - 1] ?? ' ')) {
      NUMBER.lastIndex = i;
      const match = NUMBER.exec(code);
      if (match && match.index === i) {
        push(tokens, 'number', match[0]);
        i += match[0].length;
        continue;
      }
    }
    if (/[A-Za-z_$]/.test(c)) {
      IDENT.lastIndex = i;
      const match = IDENT.exec(code);
      if (match && match.index === i) {
        // A dash belongs to the word in stylesheets and shells only.
        let word = match[0];
        if (
          !(grammar.sigil || grammar === GRAMMARS['yaml']) &&
          word.includes('-')
        ) {
          word = word.slice(0, word.indexOf('-'));
        }
        const key = keyword(word);
        const type: HighlightTokenType = grammar.keywords.has(key)
          ? 'keyword'
          : grammar.literals.has(key)
            ? 'literal'
            : 'plain';
        push(tokens, type, word);
        i += word.length;
        continue;
      }
    }
    push(tokens, 'plain', c);
    i++;
  }
  return tokens;
}

function scanMarkup(code: string): HighlightToken[] {
  const tokens: HighlightToken[] = [];
  let i = 0;
  while (i < code.length) {
    if (code.startsWith('<!--', i)) {
      const close = code.indexOf('-->', i + 4);
      const end = close < 0 ? code.length : close + 3;
      push(tokens, 'comment', code.slice(i, end));
      i = end;
      continue;
    }
    if (code[i] === '<' && /[A-Za-z/!?]/.test(code[i + 1] ?? '')) {
      let j = i + 1;
      const nameMatch = /^[/!?]?[A-Za-z][\w:.-]*/.exec(code.slice(j, j + 64));
      push(tokens, 'plain', '<');
      if (nameMatch) {
        push(tokens, 'tag', nameMatch[0]);
        j += nameMatch[0].length;
      }
      while (j < code.length && code[j] !== '>') {
        const c = code.charAt(j);
        if (c === '"' || c === "'") {
          const close = code.indexOf(c, j + 1);
          const end = close < 0 ? code.length : close + 1;
          push(tokens, 'string', code.slice(j, end));
          j = end;
        } else if (/[A-Za-z_:@-]/.test(c)) {
          const attr = /^[\w:@.-]+/.exec(code.slice(j, j + 64));
          const text = attr ? attr[0] : c;
          push(tokens, 'attr', text);
          j += text.length;
        } else {
          push(tokens, 'plain', c);
          j++;
        }
      }
      if (j < code.length) {
        push(tokens, 'plain', '>');
        j++;
      }
      i = j;
      continue;
    }
    push(tokens, 'plain', code.charAt(i));
    i++;
  }
  return tokens;
}

function scanDiff(code: string): HighlightToken[] {
  const tokens: HighlightToken[] = [];
  const lines = code.split('\n');
  lines.forEach((line, index) => {
    const text = index < lines.length - 1 ? `${line}\n` : line;
    let type: HighlightTokenType = 'plain';
    if (
      line.startsWith('+++') ||
      line.startsWith('---') ||
      line.startsWith('@@')
    ) {
      type = 'meta';
    } else if (line.startsWith('+')) {
      type = 'added';
    } else if (line.startsWith('-')) {
      type = 'removed';
    }
    push(tokens, type, text);
  });
  return tokens;
}

/** Splits `code` into coloured tokens, or returns `null` when the language is unknown. */
export function highlightCode(
  code: string,
  language: string,
): HighlightToken[] | null {
  const key = language.toLowerCase();
  if (!Object.hasOwn(ALIASES, key)) {
    return null;
  }
  const family = ALIASES[key];
  if (family === 'markup') {
    return scanMarkup(code);
  }
  if (family === 'diff') {
    return scanDiff(code);
  }
  const grammar = family && GRAMMARS[family];
  return grammar ? scan(code, grammar) : null;
}
