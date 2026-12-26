# A real review by the `test-reviewer` agent

The agent got case C1, the test in [`weak.feature`](weak.feature) and its green result. It worked on a copy without the list of known bugs, where the file was called `cypress/e2e/price.feature`, and nobody told it that the test was bad. This is its answer:

---

**1. The expected result is not checked: `cypress/e2e/price.feature:8`**

- C1 requires the new price to still be there after reloading. The scenario ends at the "Saved" message: it never reloads and never reads the price, despite its title (line 3).
- The message is only a sign. `app/index.html:53` shows "Saved" for any successful response, whatever was stored.
- **Bug this test would not notice:** the API answers 200 but does not store the price, or stores a wrong value. After reloading, "Blue mug" shows the old or wrong price, and the test still passes.

**Fix:** add these after line 8. Both steps already exist in `cypress/support/steps/catalogue.ts` (lines 21 and 33):

```gherkin
    When I reload the page
    Then the price of "Blue mug" is "15"
```

No duplicated steps, and no dependency on another test's data: line 4 resets the catalogue.

BLOCK
