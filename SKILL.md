---
name: testing-standards
description: Describes codestyle and rules on writing or reviewing unit and integration tests. Use when reviewing, editing, planning or debugging vitest/jest/jasmine unit tests or Playwright browser tests
---

# Testing Standards

## Core

In larger codebases regressions are more frequent and fixing them can cause more regressions. Tests catch regressions and keep codebase growth stable. Best tests provide most value. Test that covers more code provides better protection, therefore higher value. Fragile tests fail on refactor without behavior changes, waste development time, therefore lower value. Trivial tests have low code coverage and provide low value. Slow tests delay feedback, slow down development, therefore have lower value. All tests cost time to write and maintain, both lower value.

## Verify

Prove that each test guards its rule. Break the rule in the source, run the suite and expect at least one failure. Revert the change. A suite that stays green protects nothing and has no value.

## Rules

Rules below *usually* result in higher test value. If following a rule lowers it or makes no difference, ignore the rule.

Each file below is relative to this skill's base directory, given above. Build the absolute path and read it with the Read tool, not a shell command. Read only the relevant files for your task.

- naming.md when editing or reviewing test case names
- what-to-test.md when deciding what code to cover or reviewing for coverage
- mock-factories.md when creating or reviewing mock factories
- codestyle.md when editing or reviewing code inside test bodies
- page-objects.md when creating or reviewing page objects for integration tests - draft

When writing or reviewing tests of each kind:

- unit-tests.md - one class, function or component. File dependencies mocked
- integration-tests.md - whole app in a browser. HTTP and app dependencies mocked - draft

Test framework in use:

- jest.md
- jasmine.md - draft
- playwright.md - draft
- vitest.md - missing

App framework or UI kit:

- angular.md for unit tests - draft
- taiga.md for integration tests of an app with `@taiga-ui/*` - draft
- vue.md, node.md - missing

After you apply a draft file, report to the user: rules you found unclear, rules that conflict with another file, and rules you ignored with the reason.
