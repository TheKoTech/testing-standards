This repo is a rewrite of a monolith `old SKILL.md` into separate files. Goal: minimize token usage, increase quality, revisit and refine rules. It covers unit tests and browser integration tests with mocked HTTP. Hard requirements:

- All rules must be beneficial. If a rule adds a constraint for no benefit, it must be cut.
- Aggressive token reduction. All new skill text must be as compact and dense as possible
- Compaction must not reduce skill efficiency. It must be as clear to an agent as possible to minimize ignoring rules or misinterpretation. Human readability is important too for future maintainability
- Maintain a strict decision making framework. Terms across files must be repeated, no synonyms.
- Strict simplified technical English in all prose and skill text. No phrasal verbs. One name for one thing, one word - one meaning. No marketing bullshit talk. American spelling. Active voice. Use verbs for actions. No stacked auxiliaries. No -ing for main verb. Sentence length hard cap at 25 words. No semicolons in prose. One topic per paragraph

Install: the repo is the skill directory, a submodule of the `skills` repo at `~/.agents/skills/testing-standards`. `~/.claude/skills` links to `~/.agents/skills`. Edits are live. Agents can load the skill without a command.

Structure: a rule lives in one file, chosen by what it depends on. Any test: shared files. Test kind: `unit-tests.md`, `integration-tests.md`. Test framework: `jest.md`, `jasmine.md`, `playwright.md`. App framework: `angular.md`, `taiga.md`. A rule that needs two of them goes to the more specific file. Add a file only when a repo needs it and gives evidence for its rules.

Files:

- `old SKILL.md` - reference. Must not be edited. Ships inside the skill directory, so an agent can find it and follow stale rules.
- `SKILL.md` - core, verification and navigation. Missing: review checklist from `old SKILL.md`. File list used `./file.md` relative paths before; Read tool needs absolute paths, so agents fell back to `cat`. Keep the instruction to build the absolute path.
- `naming.md` - Complete. The "one unit of behavior" rule moved to `unit-tests.md`.
- `test-names.md` - A list of test names to test against `naming.md`. Internal use only
- `what-to-test.md` - Needs review and cuts. The "one unit of behavior" rule moved to `unit-tests.md`.
- `mock-factories.md` - Runner-agnostic. Ordering rule comes from a clobbering bug in `snapshot.mock.ts` of snap-gallery-frontend (nested delegation placed before `...params`).
- `codestyle.md` - Shared part of the former `codestyle.jest.md` and `codestyle.jasmine.md`. Examples use Jest syntax.
- `unit-tests.md` - Unit-only part of the same files, plus Declare/Baseline/Specialize from the former `angular-suite-structure` files.
- `jest.md`, `jasmine.md` - Runner rules from the same files. Jasmine not reviewed by the maintainer yet.
- `angular.md` - Draft. Providers and components rules come from Jasmine badge component tests.
- `page-objects.md` - Draft. Framework-agnostic. Locator fields and fixtures stay in `playwright.md`, because Cypress cannot store queries in fields.
- `integration-tests.md`, `playwright.md`, `taiga.md` - Drafts. Rules come from the Playwright tests of survey-frontend, task TOOLS-873. Timeouts are left out on purpose: no clean solution yet.
- Not created, listed in `SKILL.md` as missing: `vitest.md`, `vue.md`, `node.md`. `order-mini-app` uses Vitest with Vue.

Update this list as you make changes. If more than a single sentence, do three iterative passes of rigorous self-review to compact changes.
