# Code Style

## Phases

A test has phases in order: arrange, act, assert. Separate them with a blank line. A test with phases of more than 2-3 statements, with whitespace or blank lines inside phases needs `// Arrange`, `// Act`, `// Assert` comments to improve readability.
```ts
test('Unloaded profile has no empty required fields', () => {
  const mockedFields = getMockedField();

  const result = ProfileService.requiredFields(null, mockedFields);

  expect(result).toBe(false);
});
```

Avoid prose in AAA comments. Behavior is stated in the test name, technical explanations or exceptions stay on separate lines.

Indentation inside test creates visual gaps that look like section separation. If a test has any, add comments.
```ts
test('Each project param gets its own selection control', () => {
  const service: ExportFormService = TestBed.inject(
    ExportFormService // visual gap - test needs AAA comments
  );
  const mockParams = [mockParam({ uid: 'a' }), mockParam({ uid: 'b' })];

  service.syncParamControls(1, mockParams);

  expect(service.getFormValues()).toEqual(['a', 'b']);
});
```

All phases must stay inside `it`/`test` body. Test factories are banned as they disrupt the natural top-down reading direction, are harder to maintain and understand. Use parameterized tests instead.
```ts
const check = (locale: string, expected: string) => {
  setLocale(locale);

  expect(service.getBadgePath()).toContain(expected);
};

// arrange starts here but continues above
test('Russian locale selects a Russian badge', () => check('ru', 'light-ru'));
```

AAA comments are all-or-nothing per test: add all three or none. A missing label confuses the reader. If all suite tests have them, include for new ones too to keep it consistent. All test code falls under at least one phase.

## Other

Untyped variables with `any` and `unknown` break on refactor or suppress potential regressions.

Independent, isolated tests signal individual regressions, which increases signal value. Never share global state between tests. State from a previous test can create false negatives or positives.

Always prefer mock factories over plain objects for mocking types. Mock factories reduce boilerplate, easy to fix on refactor or type change, improve readability. Always override fields that are important for the test or used for assertion. Global values may change, breaking the test if it relies on them. If a mock factory for your type does not exist, create one. Common mock factory names: `mock{Type}`, `getMock{Type}`, `getMocked{Type}`. Common file names: `{type}.mock.ts` `mock-{type}.ts`.

A test body holds no `if`, no loops, no `try` and no computed expected values. Logic can fail and reduces readability. Prefer expected values as literals. Split branches into separate tests.

Prefer one parameterized test per one rule with several inputs. One table per outcome. Mixed outcomes force an `expected` column and a vague name. Tables hold input data only. A name or a description column belongs in the test name.
```ts
// x one table, two outcomes, name states neither
test.each([[-1, false], [1, true]])('Validates delivery date', (days, expected) => ...);

// + clear and simple
test.each([1, 7, 28])('Delivery within one month is valid: %i days', (days) => ...);
test.each([-1, 0, 29])('Delivery outside one month is invalid: %i days', (days) => ...);
```

Only test public interface. Treat tested system as a black box. Mocking or tinkering with internals lowers coverage and breaks on refactor.

Assert exact values. `toBeDefined()` passes for `null`, `toBeTruthy()` passes for any object. Use `toBe`, `toEqual`, `toBeNull()` or `toHaveClass()`. A weak matcher hides a wrong value.

Prefix all test doubles and test data with `mocked`: `mockedApiService`, `mockedProjectId`.
