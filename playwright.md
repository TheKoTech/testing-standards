# Playwright

## Locators

Use the first option that works:

1. `getByRole` with an accessible name
2. `getByLabel` or `getByPlaceholder`
3. `getByTestId`

Roles and names find elements the way a user does, so a control without a name fails the test. A missing accessible name is a product defect. Propose the fix to the user before you use another locator. CSS locators break on refactor.

When a locator fails, read the page snapshot in `error-context.md` of the test results. It shows real roles, names and disabled states.

## Page objects

Declare locators as `readonly` fields. A locator finds its element on each use, so it does not become stale. Provide page objects as fixtures through `test.extend`.
```ts
export class SurveysPage {
  readonly createDialog: Locator;
  readonly titleInput: Locator;

  constructor(private readonly page: Page) {
    this.createDialog = page.getByRole('dialog', { name: 'New survey' });
    this.titleInput = this.createDialog.getByRole('textbox', { name: 'Title' });
  }
}
```

## Routes

Playwright runs the last registered route first. Register the guard for unmocked requests before all mocks.
```ts
api: async ({ page }, use) => {
  const unmockedRequests: string[] = [];

  await page.route(`${API_ORIGIN}/api/**`, async (route) => {
    unmockedRequests.push(`${route.request().method()} ${route.request().url()}`);
    await route.abort('failed');
  });

  await use(new ApiMocks(page));

  expect(unmockedRequests, 'Unmocked API requests').toEqual([]);
},
```

- Two mocks on one URL with different methods: call `route.fallback()` for the other method.
- A URL pattern must match the query string. `/surveys?*` matches the list, `/surveys` matches the create request.
- An API on another origin needs CORS headers in every fulfilled response.

## Waiting

Create the `waitForRequest` or `waitForResponse` promise before the action. A promise created after it can miss the request.

Match the method and the exact URL. A partial URL also matches child URLs. Do not match an exact success status: an API can answer 200, 201 or 204. A watcher that requires `response.ok()` never resolves for an expected error.

## Clock

Start the clock at a fixed time with `page.clock.install({ time })`. The clock keeps running. `page.clock.setFixedTime` freezes `Date.now()`, so RxJS `debounceTime` never emits.

Pin the timezone with `test.use({ timezoneId })`. Dates in requests contain the browser offset.

## Assertions

- Whole request body: `toEqual`. One field: `toMatchObject`.
- `toBeHidden` also passes for an element that does not exist yet. Assert a visible result first.

## Repeated runs

Use `--repeat-each=5` to find flaky tests.

## Parameterized tests

No `test.each()`. Call `test()` in a `for...of` loop and put the parameter in the test name.
