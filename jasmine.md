# Jasmine

- Type every test double as `jasmine.SpyObj<T>`. `any` breaks on refactor.
- Jasmine removes `spyOn` spies after each spec. Create doubles in `beforeEach` and no clear config is needed.
- Prefer the native matchers `toBeTrue()`, `toBeFalse()` and `toHaveBeenCalledOnceWith()`.
- In Angular, control time with `fakeAsync`, `tick()` and `flush()`. Await observables with `firstValueFrom`.

No `it.each()`. Use `forEach((x) => it(...))` and put the parameter in the test name.
```ts
[1, 7, 28].forEach((days) =>
  it(`Delivery within one month is valid: ${days} days`, () => ...));
[-1, 0, 29].forEach((days) =>
  it(`Delivery outside one month is invalid: ${days} days`, () => ...));
```

## Test doubles

```ts
// ngMocks
mockedApi = MockService(UserApi) as jasmine.SpyObj<UserApi>;
mockedApi.fetchUser.and.returnValue(of(mockUser()));

// plain jasmine
mockedStorage = jasmine.createSpyObj<Storage>(['getItem']);
mockedStorage.getItem.and.returnValue('');
```

`MockService(T)` from ng-mocks creates empty functions, not spies. Call `ngMocks.autoSpy('jasmine')` in `beforeAll` and `ngMocks.autoSpy('reset')` in `afterAll`. Without it `.and` and `.withArgs` are undefined. One call in `test.ts` covers all suites.

Create a double for a getter-only member with `jasmine.createSpyObj<T>([], ['prop$'])`. Read the getter spy with `Object.getOwnPropertyDescriptor(mocked, 'prop$')?.get as jasmine.Spy`.

Route return values by argument with `withArgs`. When a test changes the value after it creates the entity, return a `BehaviorSubject` and call `next()`.
```ts
mockedStore.select.withArgs(SettingsSelectors.locale).and.returnValue(mockedLocale$);
```
