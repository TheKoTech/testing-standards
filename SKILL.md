---
name: unit-testing-standards
description: Describes codestyle and rules on writing or reviewing unit tests. Use when reviewing, editing, planning or debugging unit vitest/jest/jasmine tests
---

# Unit Testing Standards

## Core

In larger codebases regressions are more frequent and fixing them can cause more regressions. Tests catch regressions and keep codebase growth stable. Best tests provide most value. Test that covers more code provides better protection, therefore higher value. Fragile tests fail on refactor without behavior changes, waste development time, therefore lower value. Trivial tests have low code coverage and provide low value. All tests cost time to write and maintain, both lower value.

## Speed

Keep tests fast: under 100 ms each. Every run waits for the slowest tests, and the suite grows. Never wait real time for a timer, timeout or debounce: use {runner} fake timers (`vi.useFakeTimers()`, `jest.useFakeTimers()`, `jasmine.clock()`) and advance them explicitly.

## Rules

Rules below *usually* result in higher test value. If following a rule lowers it or makes no difference, ignore the rule.

Replace {runner} with vitest, jest or jasmine per project. Each file below is relative to this skill's base directory, given above. Build the absolute path and read it with the Read tool, not a shell command. Read only the relevant files for your task:

- naming.md when editing or reviewing test case names — done
- what-to-test.md when deciding what code to cover or reviewing for coverage — done
- mock-factories.md when creating or reviewing mock factories — done
- angular-suite-structure.{runner}.md when creating a new angular test suite, mocking global suite dependencies or reviewing a test sutie - jest and jasmine draft, vitest missing
- codestyle.{runner}.md when editing or reviewing code inside test bodies. It describes best case-specific practices and how to fix anti-patterns - jest and jasmine draft, vitest missing
