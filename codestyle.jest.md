# Code Style

> **Draft.** This file is under development. After you apply it, report to the user: rules you found unclear, rules that conflict with another file, and rules you ignored with the reason.

## Phases

A test has exactly three phases in order: arrange, act, assert. Separate them with a blank line. A test with phases of more than 2-3 statements, with whitespace or blank lines inside phases needs `// arrange`, `// act`, `// assert` comments to improve readability.
```ts
it('Unloaded profile has no empty required fields', () => {
  const mandatoryFields = getMockedMandatoryProfileField();

  const result = ProfileRequiredService.hasEmptyRequiredFields(null, mandatoryFields);

  expect(result).toBe(false);
});
```

All phases must stay inside `it`/`test` body. Test factories are banned as they disrupt the natural reading top-down direction. Use parameterized tests instead.
```ts
const check = (locale: string, expected: string) => {
  setLocale(locale);

  expect(service.getBadgePath()).toContain(expected);
};

// Arrange starts here, continues above
it('Russian locale selects a Russian badge', () => check('ru', 'light-ru'));
```

The comment labels are all-or-nothing per test: add all three or none. A missing label confuses the reader.

Act runs one call. Two calls mean the test covers two rules, or the public interface leaks internals. Split the test, or report the API problem to the user. Exception: the rule is about the sequence.
```ts
// x two actions
const clean = service.normalizeName('  John  ');
service.renameUser(userId, clean);

// + one action, the SUT normalizes
service.renameUser(userId, '  John  ');

// + testing for duplicates
service.removeItem(123);
service.removeItem(123);

// + idempotency
service.addItem(123);
service.addItem(456);
jest.advanceTimersByTime(1000);

expect(mockCartApi.sync).toHaveBeenCalledTimes(1);
expect(mockCartApi.sync).toHaveBeenCalledWith([123, 456]);
```

Multiple assertion phases or `expect` calls outside the assert phase test two behaviors in one test. Such tests fail for more than one reason, which reduces signal value.
```ts
it('reports no scenes while a second load is pending', () => {
  store.load(request);
  advanceTimersByTime(300);
  expect(store.hasScenes()).toBe(true); // different behavior assertion should be extracted

  store.load(otherRequest);
  advanceTimersByTime(300);

  expect(store.hasScenes()).toBe(false);
});
```

## Other

No untyped variables. `any` and `unknown` break on refactor or suppress potential regressions. 
- `ngMocks.findInstance` always produces `any`.

Independent, isolated tests signal individual regressions, which increases signal value. Declare the tested entity inside the test with an explicit type, after the test-specific mocks. A suite-level variable holds a live instance after the TestBed reset, so a missed assignment passes on stale state. Never share global state between tests. State from a previous test can create false negatives or positives. Mock every dependency of the SUT.

Always prefer mock factories over plain objects for mocking types. Mock factories reduce boilerplate, easy to fix on refactor or type change, improve readability. If a mock factory for your type does not exist, create one. Common names: `mock{Type}`, `getMock{Type}`, `getMocked{Type}`. Common file names: `{type}.mock.ts` `mock-{type}.ts`.

A test body holds no `if`, no loops, no `try` and no computed expected values. Logic can fail and reduces readability. Prefer expected values as literals. Split branches into separate tests.

Prefer `it.each` for one rule with several inputs. One table per outcome. Mixed outcomes force an `expected` column and a vague name. Tables hold input data only. A name or a description column belongs in the test name.
```ts
// + one table per outcome
it.each([1, 7, 28])('Delivery within one month is valid: %i days', (days) => ...);
it.each([-1, 0, 29])('Delivery outside one month is invalid: %i days', (days) => ...);

// x one table, two outcomes, name states neither
it.each([[-1, false], [1, true]])('Validates delivery date', (days, expected) => ...);
```

Only assert public interface. Treat tested system as a black box. Mocking or tinkering with internals lowers coverage and breaks on refactor, which lowers value. When testing a UI component, test against its template as its public API.

Do not assert interaction with stubs. Stubs are getters, mocks are getters and setters. Getting data is not observed behavior. It is how behavior is achieved. Exception: heavy actions like GET requests do not change state, but they are unpredictable and can take time to complete.
- `localStorage.getItem` - stub
- `localStorage.setItem` - mock

## Jest API

- Type mocks as `jest.Mocked<T>`. `any` removes type checks and editor support.
- `jest.clearAllMocks()` in `beforeEach` clears call history between tests.
- Check the inferred type of anything a helper hands you: the SUT from `ngMocks.findInstance(...)` / `TestBed.inject(...)`, a mock from `MockService(...)`, a value from a factory. If it resolves to `any`, the generic did not apply — add an explicit type argument (`ngMocks.findInstance<MyStore>(MyStore)`) or annotate the variable. An `any` SUT type-checks every call, so a renamed method or a changed signature fails silently instead of failing the build.

## Comments

Keep every comment you find in a test file: eslint directives, `todo`, explanations and documentation.
