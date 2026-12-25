# Code Style

## Phases

A test has exactly three phases in order: arrange, act, assert. Separate them with a blank line. A test with phases of more than 2-3 statements, with whitespace or blank lines inside phases needs `// Arrange`, `// Act`, `// Assert` comments to improve readability.
```ts
it('Unloaded profile has no empty required fields', () => {
  const mockedFields = getMockedField();

  const result = ProfileService.requiredFields(null, mockedFields);

  expect(result).toBe(false);
});
```

Avoid prose in AAA comments. Behavior is stated in the test name, technical explanations or exceptions stay on separate lines.

Indentation inside test creates visual gaps that look like section separation. If a test has any, add comments.
```ts
it('Each project param gets its own selection control', () => {
  const service: ExportFormService = TestBed.inject(
    ExportFormService // visual gap - test needs AAA comments
  );
  const mockParams = [mockParam({ uid: 'a' }), mockParam({ uid: 'b' })];

  service.syncParamControls(1, mockParams);

  expect(service.getFormValues()).toEqual(['a', 'b']);
});
```

All phases must stay inside `it` body. Test factories are banned as they disrupt the natural top-down reading direction, harder to maintain and understand. Use parameterized tests instead.
```ts
const check = (locale: string, expected: string) => {
  setLocale(locale);

  expect(service.getBadgePath()).toContain(expected);
};

// arrange starts here but continues above
it('Russian locale selects a Russian badge', () => check('ru', 'light-ru'));
```

AAA comments are all-or-nothing per test: add all three or none. A missing label confuses the reader. If all suite tests have them, include for new ones too to keep it consistent. All test code falls under at least one phase.

One test - one unit of behavior. Two method calls could mean the test covers two rules, or the public interface leaks internals. Split the test, or report the interface problem to the user. Exception: the rule is about the sequence.
```ts
// x two actions
const clean = service.normalizeName('  John  ');
service.renameUser(userId, clean);

// + one action
service.renameUser(userId, '  John  ');

// + duplicates
service.removeItem(123);
service.removeItem(123);

// + idempotency
service.addItem(123);
service.addItem(456);
tick(1000);

expect(mockedCartApi.sync).toHaveBeenCalledTimes(1);
expect(mockedCartApi.sync).toHaveBeenCalledWith([123, 456]);
```

Multiple assertion phases or `expect` calls outside the assert phase test two behaviors in one test and should be split. Such tests fail for more than one reason, which reduces signal value.
```ts
it('reports no scenes while a second load is pending', fakeAsync(() => {
  // Arrange
  store.load(request);
  tick(300);
  expect(store.hasScenes()).toBe(true); // split

  // Act
  store.load(otherRequest);
  tick(300);

  // Assert
  expect(store.hasScenes()).toBe(false);
}));
```

## Other

Untyped variables with `any` and `unknown` break on refactor or suppress potential regressions.
- For NgRx store types, use `InstanceType<typeof MyStore>`
- `ngMocks.findInstance` always produces `any`, takes return type generic

Independent, isolated tests signal individual regressions, which increases signal value. Declare the tested entity inside the test with an explicit type, after the test-specific mocks. A suite-level variable holds a live instance after the TestBed reset, so a missed assignment passes on stale state. Never share global state between tests. State from a previous test can create false negatives or positives. Mock every dependency of the SUT.

Always prefer mock factories over plain objects for mocking types. Mock factories reduce boilerplate, easy to fix on refactor or type change, improve readability. Always override fields that are important for the test or used for assertion. Global values may change, breaking the test if it relies on them. If a mock factory for your type does not exist, create one. Common mock factory names: `mock{Type}`, `getMock{Type}`, `getMocked{Type}`. Common file names: `{type}.mock.ts` `mock-{type}.ts`.

A test body holds no `if`, no loops, no `try` and no computed expected values. Logic can fail and reduces readability. Prefer expected values as literals. Split branches into separate tests.

Prefer one parameterized test per one rule with several inputs. One table per outcome. Mixed outcomes force an `expected` column and a vague name. Tables hold input data only. A name or a description column belongs in the test name.
```ts
// x one table, two outcomes, name states neither
[[-1, false], [1, true]].forEach(([days, expected]) =>
  it('Validates delivery date', () => ...));

// + clear and simple
[1, 7, 28].forEach((days) =>
  it(`Delivery within one month is valid: ${days} days`, () => ...));
[-1, 0, 29].forEach((days) =>
  it(`Delivery outside one month is invalid: ${days} days`, () => ...));
```

Only test public interface. Treat tested system as a black box. Mocking or tinkering with internals lowers coverage and breaks on refactor.

When testing a UI component, test against its template as its public interface. Avoid calling event handlers directly, prefer emulating events and user interaction for increased coverage. Use `data-testid` attribute and helper functions to get HTML elements. CSS and HTML bindings break on refactor. See scripts/get-element-by-testid.helper.ts for helper functions reference.

Do not assert interaction with stubs. Stubs are getters, mocks are getters and setters. Getting data is not observed behavior, it is how behavior is achieved. Exception: HTTP requests do not change state, but they can fail and take time to complete.
- `localStorage.getItem` - stub
- `localStorage.setItem` - mock

Prefix all test doubles and test data with `mocked`
```ts
let mockedProjectId: WritableSignal<Project['id'] | null>;
let mockedApiService: jasmine.SpyObj<ApiService>;

it('Starting an export downloads the first file of the selected project', () => {
  // Arrange
  mockedProjectId.set(42);
  const mockRequest = mockExportScenesRequest();
  const store: Store = ngMocks.findInstance(ScenesExportStore);
  ...
});
```

Assert exact values. `toBeDefined()` passes for `null`, `toBeTruthy()` passes for any object. Use `toBe`, `toEqual`, `toBeNull()` or `toHaveClass()`. A weak matcher hides a wrong value.

## Jasmine

- `TestBed.flushEffects()` is deprecated, use TestBed.tick() instead
- Type mocks as `jasmine.SpyObj<T>`. `any` breaks on refactor.
- Jasmine removes `spyOn` spies after each spec. Create doubles in `beforeEach` and no clear config is needed.
- No `it.each()`. Use `forEach((x) => it(...))` and put the parameter in the test name.
- Control time with `fakeAsync`, `tick()` and `flush()`. Await observables with `firstValueFrom`.
- Prefer the native matchers `toBeTrue()`, `toBeFalse()` and `toHaveBeenCalledOnceWith()`.
