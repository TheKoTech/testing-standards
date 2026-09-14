# Angular Suite Structure

> **Draft.** This file is under development. After you apply it, report to the user: rules you found unclear, rules that conflict with another file, and rules you ignored with the reason.

Tests are structured in 3 phases: 

- Declare. Define and type all dependencies. Redefining per test creates boilerplate and reduces maintainability. Untyped mocks break on refactor.
- Baseline. Assign empty values to mocks like `''`, `id: 0`, `[]`. Empty values are used as a minimal setup for tests and must not be used for assertion.
- Specialize. All test-specific values, mocks and actions must be contained within the test.

Reset all global state for each test. Mocks are declared once and reassigned per test. It reduces boilerplate and improves maintainability. Tested entity is declared inside each test. Tests might override mocks, therefore assignment must be inside each test. Tested entity defined globally can create flaky tests or miss regressions if a test does not reassign it.

```ts
describe('UserService', () => {
  let mockStore: jest.Mocked<UserStore>;
  let mockApi: jest.Mocked<UserApi>;

  beforeEach(() => {
    // plain jest
    mockStore = {
      getState: jest.fn().mockReturnValue(of({ users: [] })),
      dispatch: jest.fn().mockReturnValue(NEVER),
    } as jest.Mocked<UserStore>;

    // ngMocks
    mockApi = MockService(UserApi, {
      fetchUser: jest.fn().mockReturnValue(of({})),
    }) as jest.Mocked<UserApi>;

    TestBed.configureTestingModule({
      providers: [
        UserService,
        { provide: UserStore, useValue: mockStore },
        { provide: UserApi, useValue: mockApi },
      ],
    });
  });

  it('User data is loaded successfully when id is provided', () => {
    const mockUser = getMockUser({ id: 1, name: 'John' }); // mock factory
    mockApi.fetchUser.mockReturnValue(of(mockUser));
    const service = TestBed.inject(UserService);
    
    service.loadUser(1);

    expect(mockStore.dispatch).toHaveBeenCalledWith(new User(mockUser));
  });
});
```

When creating a new suite, first create a single temporary test case to check suite is configured correctly. A full test that fails from the start wastes time on debugging.

```ts
// todo: remove
it('temp: should create', () => {
  const service = ngMocks.findInstance<MyService>(MyService);
  expect(service).toBeTruthy()
});
```
