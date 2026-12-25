# Page Objects

A page object describes one page or dialog for tests: its elements and the actions of a user. When the page changes, you fix one file and not every test. Tests read as user steps, without locators.

Find other page objects to follow the repo's pattern. Otherwise, prefer: file pattern `{name}.page-object.ts`, name pattern `{Name}Page`

Name elements and actions by their purpose for the user, not by markup: `createButton`, `createDraft()`.

Add an action only when it takes several steps. For one step, use the element in the test: `editorPage.builderTab.click()`. A wrapper for one click adds code and no value.

Pass test data as parameters. Data inside a page object hides what the test depends on.

Keep assertions in the test. An assertion inside a page object hides the assert phase.

Add only elements and actions that a test uses.
```ts
async createDraft(title: string): Promise<void> {
  await this.createButton.click();
  await this.titleInput.fill(title);
  await this.submitButton.click();
}
```
