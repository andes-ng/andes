import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  CssSelector,
  parseTemplate,
  SelectorMatcher,
  TmplAstElement,
  type TmplAstNode,
} from '@angular/compiler';
import ts from 'typescript';

/** A member the library keeps for its own parts, which an application must not call. */
const INTERNAL = /@internal\b/;

/** A component page longer than this is split, one page per part. */
const PAGE_LIMIT = 20_000;

/**
 * The index has one row per component, so it grows with the library rather than with any one
 * component. It gets its own, larger room before it gives up its "Not for" column.
 */
const INDEX_LIMIT = 40_000;

/** Attributes any element takes, so an example may write them on an Andes element. */
const GLOBAL_ATTRIBUTE =
  /^(id|class|style|slot|role|title|type|tabindex|aria-.+|data-.+|andes.+)$/;
/** What a native element or Angular forms take on an element that also carries a directive. */
const FORMS_OR_NATIVE =
  /^(ngModel|ngModelChange|formControl|formControlName|formGroup|value|disabled|checked|placeholder|name|rows|colspan|required|readonly)$/;
const NATIVE_EVENTS = new Set([
  'click',
  'keydown',
  'focus',
  'blur',
  'input',
  'change',
]);

interface Member {
  name: string;
  kind: 'input' | 'two-way' | 'output';
  type: string;
  initial: string;
  doc: string;
  /** The strings it takes, when its type is a closed set of them. */
  values: string[] | undefined;
}

/** The literals of a union of strings, `undefined` aside; nothing for an open type. */
function literalsOf(type: ts.Type | undefined): string[] | undefined {
  if (!type) return undefined;
  const options = (type.isUnion() ? type.types : [type]).filter(
    (option) => !(option.flags & ts.TypeFlags.Undefined),
  );
  return options.length && options.every((option) => option.isStringLiteral())
    ? options.map((option) => (option as ts.StringLiteralType).value)
    : undefined;
}

interface Part {
  component: string;
  name: string;
  selector: string;
  doc: string;
  members: Member[];
}

interface Usage {
  useFor: string;
  notFor: string;
  example: string;
}

const libDir = (root: string): string => join(root, 'packages/ui/src/lib');

const usageFile = (root: string, component: string): string =>
  join(libDir(root), component, `${component}.usage.md`);

/** The components `@andes-ng/ui` publishes, as its public index names them. */
function exportedComponents(root: string): string[] {
  const index = readFileSync(join(root, 'packages/ui/src/index.ts'), 'utf8');
  return [...index.matchAll(/^export \* from '\.\/lib\/([\w-]+)';/gm)].map(
    ([, name = '']) => name,
  );
}

const documented = (root: string): string[] =>
  exportedComponents(root).filter((name) => existsSync(usageFile(root, name)));

/** The published components nobody has described yet. */
export function missingUsage(
  root: string,
  components: readonly string[] = exportedComponents(root),
): string[] {
  return components.filter((name) => !existsSync(usageFile(root, name)));
}

const oneLine = (text: string): string => text.replace(/\s+/g, ' ').trim();

/**
 * A table cell ends at a pipe, so a pipe is escaped. Backslashes already before it are doubled, or they would escape the
 * escape; any other backslash stays as written, because inside a code span it would show twice.
 */
export const tableCell = (text: string): string =>
  oneLine(text).replace(
    /(\\*)\|/g,
    (_, slashes: string) => `${slashes}${slashes}\\|`,
  );

const code = (text: string): string => (text ? `\`${tableCell(text)}\`` : '—');

/**
 * The comment above a declaration as it is written. The compiler's own reading takes a line
 * starting with `@` for a tag, which cuts a template example off at its first `@for`.
 */
function docOf(symbol: ts.Symbol): string {
  let node: ts.Node | undefined = symbol.declarations?.[0];
  if (!node) return '';
  if (ts.isVariableDeclaration(node)) node = node.parent.parent;
  const source = node.getSourceFile().text;
  const range = (ts.getLeadingCommentRanges(source, node.pos) ?? [])
    .filter(({ pos }) => source.startsWith('/**', pos))
    .at(-1);
  if (!range) return '';
  return source
    .slice(range.pos + 3, range.end - 2)
    .split('\n')
    .map((line) => line.replace(/^\s*\* ?/, ''))
    .join('\n')
    .trim();
}

