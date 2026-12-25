# Angular

## Suite example

Shown with Jest. For Jasmine, replace the doubles per jasmine.md.
```ts
describe('UserService', () => {
  let mockedStore: jest.Mocked<UserStore>;
  let mockedApi: jest.Mocked<UserApi>;

  beforeEach(() => {
    // plain jest
    mockedStore = {
      getState: jest.fn().mockReturnValue(of({ users: [] })),
      dispatch: jest.fn().mockReturnValue(NEVER),
    } as jest.Mocked<UserStore>;

    // ngMocks
    mockedApi = MockService(UserApi, {
      fetchUser: jest.fn().mockReturnValue(of(mockUser())),
    }) as jest.Mocked<UserApi>;

    TestBed.configureTestingModule({
      providers: [
        UserService,
        { provide: UserStore, useValue: mockedStore },
        { provide: UserApi, useValue: mockedApi },
      ],
    });
  });

  it('User data is loaded successfully when id is provided', () => {
    // Arrange
    const mockedUser = mockUser({ id: 1, name: 'John' }); // mock factory
    mockedApi.fetchUser.mockReturnValue(of(mockedUser));
    const service: UserService = TestBed.inject(UserService);

    // Act
    service.loadUser(1);

    // Assert
    expect(mockedStore.dispatch).toHaveBeenCalledWith(mockedUser);
  });
});
```

## Providers

Provide every injection token the tested entity reads, including tokens with a factory. A missing token runs the real factory and fails on its dependencies.

Override providers before the first `TestBed.inject` or `createComponent`. `TestBed.overrideProvider` fails after the first instance. Entities that read providers in a constructor or field initializer need this.

## Components

Replace child components with `MockComponent(Child)`. Standalone children go to `imports`, others to `declarations`. Read a bound input with `ngMocks.input(debugElement, 'name')`. Add `CUSTOM_ELEMENTS_SCHEMA` for children the test ignores.

Get elements by `data-testid` with helper functions. See scripts/get-element-by-testid.helper.ts for reference.

## Types and API

- For NgRx store types, use `InstanceType<typeof MyStore>`
- `ngMocks.findInstance` always produces `any`, takes return type generic
- `TestBed.flushEffects()` is deprecated, use `TestBed.tick()` instead
