import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import postcss from 'postcss';
import ts from 'typescript';

/** Checks that no AST rule can express: they read files and folders. Each returns its violations. */

const SKIP = new Set([
  'node_modules',
  'dist',
  'out-tsc',
  '.nx',
  '.angular',
  'coverage',
  'fixtures',
  'test-output',
  'tmp',
]);

/**
 * Folders of `packages/ui/src/lib` that are internal building blocks rather than components: they have a
 * barrel and a spec, but no story, because they draw nothing on their own.
 */
const NO_STORY = new Set([
  'palette',
  'icons',
  // Shared by several components and kept out of the public index: a folder of its own with a
  // barrel (A2), and nothing to draw.
  'palette-color',
  'semantic-style',
  'tag-overflow',
  'date-utils',
  'match-trigger-width',
  'visible-text',
  'scroll-tab-stop',
]);

/** Names the public API may export without `Andes` in them, each with the reason. */
export const UNPREFIXED_EXPORTS: Readonly<Record<string, string>> = {};

function walk(
  dir: string,
  accept: (path: string) => boolean = () => true,
): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    if (SKIP.has(name)) return [];
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return walk(path, accept);
    return accept(path) ? [path] : [];
  });
}

const sourceFiles = (root: string): string[] =>
  ['apps', 'packages'].flatMap((top) =>
    walk(join(root, top), (p) => /\.(ts|html)$/.test(p)),
  );

const dirs = (path: string): string[] =>
  existsSync(path)
    ? readdirSync(path).filter((name) =>
        statSync(join(path, name)).isDirectory(),
      )
    : [];

/** L2: no authorship tags and no commented-out code. */
export function commentViolations(root: string): string[] {
  const COMMENTED_CODE =
    /^\s*\/\/\s*(import\s.+\sfrom\s|export\s+(const|function|class|type|interface)\s|(const|let)\s+\w+\s*=|return\b.*;\s*$|if\s*\(.*\)\s*\{\s*$)/;
  return sourceFiles(root).flatMap((file) =>
    readFileSync(file, 'utf8')
      .split('\n')
      .flatMap((line, index) => {
        const where = `${relative(root, file)}:${index + 1}`;
        const found: string[] = [];
        if (/@author\b/.test(line))
          found.push(`${where} an authorship tag; git records authorship`);
        if (COMMENTED_CODE.test(line))
          found.push(`${where} commented-out code; delete it, git remembers`);
        return found;
      }),
  );
}

/**
 * A2: a component reaches another component only through its barrel (`../button`), never a file inside it
 * (`../button/button`). What two components share lives in a folder of its own, with a barrel.
 */
export function deepImportViolations(root: string): string[] {
  const lib = join(root, 'packages/ui/src/lib');
  const out: string[] = [];
  for (const file of walk(lib, (p) => p.endsWith('.ts'))) {
    const owner = relative(lib, file).split(sep)[0] as string;
    if (!statSync(join(lib, owner)).isDirectory()) continue;
    const source = readFileSync(file, 'utf8');
    for (const match of source.matchAll(
      /(?:from|import)\s*\(?\s*'(\.[^']*)'/g,
    )) {
      const specifier = match[1] as string;
      const parts = relative(lib, resolve(dirname(file), specifier)).split(sep);
      if (parts[0] === '..' || parts[0] === owner) continue;
      const isBarrel =
        parts.length === 1 || (parts.length === 2 && parts[1] === 'index');
      if (!isBarrel) {
        out.push(
          `${relative(root, file)} imports '${specifier}': reach ${parts[0]} through its barrel ('../${parts[0]}'), or move what is shared into a folder of its own`,
        );
      }
    }
  }
  return out;
}

/** S1: every folder of `packages/ui/src/lib` has a barrel, a spec and (but for the internal ones) a story. */
export function componentViolations(root: string): string[] {
  const lib = join(root, 'packages/ui/src/lib');
  return dirs(lib).flatMap((name) => {
    const files = walk(join(lib, name)).map((p) =>
      relative(join(lib, name), p),
    );
    const missing: string[] = [];
    if (!files.includes('index.ts')) missing.push('a barrel (index.ts)');
    if (!files.some((f) => f.endsWith('.spec.ts'))) missing.push('a spec');
    if (!NO_STORY.has(name) && !files.some((f) => f.endsWith('.stories.ts')))
      missing.push('a story');
    return missing.length === 0
      ? []
      : [`packages/ui/src/lib/${name} lacks ${missing.join(', ')}`];
  });
}

/**
 * A3: every name the public API exports carries `Andes` (`AndesButton`, `ANDES_PALETTE`, `provideAndesFormLocale`),
 * unless it is listed with a reason. The name is what keeps a consumer's imports from colliding with their own.
 */
export function publicNameViolations(root: string): string[] {
  const entry = join(root, 'packages/ui/src/index.ts');
  if (!existsSync(entry)) return [];
  const program = ts.createProgram([entry], {
    noEmit: true,
    skipLibCheck: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    experimentalDecorators: true,
  });
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(entry);
  const symbol = source && checker.getSymbolAtLocation(source);
  if (!symbol)
    return [`${relative(root, entry)} exports nothing the checker can read`];
  return checker
    .getExportsOfModule(symbol)
    .map((exported) => exported.getName())
    .filter((name) => !/andes/i.test(name) && !(name in UNPREFIXED_EXPORTS))
    .map(
      (name) =>
        `${name} is exported by @andes-ng/ui without the Andes prefix; rename it or list it with a reason`,
    );
}