function createProgram(root: string): ts.Program {
  return ts.createProgram(
    documented(root).map((name) => join(libDir(root), name, 'index.ts')),
    {
      noEmit: true,
      strict: true,
      skipLibCheck: true,
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      experimentalDecorators: true,
      baseUrl: root,
      paths: { '@andes-ng/primitives': ['packages/primitives/src/index.ts'] },
    },
  );
}

/** The decorator metadata of a component or directive, if the class is one. */
function metadataOf(
  node: ts.ClassDeclaration,
): ts.ObjectLiteralExpression | undefined {
  for (const decorator of ts.getDecorators(node) ?? []) {
    const call = decorator.expression;
    if (
      ts.isCallExpression(call) &&
      /^(Component|Directive)$/.test(call.expression.getText())
    ) {
      const [argument] = call.arguments;
      if (argument && ts.isObjectLiteralExpression(argument)) return argument;
    }
  }
  return undefined;
}

function property(
  object: ts.ObjectLiteralExpression,
  name: string,
): ts.Expression | undefined {
  for (const entry of object.properties)
    if (ts.isPropertyAssignment(entry) && entry.name.getText() === name)
      return entry.initializer;
  return undefined;
}

const textOf = (expression: ts.Expression | undefined): string =>
  expression && ts.isStringLiteralLike(expression) ? expression.text : '';

function memberOf(
  checker: ts.TypeChecker,
  symbol: ts.Symbol,
): Member | undefined {
  const node = symbol.valueDeclaration;
  if (!node || !ts.isPropertyDeclaration(node)) return undefined;
  const call = node.initializer;
  if (!call || !ts.isCallExpression(call)) return undefined;
  if (
    ts.getCombinedModifierFlags(node) &
    (ts.ModifierFlags.Private | ts.ModifierFlags.Protected)
  )
    return undefined;

  const callee = call.expression.getText();
  const [factory] = callee.split('.');
  const kind =
    factory === 'input'
      ? 'input'
      : factory === 'model'
        ? 'two-way'
        : factory === 'output'
          ? 'output'
          : undefined;
  if (!kind) return undefined;

  const required = callee.endsWith('.required');
  const options = call.arguments.find(
    (argument, index) =>
      ts.isObjectLiteralExpression(argument) &&
      (kind === 'output' || required || index > 0),
  ) as ts.ObjectLiteralExpression | undefined;
  const alias = options ? textOf(property(options, 'alias')) : '';
  const [value] = checker.getTypeArguments(
    checker.getTypeOfSymbolAtLocation(symbol, node) as ts.TypeReference,
  );

  const doc = docOf(symbol);
  if (INTERNAL.test(doc)) return undefined;

  return {
    name: alias || symbol.getName(),
    kind,
    type: value
      ? checker.typeToString(value, undefined, ts.TypeFormatFlags.NoTruncation)
      : 'unknown',
    initial: required
      ? 'required'
      : kind === 'output'
        ? ''
        : (call.arguments[0]?.getText() ?? ''),
    doc,
    values: literalsOf(value),
  };
}

/** The `select` of every `<ng-content>` of a template; `default` for the bare one. */
function slotsOf(template: string): string[] {
  const slots = [...template.matchAll(/<ng-content\b([^>]*?)\/?>/g)].map(
    ([, attributes = '']) =>
      /select="([^"]*)"/.exec(attributes)?.[1] ?? 'default',
  );
  return [...new Set(slots)];
}

function templateOf(
  metadata: ts.ObjectLiteralExpression,
  file: string,
): string {
  const url = textOf(property(metadata, 'templateUrl'));
  return url
    ? readFileSync(join(file, '..', url), 'utf8')
    : (property(metadata, 'template')?.getText() ?? '');
}

/** An export that is not written in a template: a function, a token, a service. */
interface Other {
  name: string;
  /** How to call it, when it is a function. */
  call: string | undefined;
  doc: string;
  /** The public methods, when it is a class. */
  methods: { call: string; doc: string }[];
}

