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
  let mockedStore: jasmine.SpyObj<UserStore>;
  let mockedApi: jasmine.SpyObj<UserApi>;
  let mockedStorage: jasmine.SpyObj<Storage>;

  beforeEach(() => {
    // ngMocks
    mockedStore = MockService(UserStore) as jasmine.SpyObj<UserStore>;
    mockedApi = MockService(UserApi) as jasmine.SpyObj<UserApi>;

    // plain jasmine
    mockedStorage = jasmine.createSpyObj<Storage>(["getItem"]);

    mockedStore.getState.and.returnValue(of({ users: [] }));
    mockedStore.dispatch.and.returnValue(NEVER);
    mockedApi.fetchUser.and.returnValue(of(mockUser()));
    mockedStorage.getItem.and.returnValue("");

    TestBed.configureTestingModule({
      providers: [
        UserService,
        { provide: UserStore, useValue: mockedStore },
        { provide: UserApi, useValue: mockedApi },
        { provide: WA_LOCAL_STORAGE, useValue: mockedStorage },
      ],
    });
  });

  it("User data is loaded successfully when id is provided", () => {
    // Arrange
    const mockedUser = mockUser({ id: 1, name: "John" }); // mock factory
    mockedApi.fetchUser.and.returnValue(of(mockedUser));
    mockedStorage.getItem.and.returnValue("John");
    const service: UserService = TestBed.inject(UserService);

    // Act
    service.loadUser(1);

    // Assert
    expect(mockedStore.dispatch).toHaveBeenCalledWith(mockedUser);
  });
});
```

## Jasmine

Type every test double as `jasmine.SpyObj<T>`. `any` breaks on refactor.

`MockService(T)` from ng-mocks creates empty functions, not spies. Call `ngMocks.autoSpy("jasmine")` in `beforeAll` and `ngMocks.autoSpy("reset")` in `afterAll`. Without it `.and` and `.withArgs` are undefined. One call in `test.ts` covers all suites.

Create a double for a getter-only member with `jasmine.createSpyObj<T>([], ['prop$'])`. Read the getter spy with `Object.getOwnPropertyDescriptor(mocked, 'prop$')?.get as jasmine.Spy`.

Route return values by argument with `withArgs`. When a test changes the value after it creates the entity, return a `BehaviorSubject` and call `next()`.

```ts
mockedStore.select.withArgs(SettingsSelectors.locale).and.returnValue(mockedLocale$);
```

Provide every injection token the tested entity reads, including tokens with a factory. A missing token runs the real factory and fails on its dependencies.

Override providers before the first `TestBed.inject` or `createComponent`. `TestBed.overrideProvider` fails after the first instance. Entities that read providers in a constructor or field initializer need this.

Replace child components with `MockComponent(Child)`. Standalone children go to `imports`, others to `declarations`. Read a bound input with `ngMocks.input(debugElement, 'name')`. Add `CUSTOM_ELEMENTS_SCHEMA` for children the test ignores.

When creating a new suite, first create a single temporary test case to check suite is configured correctly. A full test that fails from the start wastes time on debugging. Once you write real tests, always remove temp "should create" test as they are trivial and worthless.
```ts
// todo: remove
it('temp: should create', () => {
  expect(TestBed.inject(MyService)).toBeTruthy();
});
```

## Verify

Prove that each test guards its rule. Break the rule in the source, run the suite and expect at least one failure. Revert the change. A suite that stays green protects nothing.
