// Blocks a change that makes the tests check less, even if they are green.
//   node scripts/guard.mjs [--base <git ref>]     (default: origin/main)
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';

const SHORTCUTS = [
  [/force:\s*true/, 'forces an action the user could not do'],
  [/cy\.wait\(\s*[\d_]+/, 'fixed wait'],
  [/\b(?:it|describe|context|specify)\.(?:skip|only)\b|\bx(?:it|describe)\(/, 'skipped or isolated test'],
  [/^\s*@.*(?:skip|only|wip)\b/i, 'skipped or isolated scenario'],
];

const count = (items) => items.reduce((map, item) => map.set(item, (map.get(item) ?? 0) + 1), new Map());

/** What a file checks: Then steps by scenario in a feature, assertions in code. */
export function assertionsOf(path, text) {
  const lines = text.split('\n').map((line) => line.trim());
  if (!path.endsWith('.feature')) {
    return lines.filter((line) => !line.startsWith('//') && /\bexpect\(|\bassert[.(]|\.should\(/.test(line));
  }
  const found = [];
  let scenario = '';
  let inThen = false;
  for (const line of lines) {
    const [, title] = line.match(/^(?:Scenario(?: Outline)?|Example|Background):\s*(.*)/) ?? [];
    if (title !== undefined) [scenario, inThen] = [title, false];
    else if (/^(?:Given|When)\b/.test(line)) inThen = false;
    else if (/^Then\b/.test(line)) inThen = true;
    if (inThen && /^(?:Then|And|But|\*)\s/.test(line)) {
      found.push(`${scenario} > ${line.replace(/^(?:Then|And|But|\*)\s+/, '')}`);
    }
  }
  return found;
}

/** Compares two versions of the test files ({ path: text }) and returns the reasons to block. */
export function check(before, after) {
  const problems = [];
  const all = (files) => Object.entries(files).flatMap(([path, text]) => assertionsOf(path, text));

  // Counted over the whole change, so moving a test to another file is fine.
  const now = count(all(after));
  for (const [assertion, times] of count(all(before))) {
    if ((now.get(assertion) ?? 0) < times) problems.push(`assertion removed or changed: ${assertion}`);
  }
  for (const [path, text] of Object.entries(after)) {
    const old = count((before[path] ?? '').split('\n').map((line) => line.trim()));
    for (const line of text.split('\n')) {
      const left = old.get(line.trim()) ?? 0;
      if (left) {
        old.set(line.trim(), left - 1);
        continue;
      }
      for (const [pattern, reason] of SHORTCUTS) {
        if (pattern.test(line)) problems.push(`${reason}: ${path}: ${line.trim()}`);
      }
    }
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { base: { type: 'string', default: 'origin/main' } } });
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
  const list = (text) => text.split('\0').filter((path) => /\.(?:feature|[cm]?[jt]s)$/.test(path));
  const base = git('merge-base', values.base, 'HEAD').trim();
  const before = Object.fromEntries(
    list(git('ls-tree', '-rz', '--name-only', base, '--', 'cypress')).map((path) => [path, git('show', `${base}:${path}`)]));
  const after = Object.fromEntries(
    list(git('ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', 'cypress')).flatMap((path) => {
      try {
        return [[path, readFileSync(path, 'utf8')]];
      } catch {
        return []; // deleted in the working tree
      }
    }));
  const problems = check(before, after);
  problems.forEach((problem) => console.log(`BLOCKED  ${problem}`));
  console.log(problems.length
    ? '\nA person has to decide whether this change is right.'
    : 'OK: the tests check at least as much as before.');
  process.exit(problems.length ? 1 : 0);
}
