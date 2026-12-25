# Unit Tests

## One behavior

A unit test has exactly three phases: one arrange, one act, one assert.

One test - one unit of behavior. A test of two rules fails ambiguously and costs more to maintain. Two method calls could mean the test covers two rules, or the public interface leaks internals. Split the test, or report the interface problem to the user. Exception: the rule is about the sequence.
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
jest.advanceTimersByTime(1000);

expect(mockedCartApi.sync).toHaveBeenCalledTimes(1);
expect(mockedCartApi.sync).toHaveBeenCalledWith([123, 456]);
```

Multiple assertion phases or `expect` calls outside the assert phase test two behaviors in one test and should be split. Such tests fail for more than one reason, which reduces signal value.
```ts
it('Reports no scenes while a second load is pending', () => {
  // Arrange
  store.load(request);
  jest.advanceTimersByTime(300);
  expect(store.hasScenes()).toBe(true); // split

  // Act
  store.load(otherRequest);
  jest.advanceTimersByTime(300);

  // Assert
  expect(store.hasScenes()).toBe(false);
});
```

Test name states one unit of behavior for maintainability and focused failures. Names that join behavior with "and" signals the test checks too much and should split.
`Cart is emptied and total resets after checkout` → `Cart is empty after checkout completes`, `Total resets after checkout completes`

## Speed

Keep tests fast: under 100 ms each. Every run waits for the slowest tests, and the suite grows. Never wait real time for a timer, timeout or debounce: use the runner's fake timers (`vi.useFakeTimers()`, `jest.useFakeTimers()`, `jasmine.clock()`) and advance them explicitly.

## Suite structure

Tests are structured in 3 phases:

- Declare. Define and type all test doubles for dependencies, prefix all test doubles with `mocked`. Redefining per test creates boilerplate and reduces maintainability. Untyped mocks break on refactor.
- Baseline. Assign empty values to mocks like `''`, `id: 0`, `[]`. Empty values are used as a minimal setup for tests and must not be used for assertion.
- Specialize. All test-specific values, mocks and actions must be contained within the test.

Always create test doubles with a maintained mocking library when the repo has one, for example ng-mocks. Avoid abandoned libraries like ts-mockito, even when the repo uses them. Without a library, use plain runner spies.

Reset all global state for each test. Mocks are declared once and reassigned per test. It reduces boilerplate and improves maintainability.

Declare the tested entity inside each test with an explicit type, after the test-specific mocks. Tests might override mocks, therefore assignment must be inside each test. A suite-level variable holds a live instance after the reset, so a missed assignment passes on stale state. Mock every dependency of the tested entity.

When creating a new suite, first create a single temporary test case to check suite is configured correctly. A full test that fails from the start wastes time on debugging. Once you write real tests, always remove temp "should create" test as they are trivial and worthless.
```ts
// todo: remove
it('temp: should create', () => {
  expect(TestBed.inject(MyService)).toBeTruthy();
});
```

## Interaction

When testing a UI component, test against its template as its public interface. Avoid calling event handlers directly, prefer emulating events and user interaction for increased coverage. Use `data-testid` attribute and helper functions to get HTML elements. CSS and HTML bindings break on refactor.

Do not assert interaction with stubs. Stubs are getters, mocks are getters and setters. Getting data is not observed behavior, it is how behavior is achieved. Exception: HTTP requests do not change state, but they can fail and take time to complete.
- `localStorage.getItem` - stub
- `localStorage.setItem` - mock
