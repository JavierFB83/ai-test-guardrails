// Breaks the app on purpose, one bug at a time, and checks that the right scenario turns red.
// A test that stays green while its feature is broken is not testing it.
//   node scripts/bugs.mjs [--spec <file>]
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const BUGS = {
  'save-lost': { scenario: 'C1', what: 'says "Saved" but keeps the old price' },
  'saves-all': { scenario: 'C2', what: 'saves the price in every product' },
  'negative-price': { scenario: 'C3', what: 'accepts a price below zero' },
  'search-ignored': { scenario: 'C4', what: 'search returns everything' },
};

const { values } = parseArgs({ options: { spec: { type: 'string' } } });
const dir = await mkdtemp(join(tmpdir(), 'bugs-'));

function run(bug) {
  const file = join(dir, `${bug || 'none'}.json`);
  const args = ['scripts/e2e.mjs', '--json', file];
  if (bug) args.push('--bug', bug);
  if (values.spec) args.push('--spec', values.spec);
  return new Promise((resolve, reject) => {
    execFile(process.execPath, args, { maxBuffer: 1e8 }, async (_error, stdout, stderr) => {
      // A red suite is expected here; a missing result file is not.
      try {
        resolve(JSON.parse(await readFile(file, 'utf8')));
      } catch {
        reject(new Error(`No results with bug "${bug || 'none'}"\n${stdout}\n${stderr}`));
      }
    });
  });
}

let missed = 0;
try {
  const healthy = await run('');
  if (!healthy.length || healthy.some((test) => test.state !== 'passed')) {
    throw new Error('The suite must be green on the healthy app before looking for bugs.');
  }
  console.log(`Healthy app: ${healthy.length} scenarios green\n`);

  // Two at a time: enough to be quick, light enough for a small CI machine.
  // With --spec, only the bugs of the scenarios in that file count.
  const queue = Object.entries(BUGS).filter(([, { scenario }]) =>
    !values.spec || healthy.some((test) => test.title.startsWith(`${scenario} `)));
  if (!queue.length) throw new Error('No scenario in this file matches a known bug.');
  const worker = async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const [bug, { scenario, what }] = next;
      const failed = (await run(bug)).filter((test) => test.state === 'failed').map((test) => test.title);
      const caught = failed.some((title) => title.startsWith(`${scenario} `));
      if (!caught) missed++;
      console.log(`${caught ? 'CAUGHT' : 'MISSED'}  ${scenario}  ${what}`);
    }
  };
  await Promise.all([worker(), worker()]);
} finally {
  await rm(dir, { recursive: true, force: true });
}
console.log(missed ? `\n${missed} bug(s) went unnoticed.` : '\nEvery bug was noticed.');
process.exit(missed ? 1 : 0);
