This repo is a rewrite of a monolith `old SKILL.md` into separate files. Goal: minimize token usage, increase quality, revisit and refine rules. Hard requirements:

- All rules must be beneficial. If a rule adds a constraint for no benefit, it must be cut.
- Aggressive token reduction. All new skill text must be as compact and dense as possible
- Compaction must not reduce skill efficiency. It must be as clear to an agent as possible to minimize ignoring rules or misinterpretation. Human readability is important too for future maintainability
- Maintain a strict decision making framework. Terms across files must be repeated, no synonyms.
- Strict simplified technical English in all prose and skill text. No phrasal verbs. One name for one thing, one word - one meaning. No marketing bullshit talk. American spelling. Active voice. Use verbs for actions. No stacked auxiliaries. No -ing for main verb. Sentence length hard cap at 25 words. No semicolons in prose. One topic per paragraph

Install: the repo is the skill directory. `~/.agents/skills/unit-testing-standards` links here, `~/.claude/skills/unit-testing-standards` links to that. Edits are live. `SKILL.md` sets `disable-model-invocation: true`, so only `/unit-testing-standards` loads the skill.

Files:

- `old SKILL.md` - reference. Must not be edited. Ships inside the skill directory, so an agent can find it and follow stale rules.
- `SKILL.md` - core and navigation. Mostly complete. Missing: agent workflows, general usage guidance, review checklist from `old SKILL.md`. Rules list labels each referenced file exists or missing. Fixed: file list used `./file.md` relative paths; Read tool needs absolute paths, so agents were falling back to `cat`. Now instructs building the absolute path from the base directory and using Read.
- `naming.md` - Complete.
- `test-names.md` - A list of test names to test against `naming.md`. Internal use only
- `what-to-test.md` - Populated but redundant for usecase. Needs review and cuts.
- `codestyle.jest.md` - Scaffold. Marked draft, asks the agent for feedback after use. Proofread done: fixed jest matcher examples, dropped stale `toHaveBeenCalledOnceWith`/`toBeTrue` rule, unified "public API"/"public interface" to "public interface", relaxed factory naming to repo variants. Still needs cuts and factory file location rule review.
- `mock-factories.md` - New, draft, runner-agnostic. Signature and body shape for a `<type>.mock.ts` factory, derived from `libs/main/shared/data-access/data-access-mocks/src/data/` in snap-gallery-frontend. Flags a real clobbering bug in that repo's `snapshot.mock.ts` (nested delegation placed before `...params`) as the motivating example for the ordering rule. Naming rule relaxed to repo variants (`mock<Type>`, `getMock<Type>`, `getMocked<Type>`). Needs review after first real use.
- `angular-suite-structure.jest.md` - Draft. Declare/Baseline/Specialize suite structure. Proofread done: fixed typos and comma splices, added `// todo: remove` above the temp smoke test to flag its `should...` name as exempt from `naming.md`.
- `angular-suite-structure.jasmine.md` - Draft. Same Declare/Baseline/Specialize structure as the jest file. Adds jasmine rules from badge component tests: `ngMocks.autoSpy('jasmine')`, getter spies, `withArgs` routing, token providers, `overrideProvider` order, `MockComponent` children and a Verify section.
- `codestyle.jasmine.md` - Draft. Near-copy of `codestyle.jest.md` with jasmine examples (`tick`, `forEach` tables, `jasmine.SpyObj`). Adds one rule on weak matchers and a Jasmine appendix. Not reviewed by the maintainer yet.
- Not created, but referenced by `SKILL.md`: `new-angular-suite`, `components`, `mocking-pattern` for each runner, plus `codestyle` and `angular-suite-structure` for vitest.

Open question: `codestyle.jest.md` and `codestyle.jasmine.md` differ in a few runner specific lines. One `codestyle.md` plus a short per-runner appendix may cost fewer tokens than two or three near-copies. The weak matcher rule and the Verify section are runner agnostic and may belong in `SKILL.md`.

Update this list as you make changes. If more than a single sentence, do three iterative passes of rigorous self-review to compact changes.
