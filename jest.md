# Jest

- Type mocks as `jest.Mocked<T>`. `any` breaks on refactor.
- Prefer `clearMocks: true` in global config to avoid shared tests state.
- Prefer `it.each()` over `forEach(() => it())`
