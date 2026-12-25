# Taiga UI

Locator facts for integration tests of an app with `@taiga-ui/*`, seen in version 5.

- An input with a dropdown, for example date or select, has the role `combobox`, not `textbox`.
- `tuiLabel` inside `tui-textfield` names the input only when `for` and `id` match. Without them, propose the fix to the user.
- In repeated cards with unnamed inputs, filter `tui-textfield` by its label text, then use `getByRole('textbox')` inside.
- Name an icon button with text content: `<button tuiIconButton>Delete answer</button>`. `tuiIconButton` hides the text and keeps the accessible name.
- A field error is `tui-error`. A notification has the role `alert`.
- `tui-error` stays in the DOM while empty. Filter with `{ hasText: /./ }` before you assert a list of errors.
