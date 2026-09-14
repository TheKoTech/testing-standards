# Mock Factories

> **Draft.** This file is under development. After you apply it, report to the user: rules you found unclear, rules that conflict with another file, and rules you ignored with the reason.

A mock factory creates an empty instance that satisfies a type, but lets you override all parameters. The values must be empty to let a suite pass, but be generic so that they are not used to assert.

Mock factories improve maintainability and readability, and reduce boilerplate. When the type changes, the factory defines a new empty value so that all tests relying on the type pass. When mocking complex types, consumer only specifies fields they need or none at all.

```ts
const mockImage = (image: Partial<Image> = {}): Image => ({
  id: 0,
  url: '',
  version: 0,
  createdAt: new Date().toISOString(),
  fileName: 't.png' // keep values as minimal as possible to pass all suites passively
  ...image,
});
```

Find other mock factories to follow the repo's naming pattern. Otherwise, prefer: file pattern `{type}.mock.ts`, name pattern `mock{Type}`

Always extract mocks into separate files. Never keep them for a single suite or in the same file as the type.

Always use `Partial` for the argument. Return a full type:
`const mockScene = (params: Partial<Scene> = {}): Scene => ...`

When a type has nested objects, extract the nested objects into other mock factories.
```ts
function mockMyType(params: Partial<MyType> = {}): MyType {
  return { value1: 0, value2: '', ...params };
}

function mockMyNestedType(params: Partial<MyNestedType> = {}): MyNestedType {
  return {
    value1: 0,
    ...params,
    // delegating lets a partial nested override reach the inner factory's own defaults
    nested: mockNestedObject(params.nested),
    // acceptable, but discouraged:
    nested2: { nestedValue1: '', ...params.nested2 },
  };
}
```
