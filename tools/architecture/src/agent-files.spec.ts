import { spawnSync } from 'node:child_process';
import {
  appendFileSync,
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { REPO } from './lint-case';

const SCRIPT = join(REPO, 'scripts/agent-files.sh');

// A stand-in for APM: it records each call and installs the lock's content as the one skill.
const FAKE_APM = `#!/bin/sh
echo "$*" >> "$APM_LOG"
[ -n "$APM_FAILS" ] && exit 1
[ -n "$APM_HANGS" ] && exec sleep 30
mkdir -p .claude/skills/one .agents/skills/one apm_modules
cp apm.lock.yaml .claude/skills/one/SKILL.md
cp apm.lock.yaml .agents/skills/one/SKILL.md
`;

let sandbox: string;
let main: string;
let env: NodeJS.ProcessEnv;

function exec(command: string, args: string[], cwd: string, extra = {}) {
  return spawnSync(command, args, {
    cwd,
    encoding: 'utf8',
    env: { ...env, ...extra },
  });
}

const git = (cwd: string, ...args: string[]) => exec('git', args, cwd);
const agentFiles = (cwd: string, extra = {}) =>
  exec('bash', [SCRIPT], cwd, extra);
const apmRuns = () =>
  existsSync(env['APM_LOG'] as string)
    ? readFileSync(env['APM_LOG'] as string, 'utf8')
        .trim()
        .split('\n').length
    : 0;
const installed = (cwd: string) =>
  readFileSync(join(cwd, '.claude/skills/one/SKILL.md'), 'utf8');

function worktree(): string {
  const path = join(sandbox, 'other');
  git(main, 'worktree', 'add', '-q', path, '-b', 'feature/other');
  return path;
}

beforeEach(() => {
  sandbox = mkdtempSync(join(tmpdir(), 'agent-files-'));
  main = join(sandbox, 'main');
  const bin = join(sandbox, 'bin');
  mkdirSync(bin);
  writeFileSync(join(bin, 'apm'), FAKE_APM);
  chmodSync(join(bin, 'apm'), 0o755);

  // A git hook exports GIT_DIR and friends, which would point these commands at the real repository.
  const clean = Object.fromEntries(
    Object.entries(process.env).filter(([name]) => !name.startsWith('GIT_')),
  );
  env = {
    ...clean,
    PATH: `${bin}:${process.env['PATH']}`,
    APM_LOG: join(sandbox, 'apm.log'),
    GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_AUTHOR_NAME: 't',
    GIT_AUTHOR_EMAIL: 't@example.com',
    GIT_COMMITTER_NAME: 't',
    GIT_COMMITTER_EMAIL: 't@example.com',
  };

  mkdirSync(join(main, '.apm/skills/own'), { recursive: true });
  writeFileSync(join(main, '.apm/skills/own/SKILL.md'), 'own\n');
  writeFileSync(join(main, 'apm.yml'), 'name: x\n');
  writeFileSync(join(main, 'apm.lock.yaml'), 'v1\n');
  writeFileSync(
    join(main, '.gitignore'),
    'apm_modules/\n.claude/skills/\n.agents/skills/\n',
  );
  git(main, 'init', '-q', '-b', 'main');
  git(main, 'add', '.');
  git(main, 'commit', '-qm', 'init');
});

afterEach(() => rmSync(sandbox, { recursive: true, force: true }));

describe('the agent files a checkout or a merge brings up to date', () => {
  it('installs them with APM in a fresh clone', () => {
    expect(agentFiles(main).status).toBe(0);
    expect(installed(main)).toBe('v1\n');
  });

  it('leaves APM alone when nothing it installs from has changed', () => {
    agentFiles(main);
    agentFiles(main);
    expect(apmRuns()).toBe(1);
  });

  it('installs again when the lock file changes', () => {
    agentFiles(main);
    writeFileSync(join(main, 'apm.lock.yaml'), 'v2\n');
    agentFiles(main);
    expect(installed(main)).toBe('v2\n');
  });

  it('installs again when a skill of this repository changes', () => {
    agentFiles(main);
    appendFileSync(join(main, '.apm/skills/own/SKILL.md'), 'more\n');
    agentFiles(main);
    expect(apmRuns()).toBe(2);
  });

  it('copies them into a new worktree from the main one, without APM', () => {
    agentFiles(main);
    const other = worktree();
    expect(agentFiles(other).status).toBe(0);
    expect(installed(other)).toBe('v1\n');
    expect(apmRuns()).toBe(1);
  });

  it('installs in a worktree whose lock differs from the main one', () => {
    agentFiles(main);
    const other = worktree();
    writeFileSync(join(other, 'apm.lock.yaml'), 'v2\n');
    agentFiles(other);
    expect(installed(other)).toBe('v2\n');
    expect(installed(main)).toBe('v1\n');
  });

  it('installs exactly what the lock file records', () => {
    agentFiles(main);
    expect(readFileSync(env['APM_LOG'] as string, 'utf8')).toBe(
      'install --frozen\n',
    );
  });

  it('warns and lets the checkout finish when the install fails', () => {
    const failed = agentFiles(main, { APM_FAILS: '1' });
    expect(failed.status).toBe(0);
    expect(failed.stderr).toContain('apm install --frozen');
    agentFiles(main);
    expect(installed(main)).toBe('v1\n');
  });

  it('stops an install that hangs, so it cannot keep the APM lock', () => {
    const hung = agentFiles(main, {
      APM_HANGS: '1',
      AGENT_FILES_TIMEOUT: '1',
    });
    expect(hung.status).toBe(0);
    expect(hung.stderr).toContain('1 seconds');
  }, 15_000);

  it('needs no APM to copy them into a new worktree', () => {
    agentFiles(main);
    const other = worktree();
    agentFiles(other, { PATH: '/usr/bin:/bin' });
    expect(installed(other)).toBe('v1\n');
  });
});