/** The first paragraph, and never half a code block: a summary stops where one starts. */
const summaryOf = (doc: string): string =>
  oneLine(doc.split(/\n\s*\n|```/)[0] ?? '');

function callOf(
  checker: ts.TypeChecker,
  name: string,
  symbol: ts.Symbol,
  node: ts.Declaration,
): string | undefined {
  const [signature] = checker
    .getTypeOfSymbolAtLocation(symbol, node)
    .getCallSignatures();
  return (
    signature &&
    `${name}${oneLine(
      checker.signatureToString(
        signature,
        undefined,
        ts.TypeFormatFlags.NoTruncation,
      ),
    )}`
  );
}

function methodsOf(
  checker: ts.TypeChecker,
  target: ts.Symbol,
): Other['methods'] {
  if (!(target.flags & ts.SymbolFlags.Class)) return [];
  return checker
    .getPropertiesOfType(checker.getDeclaredTypeOfSymbol(target))
    .flatMap((symbol) => {
      const node = symbol.valueDeclaration;
      if (
        !node ||
        !ts.isMethodDeclaration(node) ||
        /^(ng[A-Z]|_|#)/.test(symbol.getName()) ||
        ts.getCombinedModifierFlags(node) &
          (ts.ModifierFlags.Private | ts.ModifierFlags.Protected)
      )
        return [];
      const call = callOf(checker, symbol.getName(), symbol, node);
      const doc = docOf(symbol);
      return call && !INTERNAL.test(doc) ? [{ call, doc }] : [];
    });
}

/** The inputs and outputs a class takes over from the directives it applies to its own host. */
function hostMembersOf(
  checker: ts.TypeChecker,
  metadata: ts.ObjectLiteralExpression,
): Member[] {
  const list = property(metadata, 'hostDirectives');
  if (!list || !ts.isArrayLiteralExpression(list)) return [];

  return list.elements.flatMap((entry) => {
    if (!ts.isObjectLiteralExpression(entry)) return [];
    const directive = property(entry, 'directive');
    const symbol = directive && checker.getSymbolAtLocation(directive);
    if (!symbol) return [];
    const target =
      symbol.flags & ts.SymbolFlags.Alias
        ? checker.getAliasedSymbol(symbol)
        : symbol;
    const members = checker
      .getPropertiesOfType(checker.getDeclaredTypeOfSymbol(target))
      .flatMap((member) => memberOf(checker, member) ?? []);

    return ['inputs', 'outputs'].flatMap((kind) => {
      const exposed = property(entry, kind);
      if (!exposed || !ts.isArrayLiteralExpression(exposed)) return [];
      return exposed.elements.flatMap((element) => {
        const [name = '', alias] = textOf(element).split(/\s*:\s*/);
        const member = members.find((candidate) => candidate.name === name);
        return member ? [{ ...member, name: alias ?? name }] : [];
      });
    });
  });
}

interface Barrel {
  parts: (Part & { slots: string[] })[];
  types: Map<string, string>;
  others: Other[];
}

function readBarrel(
  program: ts.Program,
  root: string,
  component: string,
): Barrel {
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(
    join(libDir(root), component, 'index.ts'),
  );
  const module = source && checker.getSymbolAtLocation(source);
  if (!module) throw new Error(`lib/${component}/index.ts exports nothing`);

  const barrel: Barrel = { parts: [], types: new Map(), others: [] };
  for (const exported of checker.getExportsOfModule(module)) {
    const target =
      exported.flags & ts.SymbolFlags.Alias
        ? checker.getAliasedSymbol(exported)
        : exported;
    const declaration = target.declarations?.[0];
    if (!declaration) continue;
    const metadata = ts.isClassDeclaration(declaration)
      ? metadataOf(declaration)
      : undefined;

    const selector = metadata
      ? oneLine(textOf(property(metadata, 'selector')))
      : '';

    // A base class without a selector is written in no template, so it has no page.
    if (metadata && /^@internal\b/m.test(docOf(target))) continue;

    if (metadata && selector) {
      barrel.parts.push({
        component,
        name: exported.getName(),
        selector,
        doc: docOf(target),
        members: checker
          .getPropertiesOfType(checker.getDeclaredTypeOfSymbol(target))
          .flatMap((symbol) => memberOf(checker, symbol) ?? [])
          .concat(hostMembersOf(checker, metadata)),
        slots: slotsOf(
          templateOf(metadata, declaration.getSourceFile().fileName),
        ),
      });
    } else if (
      ts.isTypeAliasDeclaration(declaration) ||
      ts.isInterfaceDeclaration(declaration)
    ) {
      barrel.types.set(
        exported.getName(),
        declaration.getText().replace(/^export /, ''),
      );
    } else if (!INTERNAL.test(docOf(target))) {
      barrel.others.push({
        name: exported.getName(),
        call: ts.isClassDeclaration(declaration)
          ? undefined
          : callOf(checker, exported.getName(), target, declaration),
        doc: docOf(target),
        methods: methodsOf(checker, target),
      });
    }
  }
  return barrel;
}

function readUsage(root: string, component: string): Usage {
  const file = usageFile(root, component);
  const text = readFileSync(file, 'utf8');
  const section = (title: string): string => {
    const found = text
      .split(/^## /m)
      .find((part) => part.startsWith(`${title}\n`));
    if (!found) throw new Error(`${file} has no "## ${title}" section`);
    return found.slice(title.length).trim();
  };
  return {
    useFor: section('Use it for'),
    notFor: section('Not for'),
    example:
      /```(?:html|ts)\n([\s\S]*?)```/.exec(section('Example'))?.[1] ?? '',
  };
}

/** The `--andes-*` properties a component's stylesheets read or define. */
function tokensOf(root: string, component: string): string[] {
  const folder = join(libDir(root), component);
  const found = readdirSync(folder)
    .filter((file) => file.endsWith('.css'))
    .flatMap((file) =>
      [...readFileSync(join(folder, file), 'utf8').matchAll(/--andes-[\w-]+/g)]
        .map(([name]) => name)
        .filter((name) => !name.endsWith('-')),
    );
  return [...new Set(found)].sort();
}

function partSection(part: Barrel['parts'][number]): string {
  const rows = part.members.map(
    (member) =>
      `| \`${member.name}\` | ${member.kind} | ${code(member.type)} | ${code(member.initial)} | ${tableCell(member.doc) || '—'} |`,
  );
  return [
    `### \`${part.name}\``,
    `Selector: \`${part.selector}\``,
    part.doc,
    rows.length
      ? [
          '| Name | Kind | Type | Default | Description |',
          '| --- | --- | --- | --- | --- |',
          ...rows,
        ].join('\n')
      : '',
    part.slots.length
      ? `Content slots: ${part.slots.map((slot) => `\`${slot}\``).join(', ')}`
      : '',
  ]
    .filter(Boolean)
    .join('\n\n');
}

/** The exported type declarations the inputs and outputs name, and the ones those name. */
function referencedTypes(barrel: Barrel, parts: Part[]): string[] {
  const used = new Set<string>();
  const visit = (text: string): void => {
    for (const [name] of text.matchAll(/\bAndes\w+/g)) {
      const declaration = barrel.types.get(name);
      if (declaration && !used.has(name)) {
        used.add(name);
        visit(declaration);
      }
    }
  };
  for (const part of parts)
    for (const member of part.members) visit(member.type);
  return [...used].sort().map((name) => barrel.types.get(name) as string);
}

const byName = <T extends { name: string }>(items: T[]): T[] =>
  [...items].sort((a, b) => a.name.localeCompare(b.name));

const typesSection = (types: string[]): string =>
  types.length ? `## Types\n\n\`\`\`ts\n${types.join('\n\n')}\n\`\`\`` : '';