/** A literal color: a hex value, or a color function written with numbers instead of a token. */
const LITERAL_COLOR =
  /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(\s*[\d.]/;

/**
 * C1: component CSS reaches colors through custom properties. A literal color may sit in the definition of a
 * custom property (`--andes-tag-bg: #fff` is how a component declares its default and lets a theme override it),
 * never directly in a property (`color: #fff`). A component also puts no `margin` on its own host: the screen
 * decides the space between components.
 */
export function cssViolations(root: string): string[] {
  const lib = join(root, 'packages/ui/src/lib');
  const out: string[] = [];
  for (const file of walk(lib, (p) => p.endsWith('.css'))) {
    const where = relative(root, file);
    postcss
      .parse(readFileSync(file, 'utf8'), { from: file })
      .walkDecls((declaration) => {
        const line = `${where}:${declaration.source?.start?.line ?? 0}`;
        if (
          !declaration.prop.startsWith('--') &&
          LITERAL_COLOR.test(declaration.value)
        ) {
          out.push(
            `${line} ${declaration.prop}: ${declaration.value.trim()} is a literal color; define it as a custom property and read it with var()`,
          );
        }
        const parent = declaration.parent;
        const selector =
          parent?.type === 'rule' ? (parent as postcss.Rule).selector : '';
        const onHost = selector
          .split(',')
          .some((part) => /^\s*:host(\([^)]*\))?\s*$/.test(part));
        if (/^margin/.test(declaration.prop) && onHost) {
          out.push(
            `${line} ${declaration.prop} on :host; the screen decides the space between components`,
          );
        }
      });
  }
  return out;
}

/**
 * P1: the public API of `@andes-ng/ui` as text: every export with its kind, and for a class, interface or enum the
 * public members a consumer can touch (an input, an output, a method). It is compared with
 * `tools/architecture/api/ui.api.txt`, so a change to what consumers see is always a deliberate edit of that file,
 * made together with a version plan.
 */
export function publicApiSurface(root: string): string {
  const entry = join(root, 'packages/ui/src/index.ts');
  const program = ts.createProgram([entry], {
    noEmit: true,
    skipLibCheck: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    experimentalDecorators: true,
  });
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(entry);
  const symbol = source && checker.getSymbolAtLocation(source);
  if (!symbol)
    throw new Error(
      `${relative(root, entry)} exports nothing the checker can read`,
    );

  const kindOf = (exported: ts.Symbol): string => {
    const target =
      exported.flags & ts.SymbolFlags.Alias
        ? checker.getAliasedSymbol(exported)
        : exported;
    if (target.flags & ts.SymbolFlags.Class) return 'class';
    if (target.flags & ts.SymbolFlags.Interface) return 'interface';
    if (target.flags & ts.SymbolFlags.Enum) return 'enum';
    if (target.flags & ts.SymbolFlags.TypeAlias) return 'type';
    if (target.flags & ts.SymbolFlags.Function) return 'function';
    return 'const';
  };
  const membersOf = (exported: ts.Symbol): string[] => {
    const target =
      exported.flags & ts.SymbolFlags.Alias
        ? checker.getAliasedSymbol(exported)
        : exported;
    if (
      !(
        target.flags &
        (ts.SymbolFlags.Class | ts.SymbolFlags.Interface | ts.SymbolFlags.Enum)
      )
    )
      return [];
    const type = checker.getDeclaredTypeOfSymbol(target);
    return checker
      .getPropertiesOfType(type)
      .filter((member) => {
        const flags = ts.getCombinedModifierFlags(
          member.valueDeclaration ??
            member.declarations?.[0] ??
            ({} as ts.Declaration),
        );
        return !(
          flags &
          (ts.ModifierFlags.Private | ts.ModifierFlags.Protected)
        );
      })
      .map((member) => member.getName())
      .filter(
        (name) =>
          !name.startsWith('#') &&
          !name.startsWith('_') &&
          !name.startsWith('ɵ'),
      )
      .sort();
  };

  return (
    checker
      .getExportsOfModule(symbol)
      .sort((a, b) => a.getName().localeCompare(b.getName()))
      .flatMap((exported) => [
        `${kindOf(exported)} ${exported.getName()}`,
        ...membersOf(exported).map((m) => `  .${m}`),
      ])
      .join('\n') + '\n'
  );
}

/**
 * V1: the story tests are a gate. Stories are audited as errors, CI runs them and proves they can
 * fail, and no story turns the audit off: an exception narrows one rule to one selector.
 */
export function a11yGateViolations(root: string): string[] {
  const read = (path: string): string =>
    existsSync(join(root, path)) ? readFileSync(join(root, path), 'utf8') : '';
  const out: string[] = [];

  if (
    !/a11y:\s*\{\s*test:\s*'error'/.test(
      read('packages/ui/.storybook/preview.ts'),
    )
  ) {
    out.push(
      "packages/ui/.storybook/preview.ts must set a11y: { test: 'error' }",
    );
  }
  const workflow = read('.github/workflows/verify.yml');
  for (const step of ['test-a11y ui', 'a11y-gate-proof.sh']) {
    if (!workflow.includes(step)) {
      out.push(`.github/workflows/verify.yml must run ${step}`);
    }
  }
  const OFF =
    /a11y\b.*\bdisable:\s*true|\btest:\s*'(off|todo)'|\benabled:\s*false.*\}\s*\]|id:\s*'[\w-]+',\s*enabled:\s*false/;
  for (const file of walk(join(root, 'packages/ui/src'), (p) =>
    p.endsWith('.stories.ts'),
  )) {
    readFileSync(file, 'utf8')
      .split('\n')
      .forEach((line, index) => {
        if (OFF.test(line)) {
          out.push(
            `${relative(root, file)}:${index + 1} switches the accessibility audit off`,
          );
        }
      });
  }
  return out;
}
