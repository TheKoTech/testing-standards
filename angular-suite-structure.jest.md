# Angular Suite Structure

> **Draft.** This file is under development. After you apply it, report to the user: rules you found unclear, rules that conflict with another file, and rules you ignored with the reason.

Tests are structured in 3 phases:

- Declare. Define and type all test doubles for dependencies, prefix all test doubles with `mocked`. Redefining per test creates boilerplate and reduces maintainability. Untyped mocks break on refactor.
- Baseline. Assign empty values to mocks like `''`, `id: 0`, `[]`. Empty values are used as a minimal setup for tests and must not be used for assertion.
- Specialize. All test-specific values, mocks and actions must be contained within the test.

Always create test doubles with a maintained mocking library when the repo has one, for example ng-mocks. Avoid abandoned libraries like ts-mockito, even when the repo uses them. Without a library, use plain runner spies.

Reset all global state for each test. Mocks are declared once and reassigned per test. It reduces boilerplate and improves maintainability. Tested entity is declared inside each test. Tests might override mocks, therefore assignment must be inside each test. Tested entity defined globally can create flaky tests or miss regressions if a test does not reassign it.

```ts
describe("UserService", () => {
  let mockedStore: jest.Mocked<UserStore>;
  let mockedApi: jest.Mocked<UserApi>;
  let mockedStorage: jest.Mocked<Storage>;

  beforeEach(() => {
    // plain jest
    mockedStore = {
      getState: jest.fn().mockReturnValue(of({ users: [] })),
      dispatch: jest.fn().mockReturnValue(NEVER),
    } as jest.Mocked<UserStore>;

    // ngMocks
    mockedApi = MockService(UserApi, {
      fetchUser: jest.fn().mockReturnValue(of({})),
    }) as jest.Mocked<UserApi>;

    TestBed.configureTestingModule({
      providers: [
        UserService,
        { provide: UserStore, useValue: mockedStore },
        { provide: UserApi, useValue: mockedApi },
      ],
    });
  });

  it("User data is loaded successfully when id is provided", () => {
    // Arrange
    const mockedUser = mockUser({ id: 1, name: "John" }); // mock factory
    mockedApi.fetchUser.mockReturnValue(of(mockedUser));
    mockedStorage.getItem.and.mockReturnValue("John");
    const service = TestBed.inject(UserService);

    // Act
    service.loadUser(1);

    // Assert
    expect(mockedStore.dispatch).toHaveBeenCalledWith(mockedUser);
  });
});
```

When creating a new suite, first create a single temporary test case to check suite is configured correctly. A full test that fails from the start wastes time on debugging. Once you write real tests, always remove temp "should create" test as they are trivial and worthless.
```ts
// todo: remove
it("temp: should create", () => {
  expect(ngMocks.findInstance<MyService>(MyService)).toBeTruthy();
});
```

## Verify

Prove that each test guards its rule. Break the rule in the source, run the suite and expect at least one failure. Revert the change. A suite that stays green protects nothing.