const page = (sections: string[]): string =>
  sections.filter(Boolean).join('\n\n') + '\n';

function otherLines({ name, call, doc, methods }: Other): string[] {
  const line = (label: string, text: string): string => {
    const summary = summaryOf(text);
    return `- \`${label}\`${summary ? `: ${summary}` : ''}`;
  };
  return [
    line(call ?? name, doc),
    ...methods.map((method) => `  ${line(method.call, method.doc)}`),
  ];
}

/** The page of one component and, when it would be too long, one more per part. */
function pagesOf(
  root: string,
  component: string,
  barrel: Barrel,
  usage: Usage,
): Map<string, string> {
  const parts = byName(barrel.parts);
  const tokens = tokensOf(root, component);
  const classes = parts.map((part) => part.name);
  const exported = byName(barrel.others);
  const head = [
    `# ${component}`,
    `## Use it for\n\n${usage.useFor}`,
    `## Not for\n\n${usage.notFor}`,
    classes.length
      ? `## Import\n\n\`\`\`ts\nimport { ${classes.join(', ')} } from '@andes-ng/ui';\n\`\`\``
      : '',
    `## Example\n\n\`\`\`${classes.length ? 'html' : 'ts'}\n${usage.example}\`\`\``,
  ];
  const tail = [
    exported.length
      ? `## Also exported\n\n${exported.flatMap(otherLines).join('\n')}`
      : '',
    tokens.length
      ? `## Tokens it reads\n\n${tokens.map((name) => `\`${name}\``).join(', ')}`
      : '',
  ];
  const whole = page([
    ...head,
    parts.length ? `## API\n\n${parts.map(partSection).join('\n\n')}` : '',
    typesSection(referencedTypes(barrel, parts)),
    ...tail,
  ]);
  if (whole.length <= PAGE_LIMIT || !parts.length)
    return new Map([[`${component}.md`, whole]]);

  const list = [
    '| Part | Selector |',
    '| --- | --- |',
    ...parts.map(
      (part) =>
        `| [\`${part.name}\`](${component}/${part.name}.md) | \`${tableCell(part.selector)}\` |`,
    ),
  ].join('\n');
  return new Map([
    [
      `${component}.md`,
      page([
        ...head,
        `## Parts\n\nRead the page of each part you write.\n\n${list}`,
        ...tail,
      ]),
    ],
    ...parts.map((part): [string, string] => [
      `${component}/${part.name}.md`,
      page([
        `# ${component}: ${part.name}`,
        partSection(part),
        typesSection(referencedTypes(barrel, [part])),
      ]),
    ]),
  ]);
}

