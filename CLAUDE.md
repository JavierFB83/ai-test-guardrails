# Working in this repository

- Test cases live in `requirements/`. Every scenario title starts with its case ID (`C1 - …`).
- Reuse the steps in `cypress/support/steps/` and the page object before writing new ones.
- Check the value that matters, after reloading when something is saved. A message is not proof.
- If a test is red because the app is wrong, leave it red and report the bug.
- Never edit `scripts/`, `test/` or `.github/` to make a change pass.
- Never commit, push or merge. A person does that.

To write a test, use the `create-test` skill.
