/** Did the scenario turn red with the bug on? A run without the same scenarios is broken, not a result. */
export function isCaught(healthy, tests, scenario) {
  const titles = (list) => list.map((test) => test.title).sort().join('\n');
  if (titles(tests) !== titles(healthy)) {
    throw new Error(`The run is not valid, so it proves nothing. It returned:\n${titles(tests) || '(no tests)'}`);
  }
  return tests.some((test) => test.title.startsWith(`${scenario} `) && test.state === 'failed');
}
