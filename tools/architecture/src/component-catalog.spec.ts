import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  alternativeProblems,
  componentCatalog,
  indexOf,
  exampleProblems,
  missingUsage,
  tableCell,
} from './component-catalog';
import { REPO } from './lint-case';

const DOCS = join(REPO, 'packages/ui/docs');

let catalog: ReadonlyMap<string, string>;

beforeAll(() => {
  catalog = componentCatalog(REPO);
});

const card = (name: string): string => catalog.get(`${name}.md`) ?? '';

describe('the component catalog shipped with @andes-ng/ui', () => {
  it('says what an input accepts and what it defaults to', () => {
    expect(card('button')).toContain('### `AndesButton`');
    expect(card('button')).toContain('Selector: `andes-button`');
    expect(card('button')).toMatch(
      /\| `variant` \| input \| `AndesButtonVariant` \| `'primary'` \|/,
    );
    expect(card('button')).toMatch(/type AndesButtonVariant =[^;]*'outline'/s);
  });

  it('names an input the way a template writes it, alias included', () => {
    const select = catalog.get('select/AndesSelect.md') ?? '';
    expect(select).toContain('| `open` | two-way |');
    expect(select).toContain('| `aria-label` | input |');
    expect(select).not.toContain('openState');
  });

  it('lists every part of a compound component with its content slots', () => {
    expect(card('button')).toContain('### `AndesButtonGroup`');
    expect(card('button')).toContain('`[slot=icon-start]`');
  });

  it('lists the inputs a component takes over from a host directive', () => {
    const item =
      catalog.get('dropdown-menu/AndesDropdownMenuItem.md') ??
      card('dropdown-menu');

    expect(item).toContain('| `typeaheadLabel` | input |');
  });

  it('gives each part of a large component a page of its own', () => {
    expect(card('table')).toContain('(table/AndesTableCell.md)');
    expect(catalog.get('table/AndesTableCell.md')).toContain(
      'Selector: `td[andesTableCell]`',
    );
    expect(catalog.get('table/AndesTable.md')).toContain('`[andesTableTop]`');
  });

  it('keeps every component page short enough to read at once', () => {
    // The index and the token list are lookup tables, not component pages.
    const long = [...catalog].filter(
      ([file, content]) =>
        !file.includes('/') &&
        file !== 'tokens.md' &&
        file !== 'index.md' &&
        content.length > 24_000,
    );

    expect(long.map(([file]) => file)).toEqual([]);
  });

  it('has usage notes for every component the package exports', () => {
    expect(missingUsage(REPO)).toEqual([]);
  });

  it('finds a component that has no usage notes', () => {
    expect(missingUsage(REPO, ['button', 'gadget'])).toEqual(['gadget']);
  });

  it('never cuts a code block in half', () => {
    const open = [...catalog].filter(
      ([, content]) => (content.match(/```/g) ?? []).length % 2,
    );

    expect(open.map(([file]) => file)).toEqual([]);
  });

  it('leaves out the members marked internal', () => {
    const shown = [...catalog].filter(([, content]) =>
      // Prose may name the tag; what must not show is something marked with it.
      /(^|\| |: )@internal/m.test(content),
    );

    expect(shown.map(([file]) => file)).toEqual([]);
  });

  it('says how to call an exported function and a service', () => {
    expect(card('table')).toMatch(/- `andesPageCount\([^`]*\): number`/);
    expect(card('toast')).toMatch(/- `success\([^`]*\): [^`]+`/);
  });

  it('offers a decision table that says when not to use each one', () => {
    const index = catalog.get('index.md') ?? '';

    expect(index).toContain('| Component | Use it for | Not for |');
    for (const name of ['button', 'select', 'table'])
      expect(index).toContain(`[${name}](${name}.md)`);
  });

  const rows = (count: number) =>
    Array.from({ length: count }, (_, i) => ({
      component: `part-${i}`,
      useFor: 'u'.repeat(200),
      notFor: 'n'.repeat(200),
    }));

  it('keeps "Not for" in an index longer than a component page', () => {
    const index = indexOf(rows(60));

    expect(index.length).toBeGreaterThan(20_000);
    expect(index).toContain('| Component | Use it for | Not for |');
  });

  it('drops "Not for" from an index too long to read whole', () => {
    const index = indexOf(rows(120));

    expect(index).not.toContain('| Component | Use it for | Not for |');
    expect(index).toContain('starting with its "Not for"');
  });

  it('lists the design tokens with their values', () => {
    expect(catalog.get('tokens.md')).toContain(
      '| `--andes-font-weight-regular` | `400` |',
    );
  });

  it('shows only examples whose elements, inputs and outputs exist', () => {
    expect(exampleProblems(REPO)).toEqual([]);
  });

  it('finds an example that writes a value the input does not take', () => {
    expect(
      exampleProblems(REPO, {
        button: '<andes-button variant="loud" size="sm">Go</andes-button>',
      }),
    ).toEqual(['button: <andes-button> `variant` does not take "loud"']);
  });

  it('points only at components that exist', () => {
    expect(alternativeProblems(REPO)).toEqual([]);
    expect(
      alternativeProblems(REPO, {
        button: 'Use `andes-switch` or `andes-gadget`.',
      }),
    ).toEqual(['button: `andes-gadget` is not an Andes component']);
  });

  it('finds an example that binds something no component has', () => {
    expect(
      exampleProblems(REPO, {
        button: '<andes-button [tone]="x" (pressed)="y()">Go</andes-button>',
        select: '<andes-picker />',
      }),
    ).toEqual([
      'button: <andes-button> has no input or output `tone`',
      'button: <andes-button> has no input or output `pressed`',
      'select: <andes-picker> is not an Andes component',
    ]);
  });

  it('keeps a pipe in its table cell, even after a backslash', () => {
    expect(tableCell('a | b')).toBe(String.raw`a \| b`);
    expect(tableCell(String.raw`a\|b`)).toBe(String.raw`a\\\|b`);
    expect(tableCell(String.raw`\d+`)).toBe(String.raw`\d+`);
  });

  it('is committed as generated', () => {
    if (process.env['UPDATE_CATALOG'] === '1') {
      rmSync(DOCS, { recursive: true, force: true });
      for (const [file, content] of catalog) {
        mkdirSync(dirname(join(DOCS, file)), { recursive: true });
        writeFileSync(join(DOCS, file), content);
      }
    }
    const committed = existsSync(DOCS)
      ? (readdirSync(DOCS, { recursive: true }) as string[])
          .filter((file) => file.endsWith('.md'))
          .sort()
      : [];
    const stale =
      'packages/ui/docs is stale. Run `UPDATE_CATALOG=1 pnpm nx run architecture:architecture`.';

    expect(committed, stale).toEqual([...catalog.keys()].sort());
    for (const [file, content] of catalog)
      expect(readFileSync(join(DOCS, file), 'utf8'), stale).toBe(content);
  });
});
