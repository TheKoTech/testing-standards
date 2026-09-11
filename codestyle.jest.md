# Code Style

> **Draft.** This file is under development. After you apply it, report to the user: rules you found unclear, rules that conflict with another file, and rules you ignored with the reason.

Rules for a single test case. Names: ./naming.md. Case choice and assertions: ./what-to-test.md. Suite mocks: ./mocking-pattern.jest.md.

## Phases

A test has three phases in order: arrange, act, assert. Separate them with a blank line. Add `// arrange`, `// act`, `// assert` comments only when a phase spans several lines.

Keep all three phases in the `it` body. A helper that runs the act or the assert hides the test.

```ts
// x hidden phases: the reader must open the helper to learn the rule
const check = (locale: string, expected: string) => {
  setLocale(locale);
  expect(service.getBadgePath()).toContain(expected);
};
it('Russian locale selects a Russian badge', () => check('ru', 'light-ru'));

// + phases visible in the test
it('Russian locale selects a Russian badge', () => {
  setLocale('ru');
  const service = new BadgeService(mockConfig);

  const path = service.getBadgePath();

  expect(path).toContain('light-ru');
});
```

## One action

Act runs one call. Two calls mean the test covers two rules, or the public API leaks internals. Split the test, or report the API problem to the user. Exception: the rule is about the sequence.

```ts
// x two actions
const clean = service.normalizeName('  John  ');
service.renameUser(userId, clean);

// + one action, the SUT normalizes
service.renameUser(userId, '  John  ');
```

## Isolation

Create the SUT inside the test, after the test specific mocks. A shared instance ignores them.

Never share mutable state between tests. State from a passed test can fail the next one.

Mock every dependency of the SUT.

## No logic

A test body holds no `if`, no loop, no `try` and no computed expected value. Logic can fail and hides the rule. Write expected values as literals. Split branches into separate tests.

```ts
// x branch inside the test
if (expected) expect(result).toBeTruthy();
else expect(result).toBeFalsy();
```

## Parameterized tests

Use `it.each` for one rule with several inputs. One table per outcome. Mixed outcomes force an `expected` column and a vague name.

```ts
// x one table, two outcomes, name states neither
it.each([[-1, false], [1, true]])('Validates delivery date', (days, expected) => ...);

// + one table per outcome
it.each([1, 7, 28])('Delivery within one month is valid: %i days', (days) => ...);
it.each([-1, 0, 29])('Delivery outside one month is invalid: %i days', (days) => ...);
```

Tables hold input data only. A name or a description column belongs in the test name.

## Factories

Factories build data, never lifecycle. A factory takes a partial override and returns a full object.

```ts
const getMockUser = (overrides: Partial<User> = {}): User => ({ id: 0, name: '', ...overrides });
```

Repeated object literals in a table or an arrange phase need a factory.

A factory for a type from the lib's public API needs its own `<type>.mock.ts` file for reuse by other suites. A factory for a type private to one suite stays inline.

## Jest API

- Type mocks as `jest.Mocked<T>`. `any` removes type checks and editor support.
- `toHaveBeenCalledOnceWith` and `toBeTrue` do not exist in jest. Use `toHaveBeenCalledTimes(1)` with `toHaveBeenCalledWith`, and `toBe(true)`.
- `jest.clearAllMocks()` in `beforeEach` clears call history between tests.

## Comments

Keep every comment you find in a test file: eslint directives, `todo`, explanations and documentation.
