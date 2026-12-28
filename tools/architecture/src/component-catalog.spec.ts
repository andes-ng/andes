import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { componentCatalog, exampleProblems } from './component-catalog';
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
    expect(card('select')).toContain('| `open` | two-way |');
    expect(card('select')).toContain('| `aria-label` | input |');
    expect(card('select')).not.toContain('openState');
  });

  it('lists every part of a compound component with its content slots', () => {
    expect(card('table')).toContain('### `AndesTableCell`');
    expect(card('table')).toContain('`[andesTableTop]`');
    expect(card('button')).toContain('`[slot=icon-start]`');
  });

  it('offers a decision table that says when not to use each one', () => {
    const index = catalog.get('index.md') ?? '';

    expect(index).toContain('| Component | Use it for | Not for |');
    for (const name of ['button', 'select', 'table'])
      expect(index).toContain(`[${name}](${name}.md)`);
  });

  it('lists the design tokens with their values', () => {
    expect(catalog.get('tokens.md')).toContain(
      '| `--andes-font-weight-regular` | `400` |',
    );
  });

  it('shows only examples whose elements, inputs and outputs exist', () => {
    expect(exampleProblems(REPO)).toEqual([]);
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

  it('is committed as generated', () => {
    for (const [file, content] of catalog) {
      const path = join(DOCS, file);
      if (process.env['UPDATE_CATALOG'] === '1') {
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, content);
      }
      expect(
        existsSync(path) ? readFileSync(path, 'utf8') : '',
        `packages/ui/docs/${file} is stale. Run \`UPDATE_CATALOG=1 pnpm nx run architecture:architecture\`.`,
      ).toBe(content);
    }
  });
});
