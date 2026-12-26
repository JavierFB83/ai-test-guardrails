import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assertionsOf, check } from '../scripts/guard.mjs';

const feature = `Feature: F
  Scenario: Save
    When I save
    Then I see "Saved"
    And the price is "15"
    When I reload
    And I wait for the page
    Then the price is "15"`;
const steps = `Then('ok', () => {\n  cy.get('a').should('exist');\n});`;
const files = { 'a.feature': feature, 's.ts': steps };

test('reads only the Then steps, with their And', () => {
  assert.deepEqual(assertionsOf('a.feature', feature),
    ['Save > I see "Saved"', 'Save > the price is "15"', 'Save > the price is "15"']);
});

test('accepts an unchanged suite, new tests and moved tests', () => {
  assert.deepEqual(check(files, files), []);
  assert.deepEqual(check(files, { ...files, 'b.feature': feature }), []);
  assert.deepEqual(check(files, { 'moved.feature': feature, 's.ts': steps }), []);
});

const blocked = {
  'a removed Then step': [{ ...files, 'a.feature': feature.replace('    And the price is "15"\n', '') }, /removed or changed/],
  'a changed expected value': [{ ...files, 'a.feature': feature.replace('"Saved"', '"Error"') }, /removed or changed/],
  'a deleted feature': [{ 's.ts': steps }, /removed or changed/],
  'a removed assertion in code': [{ ...files, 's.ts': steps.replace(".should('exist')", '') }, /removed or changed/],
  'a commented assertion': [{ ...files, 's.ts': steps.replace('  cy.get', '  // cy.get') }, /removed or changed/],
  'a forced click': [{ ...files, 'n.ts': 'cy.get("a").click({ force: true })' }, /forces/],
  'a fixed wait': [{ ...files, 'n.ts': 'cy.wait(500)' }, /fixed wait/],
  'a skipped test': [{ ...files, 'n.ts': 'it.skip("x", () => {})' }, /skipped/],
  'a skipped scenario': [{ ...files, 'a.feature': feature.replace('  Scenario', '  @C1 @skip\n  Scenario') }, /skipped/],
};
for (const [name, [after, reason]] of Object.entries(blocked)) {
  test(`blocks ${name}`, () => assert.match(check(files, after).join('\n'), reason));
}

test('does not complain about a shortcut that was already there, or about waiting for a request', () => {
  const old = { 'n.ts': 'cy.wait(500)' };
  assert.deepEqual(check(old, old), []);
  assert.deepEqual(check({}, { 'n.ts': "cy.wait('@save')" }), []);
});
