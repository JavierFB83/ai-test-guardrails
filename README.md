# AI test guardrails

[![Checks](https://github.com/JavierFB83/ai-test-guardrails/actions/workflows/ci.yml/badge.svg)](https://github.com/JavierFB83/ai-test-guardrails/actions/workflows/ci.yml)

An AI agent can write a green test that checks nothing. This repository shows how I stop that: agents write and review the tests, scripts verify what they say, and a person decides.

It is a small, complete example: a product catalogue, four Cypress and Cucumber tests, two agents and the checks around them.

> **En español:** un ejemplo pequeño y completo de cómo hago fiables los tests escritos con IA. Los agentes escriben y revisan, los scripts comprueban lo que dicen y una persona decide.

## Three checks, three kinds of bad test

| Check | Stops | How |
|---|---|---|
| **Guard** (script) | Turning a test green by checking less | Compares the tests with the main branch. Blocks removed or changed assertions, forced clicks, fixed waits and skipped tests |
| **Bugs** (script) | Tests that stay green when the feature is broken | Breaks the app on purpose, one bug at a time, and expects the right scenario to fail |
| **Reviewer** (agent) | Tests that do not match their case | Reads the case, the test and its result, but never the author's explanation |

## See it work

You need Node.js 22 or later.

```bash
git clone https://github.com/JavierFB83/ai-test-guardrails.git
cd ai-test-guardrails
npm ci
npm run demo
```

The demo makes two bad changes, and both are stopped:

```text
1. An agent "fixes" a red test by changing what it expects and forcing the click

BLOCKED  assertion removed or changed: C3 - A negative price is rejected > the price of "Blue mug" is "12"
BLOCKED  forces an action the user could not do: cypress/support/steps/catalogue.ts: cataloguePage.save(name).click({ force: true });

2. An agent writes a green test that only checks the message

MISSED  C1  says "Saved" but keeps the old price
```

The second one is [`examples/weak.feature`](examples/weak.feature). It passes, breaks no rule and looks reasonable, but it trusts the message instead of the saved price. The reviewer agent blocked it too: [read its review](examples/review.md).

To see the guard stop a change on GitHub, open the [example pull request](https://github.com/JavierFB83/ai-test-guardrails/pull/1). It removes one assertion: the tests stay green, but the guard is red. It stays open on purpose.

## How a test is made

1. A person picks a case from [`requirements/`](requirements/catalogue.md).
2. The [builder](.claude/agents/test-builder.md) writes the scenario, reusing the steps that exist.
3. The scripts run the guard, the suite and the bugs.
4. The [reviewer](.claude/agents/test-reviewer.md) judges the result without seeing the builder's notes.
5. A person reads the proposal and decides. The agents are told never to commit or merge.

The [`create-test`](.claude/skills/create-test/SKILL.md) skill describes these steps for Claude Code. Open the repository with it and ask: *"Automate case C1"*.

## Commands

| Command | What it does |
|---|---|
| `npm run open` | Opens Cypress with the app running |
| `npm run e2e` | Runs the four scenarios |
| `npm run bugs` | Checks that the tests notice every bug |
| `npm run guard` | Compares your tests with `origin/main` |
| `npm test` | Tests the guard itself |
| `npm run demo` | Shows the checks stopping two bad changes |

## Limits

- The guard reads text, not meaning. It also blocks justified changes: a person accepts those with the `assertions-reviewed` label.
- The bugs check only knows the bugs in its list. Each new case needs its own.
- The reviewer is a model and can be wrong. That is why it is not the only check, and why a person has the last word.

## Author

Javier Flores, QA Lead and Cypress Ambassador. [Portfolio](https://javierfb83.github.io/) · [LinkedIn](https://www.linkedin.com/in/javier-flores-qa/)
