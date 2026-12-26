import angularEslint from 'angular-eslint';
import { ESLint, type Linter } from 'eslint';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import tseslint from 'typescript-eslint';
import { andesArchitecture } from '../../eslint-rules/index.mjs';

const ARCHITECTURE_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const FIXTURES = join(ARCHITECTURE_DIR, 'fixtures');
export const REPO = resolve(ARCHITECTURE_DIR, '../..');

/** Where each package lives in a case, so a fixture is a small tree shaped like the repository. */
export const PACKAGE_DIRS = {
  tokens: 'packages/tokens',
  primitives: 'packages/primitives',
  ui: 'packages/ui',
  testing: 'packages/testing',
  app: 'apps/playground',
} as const;
type PackageName = keyof typeof PACKAGE_DIRS;

/** The architecture rules of every package a case contains, rooted at that package's folder. */
export function rulesFor(caseDir: string): Linter.Config[] {
  return (Object.keys(PACKAGE_DIRS) as PackageName[]).flatMap((pkg) => {
    const dir = PACKAGE_DIRS[pkg];
    if (!existsSync(join(caseDir, dir))) return [];
    return andesArchitecture(pkg, {
      root: `${dir}/`,
      tsconfig: join(caseDir, 'tsconfig.json'),
    }) as Linter.Config[];
  });
}

/** The same rules the packages run, with only the parsers and plugins the Nx presets add. */
function configFor(caseDir: string): Linter.Config[] {
  return [
    {
      files: ['**/*.ts'],
      languageOptions: { parser: tseslint.parser as Linter.Parser },
      // As the package configs do: an inline template is linted as a `.html` file of its component.
      processor: angularEslint.processInlineTemplates as never,
      plugins: {
        '@typescript-eslint': tseslint.plugin as never,
        '@angular-eslint': angularEslint.tsPlugin as never,
      },
    },
    {
      files: ['**/*.html'],
      languageOptions: {
        parser: angularEslint.templateParser as Linter.Parser,
      },
      plugins: {
        '@angular-eslint/template': angularEslint.templatePlugin as never,
      },
    },
    ...rulesFor(caseDir),
  ];
}

export interface Reported {
  readonly file: string;
  readonly ruleId: string | null;
  readonly message: string;
}

export async function lintCase(
  kind: 'bad' | 'good',
  name: string,
): Promise<Reported[]> {
  const caseDir = join(FIXTURES, kind, name);
  const eslint = new ESLint({
    cwd: caseDir,
    overrideConfigFile: true,
    overrideConfig: configFor(caseDir),
    ignore: false,
    errorOnUnmatchedPattern: false,
  });
  const results = await eslint.lintFiles(['**/*.ts', '**/*.html']);
  return results.flatMap((result) =>
    result.messages.map((message) => ({
      file: result.filePath.replace(`${caseDir}/`, ''),
      ruleId: message.ruleId,
      message: message.message,
    })),
  );
}
