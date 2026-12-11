# Contributing to Skepsis

Start small: fix a fact, add a word, or propose a lesson.

## Run it locally

You need Node.js 18.8 or newer. If you mean to open a PR, fork the repo first and use your fork's URL in place of the clone URL below.

```bash
git clone https://github.com/ionpetro/skepsis.git
cd skepsis
npm install
npm test
npm run build
```

`npm test` runs the content, engine and MCP tests.

`npm run build` writes the single-file app to `app/dist/index.html` and the website to `app/vercel/`. Open `app/vercel/index.html` in a browser.

`app/dist/` and `app/vercel/` are build output. They are git-ignored.

## Where things live

| Path | What |
|---|---|
| `app/src/content.js` | Course content: roots, ideas and origins, each with the Greek spelling, meaning, Texas example and teaching line |
| `app/src/engine.js` | Pure logic: streaks, spaced review, question builders, badges |
| `app/src/app.js`, `app/src/style.css`, `app/src/shell.html` | The web app |
| `app/site.mjs` | The website and a page for every word |
| `mcp/` | The MCP server |
| `mobile/` | The iOS app (Expo) |
| `video/` | The launch video (Remotion) |

## Shared course content

`app/src/content.js` is shared, not web-only. It is loaded by:

- the web app and static site generator;
- the iPhone app in `mobile/`;
- the MCP server in `mcp/`;
- the npm package, through the `files` list in `package.json`.

Every content or engine change must work in all three user-facing surfaces. Before changing shared course shape or adding a question type, check the web renderer, the mobile renderer and the MCP renderer. If a feature cannot support all three yet, say so in the proposal or PR instead of letting it silently break one surface.

## What belongs in Skepsis

Skepsis is a Greek etymology game: Greek roots, myths, ideas and origin words inside everyday English. It is not a general exam-preparation app.

A new subject, exam track or course family may belong in the wider family of apps, but not automatically inside Skepsis. Large changes start with a proposal issue comparing trade-offs before code. The proposal should name the target learner, the product boundary, the measurement plan and how shared content will remain safe.

## Content rules

Content lives in `app/src/content.js`. There are three kinds of items: roots, ideas and origins. The tests check these rules.

Every item needs a unique `id` and a `say` line.

A root needs `root`, `gr`, `tr`, `m`, `hook` and at least 3 examples in `ex`.

- The first two examples are taught. The rest are held back for "decode a new word" questions.
- Each example is `[word, plain definition, tiles]`.
- The tiles joined together must spell the word exactly. The test compares lowercase letters.
- Tiles cannot be empty or have leading or trailing spaces.
- Each example needs a plain definition.
- Root meanings (`m`) must be distinct across the course, so multiple choice is fair.

An idea needs `term`, `gr`, `tr`, `lit`, `m`, `story`, `tex`, `work` and one scenario question `q`.

- `q.prompt` must be longer than 5 characters, and `q.a` cannot be empty.
- `q` needs one answer (`a`) and exactly 3 wrong answers (`w`).
- The right answer cannot also be in the wrong answers.

An origin needs `w`, `greek` (`true` or `false`) and `from`. Origin words must be unique.

## Voice

Plain words. Short sentences.

- The Texas hook is concrete and local, and it has to connect to the meaning.
- The `say` line is one breath: something a person could read aloud to a colleague.
- Definitions are plain. No lecture.

A hook:

> Calling your mama from Houston to Lubbock? That's tele: Greek for far off.

A `say` line:

> Tele means far. A telephone carries a voice far; a telescope lets you look far.

## Facts

Check every fact before you add it. For etymology, use Merriam-Webster or Etymonline. Use the LSJ lexicon for ancient Greek when needed. Cite your sources with links in the PR.

Corrections to etymologies are welcome.

The learning research behind the teaching rules is in [RESEARCH.md](RESEARCH.md).

## Suggest a word or lesson

You do not have to finish a word to propose it.

- To suggest one Greek root or word, open a [Word proposal issue](https://github.com/ionpetro/skepsis/issues/new?template=word-proposal.md). Bring source links and a draft Texas hook.
- To propose a lesson or unit theme, open a [Lesson idea issue](https://github.com/ionpetro/skepsis/issues/new?template=lesson-idea.md). Bring 3-5 candidate roots or words, and sources where you have them.

Maintainers verify all etymology before anything ships.

## Open a pull request

Read the [pull request standards](https://github.com/ionpetro/skepsis/issues/19) first. Keep one issue to one PR, search before adding content, state exactly what you ran and the result, and include a test that can fail for new behaviour. User-facing changes also need the measurement plan described in `docs/analytics.md`.

1. Fork the repo on GitHub.
2. Clone your fork:

   ```bash
   git clone https://github.com/<you>/skepsis.git
   cd skepsis
   ```

3. Make a branch:

   ```bash
   git checkout -b my-change
   ```

4. Make the change.
5. Check it:

   ```bash
   npm install
   npm test
   npm run build
   ```

6. Commit and push the branch to your fork.
7. Open a pull request against `main` in `ionpetro/skepsis`.
8. Fill in the template. Cite Etymonline, Merriam-Webster or LSJ for factual claims. Add screenshots for UI changes.
