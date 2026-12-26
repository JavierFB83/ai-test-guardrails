---
name: create-test
description: Automate one test case from requirements/ and prove that it works. Use when asked to create, automate or fix a test in this repository.
---

# Create a test

1. **Read the case** in `requirements/`. If the expected result is unclear, ask. Do not guess.
2. **Build it** with the `test-builder` agent. Give it the case ID.
3. **Add a bug.** Each case needs a bug in `app/server.mjs` (`BUG=<name>`) and its line in `BUGS` (`scripts/bugs.mjs`). This is the only edit allowed in `scripts/`, and the person must see it.
4. **Run the checks** yourself and keep their output:
   - `npm run guard`
   - `npm run bugs` (it also runs the suite on the healthy app)
5. **Review it** with the `test-reviewer` agent. Give it the case, the changed files and the output of step 4. Do not give it the builder's explanation.
6. If the reviewer blocks, send its findings to the builder and repeat from step 4. After two rounds, stop and explain what is left.
7. **Hand over** to the person: what changed, the output of the checks and anything they have to decide.