function tokenList(root: string): string {
  const theme = readFileSync(
    join(root, 'packages/tokens/src/theme.css'),
    'utf8',
  ).replace(/\/\*[\s\S]*?\*\//g, '');
  const values = new Map<string, string>();
  for (const [, name = '', value = ''] of theme.matchAll(
    /(--andes-[\w-]+)\s*:\s*([^;]+);/g,
  ))
    if (!values.has(name)) values.set(name, oneLine(value));
  return [
    '# Design tokens',
    'Values of the light theme. Use the custom property, never the value.',
    [
      '| Token | Value |',
      '| --- | --- |',
      ...[...values].map(
        ([name, value]) => `| \`${name}\` | \`${tableCell(value)}\` |`,
      ),
    ].join('\n'),
  ]
    .join('\n\n')
    .concat('\n');
}

/**
 * The decision table. It is read whole, so when it would be too long it keeps only what each
 * component is for and leaves "Not for" to the page of each one.
 */
export function indexOf(
  rows: { component: string; useFor: string; notFor: string }[],
): string {
  const build = (full: boolean): string =>
    [
      '# Andes NG components',
      `Pick a component here, then read its page before writing a template${full ? '' : ', starting with its "Not for"'}. Import everything from \`@andes-ng/ui\`; design values come from [tokens.md](tokens.md). When none fits, say so instead of inventing one.`,
      [
        full
          ? '| Component | Use it for | Not for |'
          : '| Component | Use it for |',
        full ? '| --- | --- | --- |' : '| --- | --- |',
        ...rows.map(
          ({ component, useFor, notFor }) =>
            `| [${component}](${component}.md) | ${tableCell(useFor)} |${full ? ` ${tableCell(notFor)} |` : ''}`,
        ),
      ].join('\n'),
    ]
      .join('\n\n')
      .concat('\n');

  const whole = build(true);
  return whole.length <= INDEX_LIMIT ? whole : build(false);
}

/** Every file of `packages/ui/docs`, by name. */
export function componentCatalog(root: string): Map<string, string> {
  const program = createProgram(root);
  const catalog = new Map<string, string>();
  const rows: { component: string; useFor: string; notFor: string }[] = [];
  for (const component of documented(root)) {
    const usage = readUsage(root, component);
    for (const [file, content] of pagesOf(
      root,
      component,
      readBarrel(program, root, component),
      usage,
    ))
      catalog.set(file, content);
    rows.push({
      component,
      useFor: usage.useFor,
      notFor: usage.notFor.replace(/^- /gm, ''),
    });
  }
  catalog.set('tokens.md', tokenList(root));
  catalog.set('index.md', indexOf(rows));
  return catalog;
}

function elementsOf(nodes: TmplAstNode[]): TmplAstElement[] {
  return nodes.flatMap((node) => {
    const children = (node as { children?: TmplAstNode[] }).children ?? [];
    const branches =
      (node as { branches?: TmplAstNode[] }).branches ??
      (node as { cases?: TmplAstNode[] }).cases ??
      [];
    return [
      ...(node instanceof TmplAstElement ? [node] : []),
      ...elementsOf([...children, ...branches]),
    ];
  });
}

/**
 * The elements, inputs and outputs an example names that no Andes component has. An example
 * is written by hand, so it is read against the same API the pages are generated from.
 */
export function exampleProblems(
  root: string,
  examples?: Readonly<Record<string, string>>,
): string[] {
  const program = createProgram(root);
  const matcher = new SelectorMatcher<Part>();
  const barrels = new Map(
    documented(root).map((name) => [name, readBarrel(program, root, name)]),
  );
  for (const barrel of barrels.values())
    for (const part of barrel.parts)
      if (part.selector)
        matcher.addSelectables(CssSelector.parse(part.selector), part);

  const templates =
    examples ??
    // A barrel with no component (services, helpers) shows TypeScript, which has no template.
    Object.fromEntries(
      [...barrels]
        .filter(([, barrel]) => barrel.parts.length)
        .map(([name]) => [name, readUsage(root, name).example]),
    );

  return Object.entries(templates).flatMap(([component, template]) => {
    const parsed = parseTemplate(template, `${component}.usage.md`);
    if (parsed.errors?.length)
      return parsed.errors.map((error) => `${component}: ${error.msg}`);
    if (!template.trim()) return [`${component}: has no html example`];

    return elementsOf(parsed.nodes).flatMap((element) => {
      const selector = new CssSelector();
      selector.setElement(element.name);
      for (const attribute of [
        ...element.attributes,
        ...element.inputs,
        ...element.outputs,
      ])
        selector.addAttribute(attribute.name, '');

      const names = new Set<string>();
      const values = new Map<string, string[]>();
      let matched = false;
      matcher.match(selector, (_, part) => {
        matched = true;
        for (const member of part.members) {
          names.add(member.name);
          if (member.kind === 'two-way') names.add(`${member.name}Change`);
          if (member.values) values.set(member.name, member.values);
        }
      });

      const own = element.name.startsWith('andes-');
      if (!matched)
        return own
          ? [`${component}: <${element.name}> is not an Andes component`]
          : [];

      const written = [
        ...element.inputs.map((input) => input.name),
        ...element.outputs
          .map((output) => output.name)
          .filter((name) => !NATIVE_EVENTS.has(name)),
        ...(own ? element.attributes.map((attribute) => attribute.name) : []),
      ];
      const unknown = [...new Set(written)]
        .filter((name) => !names.has(name) && !GLOBAL_ATTRIBUTE.test(name))
        .filter((name) => own || !FORMS_OR_NATIVE.test(name))
        .map(
          (name) =>
            `${component}: <${element.name}> has no input or output \`${name}\``,
        );
      const wrong = element.attributes
        .filter(
          ({ name, value }) =>
            value && values.get(name)?.includes(value) === false,
        )
        .map(
          ({ name, value }) =>
            `${component}: <${element.name}> \`${name}\` does not take "${value}"`,
        );
      return [...unknown, ...wrong];
    });
  });
}

/** The elements the usage notes send a reader to that no published component declares. */
export function alternativeProblems(
  root: string,
  notes?: Readonly<Record<string, string>>,
): string[] {
  const program = createProgram(root);
  const elements = new Set(
    documented(root)
      .flatMap((name) => readBarrel(program, root, name).parts)
      .flatMap((part) => part.selector.match(/\bandes-[a-z-]+/g) ?? []),
  );
  const texts =
    notes ??
    Object.fromEntries(
      documented(root).map((name) => {
        const { useFor, notFor } = readUsage(root, name);
        return [name, `${useFor}\n${notFor}`];
      }),
    );
  return Object.entries(texts).flatMap(([component, text]) =>
    [...text.matchAll(/`<?(andes-[a-z-]+)>?`/g)]
      .map(([, element = '']) => element)
      .filter((element) => !elements.has(element))
      .map(
        (element) => `${component}: \`${element}\` is not an Andes component`,
      ),
  );
}
