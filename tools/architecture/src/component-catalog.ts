import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  CssSelector,
  parseTemplate,
  SelectorMatcher,
  TmplAstElement,
  type TmplAstNode,
} from '@angular/compiler';
import ts from 'typescript';

/** The components the catalog covers so far; the others join as their usage notes are written. */
const COMPONENTS = ['button', 'select', 'table'] as const;

/** Attributes any element takes, so an example may write them on an Andes element. */
const GLOBAL_ATTRIBUTE =
  /^(id|class|style|slot|role|title|type|tabindex|aria-.+|data-.+|andes.+)$/;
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

const oneLine = (text: string): string => text.replace(/\s+/g, ' ').trim();

const cell = (text: string): string => oneLine(text).replace(/\|/g, '\\|');

const code = (text: string): string => (text ? `\`${cell(text)}\`` : '—');

const docOf = (checker: ts.TypeChecker, symbol: ts.Symbol): string =>
  ts.displayPartsToString(symbol.getDocumentationComment(checker)).trim();

function createProgram(root: string): ts.Program {
  return ts.createProgram(
    COMPONENTS.map((name) => join(libDir(root), name, 'index.ts')),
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
    doc: docOf(checker, symbol),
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

interface Barrel {
  parts: (Part & { slots: string[] })[];
  types: Map<string, string>;
  others: { name: string; doc: string }[];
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

    if (metadata) {
      barrel.parts.push({
        component,
        name: exported.getName(),
        selector: oneLine(textOf(property(metadata, 'selector'))),
        doc: docOf(checker, target),
        members: checker
          .getPropertiesOfType(checker.getDeclaredTypeOfSymbol(target))
          .flatMap((symbol) => memberOf(checker, symbol) ?? []),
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
    } else {
      barrel.others.push({
        name: exported.getName(),
        doc: docOf(checker, target),
      });
    }
  }
  return barrel;
}

function readUsage(root: string, component: string): Usage {
  const file = join(libDir(root), component, `${component}.usage.md`);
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
    example: /```html\n([\s\S]*?)```/.exec(section('Example'))?.[1] ?? '',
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
      `| \`${member.name}\` | ${member.kind} | ${code(member.type)} | ${code(member.initial)} | ${cell(member.doc) || '—'} |`,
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
function referencedTypes(barrel: Barrel): string[] {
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
  for (const part of barrel.parts)
    for (const member of part.members) visit(member.type);
  return [...used].sort().map((name) => barrel.types.get(name) as string);
}

function card(
  root: string,
  component: string,
  barrel: Barrel,
  usage: Usage,
): string {
  const classes = barrel.parts.map((part) => part.name).sort();
  const types = referencedTypes(barrel);
  const tokens = tokensOf(root, component);
  return (
    [
      `# ${component}`,
      `## Use it for\n\n${usage.useFor}`,
      `## Not for\n\n${usage.notFor}`,
      `## Import\n\n\`\`\`ts\nimport { ${classes.join(', ')} } from '@andes-ng/ui';\n\`\`\``,
      `## Example\n\n\`\`\`html\n${usage.example}\`\`\``,
      `## API\n\n${[...barrel.parts]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map(partSection)
        .join('\n\n')}`,
      types.length ? `## Types\n\n\`\`\`ts\n${types.join('\n\n')}\n\`\`\`` : '',
      barrel.others.length
        ? `## Also exported\n\n${barrel.others
            .sort((a, b) => a.name.localeCompare(b.name))
            .map(
              ({ name, doc }) =>
                `- \`${name}\`${doc ? `: ${oneLine(doc.split('\n\n')[0] ?? '')}` : ''}`,
            )
            .join('\n')}`
        : '',
      tokens.length
        ? `## Tokens it reads\n\n${tokens.map((name) => `\`${name}\``).join(', ')}`
        : '',
    ]
      .filter(Boolean)
      .join('\n\n') + '\n'
  );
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
        ([name, value]) => `| \`${name}\` | \`${cell(value)}\` |`,
      ),
    ].join('\n'),
  ]
    .join('\n\n')
    .concat('\n');
}

/** Every file of `packages/ui/docs`, by name. */
export function componentCatalog(root: string): Map<string, string> {
  const program = createProgram(root);
  const catalog = new Map<string, string>();
  const rows: string[] = [];
  for (const component of COMPONENTS) {
    const usage = readUsage(root, component);
    catalog.set(
      `${component}.md`,
      card(root, component, readBarrel(program, root, component), usage),
    );
    rows.push(
      `| [${component}](${component}.md) | ${cell(usage.useFor)} | ${cell(usage.notFor.replace(/^- /gm, ''))} |`,
    );
  }
  catalog.set('tokens.md', tokenList(root));
  catalog.set(
    'index.md',
    [
      '# Andes NG components',
      'Pick a component here, then read its page before writing a template. Import everything from `@andes-ng/ui`; design values come from [tokens.md](tokens.md). When none fits, say so instead of inventing one.',
      [
        '| Component | Use it for | Not for |',
        '| --- | --- | --- |',
        ...rows,
      ].join('\n'),
    ]
      .join('\n\n')
      .concat('\n'),
  );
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
  for (const component of COMPONENTS)
    for (const part of readBarrel(program, root, component).parts)
      if (part.selector)
        matcher.addSelectables(CssSelector.parse(part.selector), part);

  const templates =
    examples ??
    Object.fromEntries(
      COMPONENTS.map((name) => [name, readUsage(root, name).example]),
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
      let matched = false;
      matcher.match(selector, (_, part) => {
        matched = true;
        for (const member of part.members) {
          names.add(member.name);
          if (member.kind === 'two-way') names.add(`${member.name}Change`);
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
      return [...new Set(written)]
        .filter((name) => !names.has(name) && !GLOBAL_ATTRIBUTE.test(name))
        .map(
          (name) =>
            `${component}: <${element.name}> has no input or output \`${name}\``,
        );
    });
  });
}
