# Integration Tests

An integration test runs the whole app in a browser. Mock the app dependencies: HTTP and time. Never mock app code, because the test then covers less of it.

## Choosing scenarios

### Time

Integration tests take significantly longer than unit tests. Larger execution time lowers baseline test value. 

- Only cover main user paths, skip obscure or rare ones
- When a test can use another test as a starting point, consider joining them
- Cover one input of a rule here to prove that the parts work together. Leave its other inputs to unit tests

### Paths

Start from what users open the app to do. Follow each path from the first screen to its result.

On that path, find each point where the app can respond in several ways: success, rejected input, failure, no access. Write one test per response that the user sees differently. Skip a response that the app does not handle.

Look for silent failures: the action fails and the user sees nothing. Manual checks miss them.

Take the expected result from a source other than the code: a spec, an API contract, a task or the user. A test derived from the code repeats its bugs. When sources contradict each other, report it to the user and do not test the rule.

## Test body

One test can cover several units of behavior with several act and assert phases. Every test repeats the setup and the page load, so a longer user path gives more protection for the same cost. A path too long will break for any reason, so its signal has less value. Balance: *roughly* 20-40 lines per test.

Add a phase pair when it continues the same path. Split when the second behavior needs a different start state or the test is over ~50 lines.

Some tests are long, cover a wide path with dozens of steps, for those it's OK to ignore the limit in order to save execution time. Example: a large form of dozens of values. Even if some are optional, there is value in a test that covers all values in one go: less setup overhead, more coverage.

A test with several pairs always has AAA comments. Repeat `// Act` and `// Assert` for each pair.
```ts
test('Creating a draft opens it for editing', async ({ page, api, listPage, editorPage }) => {
  // Arrange
  await api.mockCreateSurvey(mockSurvey({ id: 10 }));
  await listPage.navigate();
  const createRequest = page.waitForRequest(
    (request) => request.method() === 'POST' && request.url().endsWith('/api/surveys')
  );

  // Act
  await listPage.createDraft('Course feedback');

  // Assert
  expect((await createRequest).postDataJSON()).toEqual({ title: 'Course feedback', status: 'draft' });
  await expect(page).toHaveURL(/\/surveys\/edit\/10$/);

  // Act
  await editorPage.builderTab.click();

  // Assert
  await expect(editorPage.titleInput).toHaveValue('Course feedback');
});
```

A name can join behavior with "and" only when a split lowers test value.

Parameterize only when many inputs give one outcome through one short body. Write a pair of cases as two tests, even when the steps match. Parameters for a pair save few lines and make both cases harder to read.

Assert what the app sends and what the user sees. A request alone misses a broken screen, a screen alone misses wrong data.

- The rule is about saving: assert that the whole request body is equal. An extra or missing field then fails the test.
- The rule is about one field: assert only that field.

After an expected error, assert that the user's input is still in the field. Assert the place of the error too: an error in the wrong place is a bug.

Assert a positive result before a negative one. An assertion that an element is hidden passes before the app reacts.

## HTTP mocks

Fail the test on any unmocked API request and list the requests in the error. A silent real or failed request makes the cause hard to find.

Mock reads with empty values before each test. Mock writes inside the test that needs them. A write that must not happen stays unmocked, so the guard proves its absence. The guard misses a debounced request that starts after the test ends.

A screen loads more than the test needs. Mock each of its reads.

Mock a state that a user can meet. An impossible state enables or disables the wrong controls.

When the app reads the response of a save, return the entity merged with the request fields. A fixed response can contradict the request, for example turn a draft into a published survey.

Follow the repo's pattern for mock storage.

## Clock

Fake the date in tests that depend on it. A real date breaks the test later, a far-future date only hides the dependency. Keep the clock running, or debounced requests never start. Pin the timezone when requests contain dates.

A debounce can split several inputs into several requests. Make the form valid with the last input, so the app sends one request. When an earlier autosave is possible, wait for the request by its body, not only by URL.

## Workflow

1. Read the source and existing test helpers. If the repo has specs or an API contract, read the relevant parts. Run the existing suite to get a baseline.
2. List the scenarios. State what you leave out and why.
3. Write one test through the widest path. It exposes missing mocks and wrong locators once, not in every test. Ask the user to review it.
4. Write about half of the remaining tests, then the rest. Type-check, lint and verify each batch. The app build can exclude test code, so check that the type-check covers it.

Verify needs more care here:

- Commit or stash source changes before you break a rule, so that the revert is safe.
- A compile error looks like a failed test. Check that the test itself failed, for the expected reason.
- Break several independent rules in one run to save time. The failed tests must match the broken rules exactly.
- For a fixed bug, revert the fix and expect its test to fail.
- Repeat each new test 5 times to find flaky tests. Then run the full suite.
