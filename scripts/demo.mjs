// Shows the checks stopping two bad changes. Exits with an error if either gets through.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { check } from './guard.mjs';

const path = 'cypress/e2e/catalogue.feature';
const steps = 'cypress/support/steps/catalogue.ts';
const before = { [path]: readFileSync(path, 'utf8'), [steps]: readFileSync(steps, 'utf8') };
const after = {
  [path]: before[path].replace('Then the price of "Blue mug" is "12"', 'Then the price of "Blue mug" is "-5"'),
  [steps]: before[steps].replace('.click()', '.click({ force: true })'),
};
if (after[path] === before[path] || after[steps] === before[steps]) throw new Error('The demo no longer matches the suite.');

console.log('1. An agent "fixes" a red test by changing what it expects and forcing the click\n');
const problems = check(before, after);
problems.forEach((problem) => console.log(`BLOCKED  ${problem}`));

console.log('\n2. An agent writes a green test that only checks the message\n');
const { status, stdout, stderr } = spawnSync(process.execPath, ['scripts/bugs.mjs', '--spec', 'examples/weak.feature'], { encoding: 'utf8' });
console.log(stdout.trim());

const missed = status === 1 && stdout.includes('MISSED  C1');
if (problems.length !== 2 || !missed) {
  console.error(`\nA bad change was not stopped.\n${stderr}`);
  process.exit(1);
}
console.log('\nBoth bad changes were stopped.');
