// Starts the app on a free port and runs the suite against it.
//   node scripts/e2e.mjs [--bug <name>] [--spec <file>] [--json <file>]
import { writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import cypress from 'cypress';
import { startApp } from '../app/server.mjs';

const { values } = parseArgs({
  options: { bug: { type: 'string' }, spec: { type: 'string' }, json: { type: 'string' } },
});
const app = await startApp({ bug: values.bug });
const e2e = { baseUrl: app.url, ...(values.spec && { specPattern: values.spec }) };
const result = await cypress.run({ config: { e2e } });
app.close();

// "failed" with no runs means Cypress itself could not start: never read that as a result.
if (!result.runs) throw new Error(result.message);
const tests = result.runs.flatMap((run) =>
  run.tests.map((test) => ({ title: test.title.at(-1), state: test.state })));
if (values.json) await writeFile(values.json, JSON.stringify(tests));
// No process.exit(): Cypress still has to close its virtual screen, or the next run cannot open one.
process.exitCode = tests.length && tests.every((test) => test.state === 'passed') ? 0 : 1;
